/* Numerical Analysis */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;
  const range = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a);
  const D = (x, k = 6) => String(+(+x).toFixed(k));
  const near = (a, b, t = 1e-8) => Math.abs(a - b) <= t;
  const pool = (r, T, F, nT, nF) => {
    const a = r.sample(T, nT), b = r.sample(F, nF);
    return { multi: [...a.map((x) => [x[0], true]), ...b.map((x) => [x[0], false])], why: [...a, ...b].map((x) => x[1]) };
  };
  /* round to d significant decimal digits */
  const fl = (x, d) => (x === 0 ? 0 : +x.toPrecision(d));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const mv = (A, x) => A.map((r) => dot(r, x));
  const inf = (A) => Math.max(...A.map((r) => r.reduce((s, x) => s + Math.abs(x), 0)));
  const vec = (a) => R`\begin{pmatrix}${a.join("\\\\")}\end{pmatrix}`;
  const mat = (A) => R`\begin{pmatrix}${A.map((r) => r.join("&")).join("\\\\")}\end{pmatrix}`;
  const pow10 = (k) => (k === 0 ? "1" : `10^{${k}}`);
  const sci = (m, k) => { while (m < 1 - 1e-12) { m *= 10; k--; } return D(m, 8) + (k ? `\\cdot10^{${k}}` : ""); };
  /* exact rationals [n, d] */
  const q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = f.gcd(Math.abs(n), d) || 1; return [n / g, d / g]; };
  const qa = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qm = (a, b) => q(a[0] * b[0], a[1] * b[1]), qn = (a) => [-a[0], a[1]], qd = (a, b) => qm(a, q(b[1], b[0])), qv = (a) => a[0] / a[1], qT = (a) => f.frac(a[0], a[1]), qA = (a) => f.fr(a[0], a[1]);
  const newtonFig = fig.plot({ x: [-0.2, 3.4], y: [-2.6, 7], fns: [{ f: (x) => x * x - 2, c: 1, label: "f", at: 2.75 }], segs: [[3, 0, 3, 7, { c: 0, dash: true }], [3, 7, 11 / 6, 0, { c: 2 }], [11 / 6, 0, 11 / 6, 49 / 36, { c: 0, dash: true }], [11 / 6, 49 / 36, 11 / 6 - 49 / 132, 0, { c: 3 }]], pts: [[3, 0, "x_0", { c: 2, dy: 15, dx: 0 }], [11 / 6, 0, "x_1", { c: 2, dy: 15, dx: 4 }], [11 / 6 - 49 / 132, 0, "x_2", { c: 3, dy: 15, dx: -5 }]], nonum: true, alt: "Two Newton steps on x squared minus 2" });
  const runge = (x) => 1 / (1 + 25 * x * x), lag = (X, Y) => (x) => X.reduce((s, xi, i) => s + Y[i] * X.reduce((p, xj, j) => (i === j ? p : (p * (x - xj)) / (xi - xj)), 1), 0);
  const RX = range(11).map((i) => -1 + i / 5), RP = lag(RX, RX.map(runge));

  MQ.add("numerical", {
    /* ------------------------------------------------------------------ */
    floating: {
      guide: {
        ideas: [
          R`A floating point number is $\pm m\cdot2^e$ with a fixed number $p$ of significant bits. In double precision $p=53$.`,
          R`**Rounding model:** $\mathrm{fl}(x)=x(1+\delta)$ with $|\delta|\le u$, and each computed $x\circ y$ equals the exact result times $(1+\delta)$. The unit roundoff is $u=2^{-p}\approx1.1\cdot10^{-16}$ in double precision.`,
          R`**Cancellation:** subtracting nearly equal numbers is itself harmless, but it exposes the relative errors already present in them.`,
          R`**Condition number** of evaluating $f$ at $x$: $\kappa=\left|\dfrac{xf'(x)}{f(x)}\right|$. It says how much a relative error in $x$ is magnified.`,
          R`A method is **backward stable** if its result is the exact answer for slightly perturbed data. Then relative error $\lesssim\kappa\cdot u$.`,
        ],
        approach: [
          R`Use **relative** error to count correct digits: $10^{-k}$ means about $k$ digits.`,
          R`Separate the two causes of error: an ill-conditioned problem, which no method fixes, and an unstable method, which can be replaced.`,
          R`Remove cancellation algebraically: conjugates, trigonometric identities, $\ln a-\ln b=\ln\frac ab$, or a Taylor series.`,
          R`Balance truncation error, which falls with $h$, against rounding error, which grows like $\frac uh$.`,
        ],
        ex: {
          q: R`Rewrite $\sqrt{x^2+1}-x$ so that it is accurate for large $x$.`,
          s: [R`For large $x$ the two terms agree in almost all digits, so the subtraction cancels them.`, R`Multiply by the conjugate: $\dfrac{(x^2+1)-x^2}{\sqrt{x^2+1}+x}$.`],
          a: R`$\dfrac1{\sqrt{x^2+1}+x}$`,
        },
        traps: [
          R`$0.1$ is not exactly representable in binary, so $0.1+0.2\neq0.3$ in double precision.`,
          R`Floating point addition isn't associative: $(10^{16}+1)-10^{16}$ gives $0$, but $(10^{16}-10^{16})+1$ gives $1$.`,
          R`Making $h$ ever smaller in $\frac{f(x+h)-f(x)}h$ eventually makes the result worse.`,
        ],
        fig: fig.plot({ x: [-16, 0], y: [-10, 1], fns: [{ f: (x) => Math.log10(0.5 * 10 ** x + 2.2e-16 / 10 ** x), c: 1 }], segs: [[-7.7, -10, -7.7, -7.8, { c: 2, dash: true }]], labels: [[-12.6, -1.6, "rounding"], [-3.2, -5.2, "truncation"]], step: [4, 2], alt: "Error of a forward difference against step size on log scales" }),
        figcap: R`$\log_{10}$ of the error of $\frac{f(x+h)-f(x)}h$ against $\log_{10}h$. The best $h$ is near $\sqrt u\approx10^{-8}$.`,
      },
      qs: [
        (r) => {
          const p = r.int(3, 8), e = r.int(-2, 6), k = r.int(1, 3), ct = k * 2 ** (p - 1), gap = e - p + 1; let c = 0; for (let E = e; E < e + k; E++) for (let m = 2 ** (p - 1); m < 2 ** p; m++) c++;
          return {
            q: R`A binary floating point system stores $p=${p}$ significant bits: numbers $\pm(1.b_1\dots b_{${p - 1}})_2\cdot2^e$. The gap between neighbouring numbers in $[2^{${e}},2^{${e + 1}})$ is $2^g$. Find $g$, and the number of floating point numbers in $[2^{${e}},2^{${e + k}})$.`, a: [gap, ct], labels: ["g", "\\text{count}"], v: [Math.log2((2 ** (e + 1) - 2 ** e) / 2 ** (p - 1)), c],
            hint: R`There are $${p - 1}$ free bits after the leading $1$.`,
            why: [R`The last bit of the significand is worth $2^{-${p - 1}}$, so the gap is $2^{-${p - 1}}\cdot2^{${e}}=2^{${gap}}$.`, R`Each interval $[2^j,2^{j+1})$ contains $2^{${p - 1}}=${2 ** (p - 1)}$ numbers, whatever $j$ is.`, k === 1 ? R`Here that is one interval, so the count is $${ct}$.` : R`$[2^{${e}},2^{${e + k}})$ consists of $${k}$ such intervals: $${k}\cdot${2 ** (p - 1)}=${ct}$. Relative spacing stays the same while absolute spacing doubles.`],
          };
        },
        (r) => {
          const p = r.int(5, 12), N = 2 ** p; let m = 1; const ok = (n) => { while (n % 2 === 0) n /= 2; return n < 2 ** p; }; while (ok(m)) m++;
          return {
            q: R`A binary floating point system has $${p}$ significant bits and a large exponent range. What is the smallest positive **integer** that it cannot represent exactly?`, a: N + 1, v: m, hint: R`An integer needs as many significant bits as its odd part has.`,
            why: [R`Integers below $2^{${p}}=${N}$ have at most $${p}$ bits, so they are exact.`, R`$2^{${p}}$ itself needs only one significant bit.`, R`$2^{${p}}+1=${N + 1}$ is odd with $${p + 1}$ bits, so it doesn't fit. (In double precision the same happens at $2^{53}+1$.)`],
          };
        },
        (r) => {
          let x, y, t, c; do { const b = r.int(1000, 9000); x = b / 1000 + r.int(1, 9) / 10000 + r.int(1, 9) / 1e5; y = x - r.int(20, 95) / 1e5 * r.int(1, 4) - r.int(1, 9) / 1e6; x = +x.toFixed(6); y = +y.toFixed(6); t = x - y; c = fl(fl(x, 4) - fl(y, 4), 4); } while (Math.round(y * 1e6) % 1000 === 500 || Math.abs(c - t) / t < 0.05 || Math.abs(c - t) / t > 0.9);
          const X = Math.round(fl(x, 4) * 1000), Y = Math.round(fl(y, 4) * 1000), T = Math.round(x * 1e6) - Math.round(y * 1e6), rel = Math.abs((X - Y) * 1000 - T) / T;
          return {
            q: R`$x=${D(x)}$ and $y=${D(y)}$ are first rounded to $4$ significant digits and then subtracted. Find the computed difference and its relative error compared with $x-y$ (as a decimal, to $3$ places).`, a: [D(c), D(rel, 10)], labels: ["\\text{computed}", "\\text{rel. error}"], tol: 0.0006, v: [(X - Y) / 1000, Math.abs((fl(x, 4) - fl(y, 4)) / (x - y) - 1)].map((z) => +z.toFixed(9)),
            why: [R`Rounded values: $${D(fl(x, 4))}$ and $${D(fl(y, 4))}$. Each has relative error below $0.0005$.`, R`Their difference is $${D(c)}$, with no further rounding. The exact difference is $${D(t)}$.`, R`Relative error: $\frac{|${D(c)}-${D(t)}|}{${D(t)}}\approx${D(rel, 4)}$. The leading digits cancelled, and the earlier rounding errors are now a large part of what is left.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), n = r.int(2, 6), x = r.int(2, 9), b = x + r.pick([-1, 1]), k = r.pick([
            [R`x^{${n}}`, (t) => t ** n, x, n, R`f'(x)=${n}x^{${n - 1}}`], [R`e^{${a}x}`, (t) => Math.exp(a * t), x / 4, (a * x) / 4, R`f'(x)=${a}e^{${a}x}`], [R`\sqrt x`, Math.sqrt, x, 0.5, R`f'(x)=\tfrac1{2\sqrt x}`], [R`x-${b}`, (t) => t - b, x + (x - b) * -0.9, null, R`f'(x)=1`], [R`\dfrac1{x+${a}}`, (t) => 1 / (t + a), x, x / (x + a), R`f'(x)=-\tfrac1{(x+${a})^2}`], [R`\dfrac1{1-x}`, (t) => 1 / (1 - t), 1 - 1 / [10, 20, 50, 100, 200][a % 5], [10, 20, 50, 100, 200][a % 5] - 1, R`f'(x)=\tfrac1{(1-x)^2}`],
          ]); const x0 = +k[2].toFixed(6), K = k[3] === null ? Math.abs(x0 / (x0 - b)) : k[3], ans = k[0].includes("x+") ? f.fr(x, x + a) : D(K, 6);
          return {
            lv: 2, q: R`Find the relative condition number $\kappa=\left|\dfrac{x f'(x)}{f(x)}\right|$ of $f(x)=${k[0]}$ at $x=${D(x0)}$.`, a: ans, v: Math.abs(Math.abs((k[1](x0 * (1 + 1e-6)) - k[1](x0 * (1 - 1e-6))) / 2e-6 / k[1](x0)) - K) < 1e-4 * K,
            hint: R`Simplify $\frac{xf'(x)}{f(x)}$ before putting in the number.`,
            why: [R`$${k[4]}$.`, R`$\left|\frac{xf'(x)}{f(x)}\right|$ at $x=${D(x0)}$ is $${ans.includes("/") ? f.frac(x, x + a) : ans}$.`, K > 15 ? R`That is large: a relative error in $x$ grows by this factor, because $x$ is close to a singularity or a zero of $f$.` : R`A small relative error in $x$ is multiplied by about this factor, which is mild.`],
          };
        },
        (r) => {
          const b = 2 * r.int(15, 45), h = b / 2, s = fl(Math.sqrt(h * h - 1), 4), x1 = fl(h + s, 4), nv = fl(h - s, 4), bt = fl(1 / x1, 4), ex = 1 / (h + Math.sqrt(h * h - 1));
          return {
            lv: 2, q: R`$x^2-${b}x+1=0$ has roots $${h}\pm\sqrt{${h * h - 1}}$. Working with $4$ significant digits, $\sqrt{${h * h - 1}}\approx${s.toPrecision(4)}$. Find the smaller root as computed (1) by subtracting and (2) from $x_1x_2=1$ with $x_1$ the larger root rounded to $4$ digits.`, a: [D(nv, 6), D(bt, 8)], labels: ["(1)", "(2)"], tol: 0.000006, v: near(nv, Math.round((h - s) * 1e4) / 1e4) && Math.abs(bt - ex) / ex < 2e-3,
            hint: R`For (2), round $${h}+${s.toPrecision(4)}$ to $4$ digits and take the reciprocal.`,
            why: [R`(1) $${h}-${s.toPrecision(4)}=${D(nv)}$. Cancellation leaves at most two correct digits.`, R`(2) $x_1=${h}+${s.toPrecision(4)}\approx${x1.toPrecision(4)}$ involves no cancellation, so $x_2=\frac1{${x1.toPrecision(4)}}\approx${D(bt, 8)}$.`, R`The true value is $${D(ex, 7)}$, so (2) is good to about $4$ digits. The problem is well-conditioned, and method (1) is unstable.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), k = r.pick([
            [R`\sqrt{x+${a}}-\sqrt x`, "large $x$", R`\frac{${a}}{\sqrt{x+${a}}+\sqrt x}`, [R`\frac{${a}}{\sqrt{x+${a}}-\sqrt x}`, R`\sqrt{x}\left(\sqrt{1+\frac{${a}}x}-1\right)`, R`\sqrt{${a}}`], R`Multiply and divide by the conjugate $\sqrt{x+${a}}+\sqrt x$.`],
            [R`1-\cos(${a}x)`, "$x$ near $0$", R`2\sin^2\frac{${a}x}2`, [R`1-\sqrt{1-\sin^2(${a}x)}`, R`2\sin\frac{${a}x}2`, R`\cos0-\cos(${a}x)`], R`Use $1-\cos\theta=2\sin^2\frac\theta2$.`],
            [R`\ln(x+${a})-\ln x`, "large $x$", R`\mathrm{log1p}\left(\frac{${a}}x\right)`, [R`\ln${a}`, R`\frac{\ln(x+${a})}{\ln x}`, R`\ln\left(\frac{x+${a}}x\right)`], R`The difference is $\ln(1+\frac{${a}}x)$. A library function $\mathrm{log1p}(t)=\ln(1+t)$ avoids forming $1+t$, which would round away most of $t$.`],
            [R`\frac1x-\frac1{x+${a}}`, "large $x$", R`\frac{${a}}{x(x+${a})}`, [R`\frac{(x+${a})-x}{x^2}`, R`\frac1{x}\left(1-\frac x{x+${a}}\right)`, R`\frac{1}{${a}}`], R`Put both terms over the common denominator. The $x$ cancels exactly, on paper.`],
            [R`\frac{1-\cos x}{\sin x}+${a}x`, "$x$ near $0$", R`\tan\frac x2+${a}x`, [R`\frac{\sin x}{1-\cos x}+${a}x`, R`\frac1{\sin x}-\frac{\cos x}{\sin x}+${a}x`, R`\frac x2`], R`$\frac{1-\cos x}{\sin x}=\frac{2\sin^2(x/2)}{2\sin(x/2)\cos(x/2)}=\tan\frac x2$.`],
            [R`\sqrt{x^2+${a}}-x`, "large $x>0$", R`\frac{${a}}{\sqrt{x^2+${a}}+x}`, [R`x\left(\sqrt{1+\frac{${a}}{x^2}}-1\right)`, R`\frac{${a}}{\sqrt{x^2+${a}}-x}`, R`\sqrt{${a}}`], R`Multiply and divide by the conjugate $\sqrt{x^2+${a}}+x$.`],
          ]);
          return { lv: 2, q: R`Which expression equals $${k[0]}$ and is computed accurately for ${k[1]}?`, mc: [k[2], ...k[3]].map((x) => `$\\displaystyle ${x}$`), hint: R`Get rid of the subtraction of nearly equal numbers, without changing the value.`, why: [k[4], R`The other options either still subtract (or first round) nearly equal quantities, or are not equal to the original expression.`] };
        },
        (r) => {
          const m = r.int(4, 8), a = r.int(1, 4), e = 2 * m, M = 1, hs = 2 * a;
          return {
            lv: 3, q: R`The forward difference $\frac{f(x+h)-f(x)}h$ has truncation error at most $\frac h2M$ with $|f''|\le M=${4}$. Each value of $f$ carries an error of up to $${4 * a * a}\cdot10^{-${e}}$, which adds at most $\frac{2\cdot${4 * a * a}\cdot10^{-${e}}}h$. The total bound is smallest at $h=c\cdot10^{-${m}}$. Find $c$ and the minimal bound as $d\cdot10^{-${m}}$.`, a: [hs, 8 * a], labels: ["c", "d"], v: (() => { const E = (h) => 2 * h + (8 * a * a) / h; let b = 0.01, bh = Infinity; for (let h = 0.01; h < 40; h += 0.01) if (E(h) < bh) { bh = E(h); b = h; } return near(b, hs, 0.02) && near(bh, 8 * a, 1e-3); })(),
            hint: R`Minimise $Ah+\frac Bh$.`,
            why: [R`The bound is $2h+\frac{${8 * a * a}\cdot10^{-${e}}}h$.`, R`Its derivative vanishes when $2h^2=${8 * a * a}\cdot10^{-${e}}$, so $h=${hs}\cdot10^{-${m}}$.`, R`Both terms are then equal to $${4 * a}\cdot10^{-${m}}$, total $${8 * a}\cdot10^{-${m}}$. Half of the available digits are lost, and smaller $h$ only makes it worse.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement about IEEE double precision arithmetic with rounding to nearest, with no overflow or underflow.`, hint: R`Each single operation is as accurate as it can be. Trouble comes from combining them.`,
          multi: [[R`$x+y$ is computed with relative error at most $2^{-53}$`, true], [R`$(x+y)+z$ and $x+(y+z)$ always give the same result`, false], [R`$x+y$ and $y+x$ always give the same result`, true], [R`If $\frac y2\le x\le2y$, then $x-y$ is computed exactly`, true], [R`If each step has relative error at most $2^{-53}$, then so does the final result`, false], [R`Multiplying by $2$ introduces no rounding error`, true]],
          why: [R`The computed sum is the exact sum correctly rounded. This also makes addition commutative.`, R`$(1+2^{-53})+2^{-53}$ gives $1$, but $1+(2^{-53}+2^{-53})=1+2^{-52}$.`, R`Sterbenz's lemma: close numbers subtract exactly. So cancellation creates no new error, it only reveals old ones.`, R`Errors accumulate and can be magnified by later subtractions. Multiplying by $2$ only changes the exponent.`],
        },
        {
          lv: 2, q: R`"$x=10^8$ and $y=\sqrt{x^2+1}-x$ computed in double precision is accurate, because every operation is." Which step fails?`, keep: true, ans: 3, hint: R`The true value is about $5\cdot10^{-9}$. What does the computer return?`,
          mc: [R`$x^2=10^{16}$ is computed with relative error at most $u\approx10^{-16}$`, R`$x^2+1$ is computed with relative error at most about $u$`, R`Taking a square root adds a relative error of at most $u$`, R`Subtracting $x$ also adds a relative error of at most $u$, so the result has relative error of a few $u$`],
          why: [R`The subtraction is done exactly. But the relative error **already in** $\sqrt{x^2+1}$, about $10^{-16}$, is an absolute error of about $10^{-8}$.`, R`The true result is $\approx5\cdot10^{-9}$, so that error is as big as the result. In fact the computer gets $10^{16}+1\to10^{16}$ and returns $0$.`, R`$\frac1{\sqrt{x^2+1}+x}$ gives full accuracy.`],
        },
        {
          lv: 2, q: R`Let $\hat p$ be the computed product $x_1x_2\cdots x_n$ ($n\geq2$), multiplied from left to right. Order the proof that $|\hat p-p|\le\big((1+u)^{n-1}-1\big)|p|$.`, hint: R`One factor $(1+\delta)$ per multiplication.`,
          order: [R`Let $\hat p_1=x_1$ and let $\hat p_k$ be the computed product of the first $k$ numbers`, R`By the rounding model $\hat p_k=\hat p_{k-1}x_k(1+\delta_k)$ with $|\delta_k|\le u$, for $k=2,\dots,n$`, R`Apply this repeatedly: $\hat p=\hat p_n=p\prod_{k=2}^n(1+\delta_k)$`, R`Expanding this product and using $|\delta_k|\le u$ gives $\left|\prod(1+\delta_k)-1\right|\le(1+u)^{n-1}-1$`, R`Multiply by $|p|$`],
          why: [R`There are $n-1$ multiplications, so $n-1$ factors.`, R`The bound is about $(n-1)u$. Products are safe: relative errors just add up. Sums can cancel, and then no such bound holds.`],
        },
        {
          lv: 3, q: R`Let $\hat s$ be the sum $x_1+\dots+x_n$ ($n\ge2$) computed from left to right. Prove $|\hat s-s|\le\big((1+u)^{n-1}-1\big)\sum|x_i|$, and explain what this says when all $x_i>0$ and when they have mixed signs.`, hint: R`How many rounding factors does each $x_i$ pick up?`,
          proof: {
            model: [R`Let $\hat s_1=x_1$ and $\hat s_k=(\hat s_{k-1}+x_k)(1+\delta_k)$ with $|\delta_k|\le u$.`, R`By induction $\hat s_n=\sum_ix_i\prod_{k=\max(i,2)}^n(1+\delta_k)$: each $x_i$ is multiplied by the factors of all the additions it takes part in, at most $n-1$ of them.`, R`Write the $i$th product as $1+\theta_i$. Expanding and using $|\delta_k|\le u$ gives $|\theta_i|\le(1+u)^{n-1}-1$.`, R`So $|\hat s-s|=\left|\sum x_i\theta_i\right|\le\big((1+u)^{n-1}-1\big)\sum|x_i|$.`, R`If all $x_i>0$, $\sum|x_i|=s$ and the relative error is at most about $(n-1)u$. With mixed signs, $\frac{\sum|x_i|}{|s|}$ can be huge, and the relative error can be huge too.`],
            rubric: [R`Applies the rounding model to every addition`, R`Tracks how many factors multiply each $x_i$`, R`Bounds $\theta_i$ and sums with absolute values`, R`Interprets $\sum|x_i|/|s|$ as the magnification`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    roots: {
      guide: {
        ideas: [
          R`**Bisection:** if $f$ is continuous and $f(a)f(b)<0$, halve the interval and keep the half with a sign change. After $n$ halvings the length is $\frac{b-a}{2^n}$.`,
          R`**Newton:** $x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$. Near a simple root $e_{n+1}\approx\dfrac{f''(r)}{2f'(r)}e_n^2$: **quadratic** convergence, correct digits double.`,
          R`**Secant:** replace $f'$ by the slope through the last two points. Order $\frac{1+\sqrt5}2\approx1.62$, with one new function value per step.`,
          R`**Fixed point iteration** $x_{n+1}=g(x_n)$, $g(p)=p$: converges near $p$ if $|g'(p)|<1$, with $e_{n+1}\approx g'(p)e_n$. If $g'(p)=0$ it is at least quadratic.`,
          R`**Order** $p$ means $|e_{n+1}|\approx C|e_n|^p$.`,
        ],
        approach: [
          R`Bracket the root first. Bisection is slow but can't fail. Newton needs a good start.`,
          R`To analyse an iteration, find $g$, then compute $g'$ at the fixed point.`,
          R`At a root of multiplicity $m\ge2$, Newton is only linear with factor $1-\frac1m$. Using $x-m\frac f{f'}$ restores quadratic convergence.`,
          R`Stop when both $|x_{n+1}-x_n|$ and $|f(x_n)|$ are small.`,
        ],
        ex: {
          q: R`Do two Newton steps for $x^2-2=0$ from $x_0=1$.`,
          s: [R`$x-\frac{x^2-2}{2x}=\frac12\left(x+\frac2x\right)$.`, R`$x_1=\frac12(1+2)=\frac32$ and $x_2=\frac12\left(\frac32+\frac43\right)=\frac{17}{12}\approx1.4167$.`],
          a: R`$\frac{17}{12}$, with error about $0.0025$`,
        },
        traps: [
          R`$|f(x_n)|$ small doesn't mean $x_n$ is close to the root if $f$ is flat there.`,
          R`Newton can cycle or run away: for $x^3-2x+2$ from $x_0=0$ it alternates $0,1,0,1,\dots$`,
          R`Bisection misses roots without a sign change, such as $(x-1)^2=0$.`,
        ],
        fig: newtonFig,
        figcap: R`Newton's method follows the tangent at $(x_n,f(x_n))$ down to the axis.`,
      },
      qs: [
        (r) => {
          let C, x0, v, d, x1; do { C = [1, r.int(-2, 2), r.int(-5, 5), r.nz(-9, 9)]; x0 = r.int(-3, 4); v = f.polyV(C, x0); d = f.polyV([3, 2 * C[1], C[2]], x0); x1 = q(d * x0 - v, d || 1); } while (d === 0 || v === 0 || Math.abs(v / d) > 2.5 || x1[1] === 1 && r.bool());
          const F = (x) => f.polyV(C, x), X1 = qv(x1), lo = Math.min(x0, X1) - 1, hi = Math.max(x0, X1) + 1, m = Math.max(Math.abs(v) * 1.35, 2);
          return {
            q: R`Do one Newton step for $${f.poly(C)}=0$ from $x_0=${x0}$. Give $x_1$ exactly.`, a: qA(x1), v: near(v + num.d(F, x0) * (X1 - x0), 0, 1e-4), fig: fig.plot({ x: [lo, hi], y: [-m, m], fns: [{ f: F, c: 1 }], segs: [[x0, 0, x0, v, { c: 0, dash: true }], [x0, v, X1, 0, { c: 2 }]], pts: [[x0, v, "", { c: 2 }], [x0, 0, "x_0", { c: 2, dy: v > 0 ? 15 : -13, dx: 0 }], [X1, 0, "x_1", { c: 3, dy: v > 0 ? 15 : -13, dx: 0 }]], nonum: true, h: 210, alt: "One Newton step" }),
            hint: R`Evaluate $f$ and $f'$ at $${x0}$.`,
            why: [R`$f(${x0})=${v}$ and $f'(x)=${f.poly([3, 2 * C[1], C[2]])}$, so $f'(${x0})=${d}$.`, R`$x_1=${x0}-\frac{${v}}{${d}}=${qT(x1)}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 3), w = r.int(1, 8), k = r.int(3, 10); let n = 0, e = w / 2; while (e > 10 ** -k) { e /= 2; n++; }
          return {
            q: R`$f$ has a sign change on $[${a},${a + w}]$. After $n$ halvings you take the **midpoint** of the current interval as your estimate. What is the smallest $n$ that guarantees an error of at most $10^{-${k}}$?`, a: Math.max(0, Math.ceil(Math.log2(w * 10 ** k) - 1 - 1e-12)), v: n, hint: R`The midpoint is at most half the current length away from the root.`,
            why: [R`After $n$ halvings the interval has length $\frac{${w}}{2^n}$, so the midpoint is within $\frac{${w}}{2^{n+1}}$ of the root.`, R`$\frac{${w}}{2^{n+1}}\le10^{-${k}}$ iff $n+1\ge\log_2(${w}\cdot10^{${k}})\approx${D(Math.log2(w * 10 ** k), 3)}$.`, R`So $n=${n}$. Each decimal digit costs $\log_210\approx3.3$ halvings.`],
          };
        },
        (r) => {
          const A = r.pick([2, 3, 5, 6, 7, 10, 11, 12, 13, 14, 15]), t = r.bool(), F = t ? (x) => x * x - A : (x) => x ** 3 - A; let lo = Math.floor(t ? Math.sqrt(A) : Math.cbrt(A)), hi = lo + 1; const w = [], s = [lo, hi]; for (let n = 0; n < 3; n++) { const m = (lo + hi) / 2, v = F(m); w.push(R`$f(${D(m)})\approx${D(v, 3)}${v > 0 ? ">" : "<"}0$: keep the ${v > 0 ? "left" : "right"} half.`); if (v > 0) hi = m; else lo = m; }
          const rt = t ? Math.sqrt(A) : Math.cbrt(A);
          return {
            q: R`Apply bisection to $f(x)=x^${t ? 2 : 3}-${A}$, starting with $[${s}]$. Which interval do you have after $3$ halvings? Give its endpoints as decimals.`, a: [D(lo), D(hi)], labels: ["\\text{left}", "\\text{right}"], v: lo < rt && rt < hi && near(hi - lo, 1 / 8),
            hint: R`$f$ is increasing for $x>0$. Evaluate it at each midpoint.`, why: [...w, R`The interval is $[${D(lo)},${D(hi)}]$, of length $\frac18$.`],
          };
        },
        (r) => {
          let C, a, b, A, B; do { C = [1, 0, r.int(-4, 4), r.nz(-9, 9)]; a = r.int(-2, 2); b = a + r.int(1, 2); A = f.polyV(C, a); B = f.polyV(C, b); } while (A === B || A === 0 || B === 0 || Math.abs((B * (b - a)) / (B - A)) > 4); const x = q(b * (B - A) - B * (b - a), B - A);
          return {
            q: R`Do one secant step for $${f.poly(C)}=0$ with $x_0=${a}$ and $x_1=${b}$. Give $x_2$ exactly.`, a: qA(x), v: near(A + ((B - A) / (b - a)) * (qv(x) - a), 0), hint: R`Follow the line through the two points to the $x$-axis.`,
            why: [R`$f(${a})=${A}$ and $f(${b})=${B}$, so the slope is $\frac{${B}-${f.par(A)}}{${b}-${f.par(a)}}=${f.frac(B - A, b - a)}$.`, R`$x_2=x_1-\frac{f(x_1)}{\text{slope}}=${b}-${f.par(B)}\cdot${f.frac(b - a, B - A).includes("-") ? `\\left(${f.frac(b - a, B - A)}\\right)` : f.frac(b - a, B - A)}=${qT(x)}$.`],
          };
        },
        (r) => {
          const s = r.int(2, 9), t = r.int(0, 2), K = [
            [R`x-c(x^2-${s * s})`, (c) => 1 - 2 * c * s, `(0,1/${s})`, R`g'(x)=1-2cx`, R`1-${2 * s}c`, 1 / s], [R`x+c(${s}-x)`, (c) => 1 - c, "(0,2)", R`g'(x)=1-c`, R`1-c`, 2], [R`x-c(x^3-${s ** 3})`, (c) => 1 - 3 * c * s * s, `(0,${f.fr(2, 3 * s * s)})`, R`g'(x)=1-3cx^2`, R`1-${3 * s * s}c`, 2 / (3 * s * s)],
          ][t];
          return {
            lv: 2, q: R`The iteration $x_{n+1}=g(x_n)$, $g(x)=${K[0]}$, has the fixed point $${s}$. For which $c$ is $|g'(${s})|<1$, so that starting points near $${s}$ converge to it?`, iv: K[2], v: [0.02, 0.5, 0.98].every((u) => Math.abs(K[1](u * K[5])) < 1) && Math.abs(K[1](1.02 * K[5])) > 1 && Math.abs(K[1](-0.02 * K[5])) > 1,
            hint: R`Differentiate $g$ in $x$ and put in the fixed point.`,
            why: [R`$${K[3]}$, so $g'(${s})=${K[4]}$.`, R`$-1<${K[4]}<1$ holds exactly for $0<c<${f.frac(...(t === 0 ? [1, s] : t === 1 ? [2, 1] : [2, 3 * s * s]))}$.`, R`Convergence is fastest in the middle, where $g'(${s})=0$.`],
          };
        },
        (r) => {
          const p = r.int(1, 3), e0 = r.pick([1, 2]), C = p === 1 ? r.pick([0.5, 0.2, 0.1, 0.4]) : r.pick([0.5, 2, 3, 0.2]), m = p === 1 ? -1 : -2, E = [[e0, m]]; for (let i = 0; i < 2; i++) { const [a, k] = E[E.length - 1]; let v = C * a ** p, j = k * p; while (v >= 10) { v /= 10; j++; } while (v < 1) { v *= 10; j--; } E.push([+v.toPrecision(10), j]); } const L = E.map(([a, k]) => Math.log10(a) + k);
          return {
            lv: 2, q: R`An iteration has errors $|e_0|=${D(E[0][0], 8)}\cdot${pow10(E[0][1])}$, $|e_1|=${D(E[1][0], 8)}\cdot${pow10(E[1][1])}$, $|e_2|=${D(E[2][0], 8)}\cdot${pow10(E[2][1])}$, following $|e_{n+1}|=C|e_n|^p$. Find $p$ and $C$.`, a: [p, D(C)], labels: ["p", "C"], v: [Math.round(((L[2] - L[1]) / (L[1] - L[0])) * 1e6) / 1e6, 10 ** (L[1] - p * L[0])].map((x) => +x.toFixed(6)),
            hint: R`Take the ratio $\frac{\ln(e_2/e_1)}{\ln(e_1/e_0)}$.`,
            why: [R`$\frac{e_2}{e_1}=\left(\frac{e_1}{e_0}\right)^p$. Here $\frac{e_1}{e_0}=${sci(E[1][0] / E[0][0], E[1][1] - E[0][1])}$ and $\frac{e_2}{e_1}=${sci(E[2][0] / E[1][0], E[2][1] - E[1][1])}$, so $p=${p}$.`, R`$C=\frac{|e_1|}{|e_0|${p > 1 ? `^{${p}}` : ""}}=${D(C)}$.`, ["Linear convergence: a fixed factor per step.", "Quadratic convergence: the number of correct digits roughly doubles.", "Cubic convergence: the number of correct digits roughly triples."][p - 1]],
          };
        },
        (r) => {
          const m = r.int(2, 5), a = r.int(1, 5), k = r.int(2, 5), rho = [m - 1, m]; let e = 1; for (let i = 0; i < k; i++) e -= e ** m / (m * e ** (m - 1));
          return {
            lv: 2, q: R`Newton's method is applied to $f(x)=(x-${a})^{${m}}$, starting at $x_0=${a + 1}$. By what factor is the error multiplied in each step, and what is the error $x_{${k}}-${a}$?`, a: [f.fr(...rho), f.fr((m - 1) ** k, m ** k)], labels: ["\\text{factor}", "x_{" + k + "}-" + a], v: [1 - 1 / m, e],
            hint: R`Write the step in terms of $e=x-${a}$.`,
            why: [R`$\frac f{f'}=\frac{(x-${a})^{${m}}}{${m}(x-${a})${m === 2 ? "" : `^{${m - 1}}`}}=\frac{x-${a}}{${m}}$.`, R`So $e_{n+1}=e_n-\frac{e_n}{${m}}=\frac{${m - 1}}{${m}}e_n$: only linear convergence, as $f'$ vanishes at the root.`, R`$e_0=1$, so $e_{${k}}=\left(\frac{${m - 1}}{${m}}\right)^{${k}}=${f.frac((m - 1) ** k, m ** k)}$. The modified step $x-${m}\frac{f}{f'}$ would land on the root at once.`],
          };
        },
        {
          lv: 2, q: R`$f$ is twice continuously differentiable on $\R$. Select every true statement.`, hint: R`Sketch what the tangent line does.`,
          multi: [[R`If $f(r)=0$ and $f'(r)\ne0$, then Newton converges for all starting points close enough to $r$`, true], [R`If $f$ has exactly one real root, Newton converges to it from every starting point`, false], [R`If $f'>0$, $f''>0$ on $\R$ and $f(r)=0$, then Newton converges to $r$ from every starting point`, true], [R`If $f(a)f(b)<0$ with $a<b$, bisection converges to some root in $(a,b)$`, true], [R`If Newton's iterates converge to $x^*$, then convergence is quadratic`, false]],
          why: [R`Near a simple root $|e_{n+1}|\le C|e_n|^2$, so a start with $C|e_0|<1$ converges.`, R`$x^3-2x+2$ has one real root near $-1.77$, but from $x_0=0$ the iterates are $0,1,0,1,\dots$`, R`For increasing convex $f$ the tangent lies below the graph, so $x_1\ge r$ from any start. After that the iterates decrease and are bounded below by $r$.`, R`At a multiple root, such as $f(x)=x^2$, convergence is only linear.`],
        },
        {
          lv: 3, q: R`"Newton's method converges quadratically to every root $r$." Let $e_n=x_n-r$. Which step fails?`, keep: true, ans: 2, hint: R`What if $f'(r)=0$?`,
          mc: [R`Taylor: $0=f(r)=f(x_n)-f'(x_n)e_n+\frac12f''(\xi_n)e_n^2$ for some $\xi_n$ between $r$ and $x_n$`, R`If $f'(x_n)\neq0$, divide by it: $e_{n+1}=e_n-\frac{f(x_n)}{f'(x_n)}=\frac{f''(\xi_n)}{2f'(x_n)}e_n^2$`, R`Near $r$ the quotient $\frac{f''(\xi_n)}{2f'(x_n)}$ is bounded by some constant $C$, as $f'$ and $f''$ are continuous`, R`If the quotient is bounded by $C$, then $|e_{n+1}|\le C|e_n|^2$`],
          why: [R`Boundedness needs $f'(x_n)$ to stay away from $0$, i.e. $f'(r)\ne0$. If $f'(r)=0$, the denominator tends to $0$.`, R`For $f=x^2$, $r=0$: the quotient is $\frac2{4x_n}=\frac1{2e_n}$, so $e_{n+1}=\frac12e_n$, which is linear.`],
        },
        {
          lv: 2, q: R`$g$ is continuously differentiable, $g(p)=p$ and $|g'(p)|<1$. Order the proof that $x_{n+1}=g(x_n)$ converges to $p$ for $x_0$ near $p$.`, hint: R`Get a bound $|g'|\le L<1$ on a symmetric interval first.`,
          order: [R`Choose $L$ with $|g'(p)|<L<1$`, R`By continuity of $g'$ there is $\delta>0$ with $|g'(x)|\le L$ for $|x-p|\le\delta$`, R`If $|x_n-p|\le\delta$, with this $\delta$, the mean value theorem gives $|x_{n+1}-p|=|g(x_n)-g(p)|\le L|x_n-p|$`, R`So $x_{n+1}$ is also within $\delta$ of $p$, and by induction $|x_n-p|\le L^n|x_0-p|$ for all $n$`, R`Since $L<1$, the right side of this bound tends to $0$`],
          why: [R`The interval is symmetric about $p$, so a step that brings you closer to $p$ can't leave it. This is needed to repeat the argument.`],
        },
        {
          lv: 2, q: R`Let $a>0$. Prove that $x_{n+1}=\frac12\left(x_n+\frac a{x_n}\right)$ converges to $\sqrt a$ for **every** $x_0>0$, and that $x_{n+1}-\sqrt a=\frac{(x_n-\sqrt a)^2}{2x_n}$.`, hint: R`Prove the identity first. It gives $x_n\ge\sqrt a$ for $n\ge1$.`,
          proof: {
            model: [R`All $x_n>0$ by induction. $x_{n+1}-\sqrt a=\frac{x_n^2+a-2x_n\sqrt a}{2x_n}=\frac{(x_n-\sqrt a)^2}{2x_n}\ge0$. So $x_n\ge\sqrt a$ for $n\ge1$.`, R`For $n\ge1$: $x_{n+1}-x_n=\frac{a-x_n^2}{2x_n}\le0$. So from $n=1$ on the sequence is decreasing and bounded below by $\sqrt a$, and it converges to some $L\ge\sqrt a>0$.`, R`Let $n\to\infty$ in the recursion, which is allowed as $L\ne0$: $L=\frac12\left(L+\frac aL\right)$, so $L^2=a$ and $L=\sqrt a$.`, R`The identity also gives $|e_{n+1}|\le\frac{|e_n|^2}{2\sqrt a}$ for $n\ge1$: quadratic convergence.`],
            rubric: [R`Proves the error identity by completing the square`, R`Shows boundedness below and monotonicity from $n=1$`, R`Uses monotone convergence and takes the limit in the recursion`, R`Notes that the limit is positive`],
          },
        },
        {
          lv: 3, q: R`Let $f$ be twice continuously differentiable, $f(r)=0$, $f'(r)\ne0$. Prove there are $\delta,C>0$ such that for $|x_0-r|\le\delta$ Newton's iterates stay within $\delta$ of $r$, converge to $r$, and satisfy $|e_{n+1}|\le C|e_n|^2$.`, hint: R`Expand $f(r)$ around $x_n$, then choose $\delta$ with $C\delta<1$.`,
          proof: {
            model: [R`$f'$ is continuous and $f'(r)\ne0$, so there are $\delta_0>0$ and $m>0$ with $|f'(x)|\ge m$ for $|x-r|\le\delta_0$. Let $M$ be the maximum of $|f''|$ on this closed interval, and $C=\frac{M+1}{2m}$.`, R`Let $|x_n-r|\le\delta_0$. Taylor's theorem gives $0=f(r)=f(x_n)-f'(x_n)e_n+\frac12f''(\xi)e_n^2$ with $\xi$ between $r$ and $x_n$.`, R`Divide by $f'(x_n)\ne0$: $e_{n+1}=e_n-\frac{f(x_n)}{f'(x_n)}=\frac{f''(\xi)}{2f'(x_n)}e_n^2$. So $|e_{n+1}|\le C|e_n|^2$.`, R`Let $\delta=\min\left(\delta_0,\frac1{2C}\right)$. If $|e_n|\le\delta$, then $|e_{n+1}|\le C\delta|e_n|\le\frac12|e_n|\le\delta$.`, R`By induction all iterates stay within $\delta$ and $|e_n|\le2^{-n}|e_0|\to0$.`],
            rubric: [R`Bounds $|f'|$ from below and $|f''|$ from above near $r$`, R`Uses Taylor around $x_n$ with remainder`, R`Derives the error recursion`, R`Chooses $\delta$ so that the iterates can't leave, and concludes convergence`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    interp: {
      guide: {
        ideas: [
          R`Through $n+1$ points with distinct $x_i$ passes **exactly one** polynomial of degree at most $n$.`,
          R`**Lagrange form:** $p(x)=\sum y_kL_k(x)$ with $L_k(x)=\prod_{j\ne k}\dfrac{x-x_j}{x_k-x_j}$, so $L_k(x_j)=1$ if $j=k$ and $0$ otherwise.`,
          R`**Newton form:** $p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)+\dots$ with **divided differences** $c_k=f[x_0,\dots,x_k]$, where $f[x_0,\dots,x_k]=\dfrac{f[x_1,\dots,x_k]-f[x_0,\dots,x_{k-1}]}{x_k-x_0}$.`,
          R`**Error:** $f(x)-p(x)=\dfrac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^n(x-x_i)$ for some $\xi$ in the interval containing $x$ and the nodes.`,
          R`A **cubic spline** is a cubic on each piece, joined so that $S,S',S''$ are continuous. A natural spline also has $S''=0$ at both ends.`,
        ],
        approach: [
          R`By hand, use divided differences. Adding a point adds one term and leaves the others alone.`,
          R`For an error bound, bound the derivative and the node product separately. For linear interpolation with spacing $h$ the result is $\frac{h^2}8\max|f''|$.`,
          R`Many points? Use splines, or Chebyshev nodes, which cluster near the ends. High degree with equally spaced nodes oscillates.`,
        ],
        ex: {
          q: R`Find the polynomial of degree at most $2$ through $(0,1)$, $(1,3)$, $(2,9)$.`,
          s: [R`First differences: $\frac{3-1}1=2$ and $\frac{9-3}1=6$. Second: $\frac{6-2}{2-0}=2$.`, R`$p=1+2x+2x(x-1)$.`],
          a: R`$p(x)=2x^2+1$`,
        },
        traps: [
          R`The degree can be smaller than $n$: three points on a line give degree $1$.`,
          R`More equally spaced nodes don't always help: for $\frac1{1+25x^2}$ on $[-1,1]$ the error near the ends grows without bound.`,
          R`Outside the nodes $\prod(x-x_i)$ grows fast, so extrapolation is risky.`,
        ],
        fig: fig.plot({ x: [-1.05, 1.05], y: [-0.6, 2.1], fns: [{ f: runge, c: 1 }, { f: RP, c: 2, dash: true }], pts: RX.map((x) => [x, runge(x), "", { c: 3 }]), step: [0.5, 0.5], alt: "Runge phenomenon" }),
        figcap: R`$\frac1{1+25x^2}$ (solid) and its degree $10$ interpolant at $11$ equally spaced points (dashed).`,
      },
      qs: [
        (r) => {
          const a = r.nz(-3, 3), b = r.int(-5, 5), c = r.int(-6, 6), x = r.sample(range(7, -2), 3).sort((u, v) => u - v), y = x.map((t) => a * t * t + b * t + c), d1 = q(y[1] - y[0], x[1] - x[0]), d2 = q(y[2] - y[1], x[2] - x[1]);
          return {
            q: R`Find the polynomial $p(x)$ of degree at most $2$ through $(${x[0]},${y[0]})$, $(${x[1]},${y[1]})$ and $(${x[2]},${y[2]})$.`, a: f.polyA([a, b, c]), v: x.every((t, i) => near(lag(x, y)(t), y[i])) && near(lag(x, y)(0.37), a * 0.1369 + b * 0.37 + c, 1e-7),
            hint: R`Build a table of divided differences.`,
            why: [R`First divided differences: $\frac{${y[1]}-${f.par(y[0])}}{${x[1] - x[0]}}=${qT(d1)}$ and $\frac{${y[2]}-${f.par(y[1])}}{${x[2] - x[1]}}=${qT(d2)}$.`, R`Second: $\frac{${qT(d2)}-${f.par(d1[0])}}{${x[2] - x[0]}}=${a}$.`, R`$p=${f.lc([1, d1[0], a], [y[0] + "", `(x${x[0] ? f.sg(-x[0]) : ""})`, `(x${x[0] ? f.sg(-x[0]) : ""})(x${x[1] ? f.sg(-x[1]) : ""})`])}=${f.poly([a, b, c])}$.`],
          };
        },
        (r) => {
          const n = 4, x = r.sample(range(8, -3), n).sort((u, v) => u - v), k = r.int(0, n - 1), t = r.pick(range(8, -3).filter((z) => !x.includes(z))), A = x.filter((_, j) => j !== k), N = A.reduce((s, z) => s * (t - z), 1), De = A.reduce((s, z) => s * (x[k] - z), 1);
          return {
            q: R`The nodes are $x_0,\dots,x_3=${x.join(",\\ ")}$. Evaluate the Lagrange basis polynomial $L_{${k}}$ at $x=${t}$.`, a: f.fr(N, De), v: lag(x, x.map((_, j) => (j === k ? 1 : 0)))(t), hint: R`$L_{${k}}$ is $1$ at $x_{${k}}=${x[k]}$ and $0$ at the other nodes.`,
            why: [R`$L_{${k}}(x)=\frac{${A.map((z) => `(x${z ? f.sg(-z) : ""})`).join("")}}{${A.map((z) => `(${x[k] - z})`).join("")}}$.`, R`At $x=${t}$ the numerator is $${A.map((z) => `(${t - z})`).join("")}=${N}$, and the denominator is $${De}$.`, R`$L_{${k}}(${t})=${f.frac(N, De)}$. This is the factor by which an error in $y_{${k}}$ enters $p(${t})$.`],
          };
        },
        (r) => {
          const c = [r.int(-5, 9), r.nz(-4, 4), r.nz(-3, 3), r.nz(-2, 2)], x = r.bool() ? [0, 1, 2, 3] : [0, 1, 3, 4], N = (t) => c[0] + c[1] * (t - x[0]) + c[2] * (t - x[0]) * (t - x[1]) + c[3] * (t - x[0]) * (t - x[1]) * (t - x[2]), y = x.map(N); const T = [y.map((v) => q(v))]; for (let k = 1; k < 4; k++) T.push(range(4 - k).map((i) => qd(qa(T[k - 1][i + 1], qn(T[k - 1][i])), q(x[i + k] - x[i]))));
          return {
            q: R`Find the divided differences $f[x_0,x_1]$, $f[x_0,x_1,x_2]$ and $f[x_0,x_1,x_2,x_3]$ for this table.${f.table(["x", ...x], [["f", ...y]])}`, a: [qA(T[1][0]), qA(T[2][0]), qA(T[3][0])], labels: ["f[x_0,x_1]", "f[x_0,x_1,x_2]", "f[x_0,\\dots,x_3]"], v: c.slice(1),
            why: [R`First: $${T[1].map(qT).join(",\\ ")}$, each a slope between neighbours.`, R`Second: differences of these over $x_{i+2}-x_i$: $${T[2].map(qT).join(",\\ ")}$.`, R`Third: $\frac{${qT(T[2][1])}-${f.par(qv(T[2][0]))}}{${x[3] - x[0]}}=${qT(T[3][0])}$.`],
          };
        },
        (r) => {
          let C, y, v; do { C = [r.nz(-2, 2), r.int(-4, 4), r.int(-5, 5), r.int(-6, 6)]; y = range(4).map((t) => f.polyV(C, t)); v = f.polyV(C, 4); } while (Math.abs(v) > 150); const d = [y]; for (let k = 1; k < 4; k++) d.push(d[k - 1].slice(1).map((z, i) => z - d[k - 1][i]));
          return {
            lv: 2, q: R`$p$ is a polynomial of degree at most $3$ with $p(0)=${y[0]}$, $p(1)=${y[1]}$, $p(2)=${y[2]}$, $p(3)=${y[3]}$. Find $p(4)$.`, a: v, v: 4 * y[3] - 6 * y[2] + 4 * y[1] - y[0], hint: R`The third differences of a cubic at equally spaced points are constant.`,
            why: [R`First differences: $${d[1].join(",\\ ")}$. Second: $${d[2].join(",\\ ")}$. Third: $${d[3][0]}$, which is constant for a cubic.`, R`Extend back down: the next second difference is $${d[2][1]}${f.sg(d[3][0])}=${d[2][1] + d[3][0]}$, and the next first difference is $${d[1][2]}${f.sg(d[2][1] + d[3][0])}=${d[1][2] + d[2][1] + d[3][0]}$.`, R`$p(4)=${y[3]}${f.sg(d[1][2] + d[2][1] + d[3][0])}=${v}$.`],
          };
        },
        (r) => {
          const L = r.int(1, 4), M = r.pick([1, 2, 4, 5, 8, 9, 10]), k = r.int(2, 5); let n = 1; while ((L / n) ** 2 * M / 8 > 10 ** -k * (1 + 1e-12)) n++; const ex = L * Math.sqrt((M * 10 ** k) / 8);
          return {
            lv: 2, q: R`$f$ on $[0,${L}]$ has $|f''|\le${M}$. You connect the values at $n+1$ equally spaced points by straight lines. What is the smallest $n$ for which the error bound guarantees an error of at most $10^{-${k}}$ everywhere?`, a: Math.ceil(ex - 1e-9), v: n, hint: R`On one piece of length $h$ the error is at most $\frac{h^2}8\max|f''|$.`,
            why: [R`On $[x_i,x_{i+1}]$ the error is $\frac{|f''(\xi)|}2(x-x_i)(x_{i+1}-x)\le\frac{${M}}2\cdot\frac{h^2}4=\frac{${M}h^2}8$.`, R`With $h=\frac{${L}}n$: $\frac{${M}\cdot${L * L}}{8n^2}\le10^{-${k}}$ gives $n\ge\sqrt{\frac{${M * L * L}\cdot10^{${k}}}8}\approx${D(ex, 2)}$.`, R`So $n=${n}$.`],
          };
        },
        (r) => {
          const y = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; let d2 = y[0] - 2 * y[1] + y[2]; if (!d2) { y[2] += 1; d2 = 1; } const M = q(3 * d2, 2), m = q(y[2] - y[0], 2), Mv = qv(M), mv2 = qv(m);
          /* check with explicit pieces */
          const a3 = Mv / 6, b1 = y[1] - y[0] - a3, S1 = (t) => y[0] + b1 * t + a3 * t ** 3, S2 = (t) => y[1] + mv2 * t + (Mv / 2) * t * t - (Mv / 6) * t ** 3;
          return {
            lv: 3, q: R`$S$ is the **natural** cubic spline through $(0,${y[0]})$, $(1,${y[1]})$, $(2,${y[2]})$. Find $S''(1)$ and $S'(1)$.`, a: [qA(M), qA(m)], labels: ["S''(1)", "S'(1)"], v: near(S1(1), y[1]) && near(b1 + 3 * a3, mv2) && near(S2(1), y[2]) && near(Mv - Mv * 1, 0),
            hint: R`$S''$ is piecewise linear with $S''(0)=S''(2)=0$. Let $M=S''(1)$ and integrate.`,
            why: [R`With $M=S''(1)$, on $[0,1]$ $S''=Mx$, so $S'(1)=(y_1-y_0)+\frac M3=${y[1] - y[0]}+\frac M3$.`, R`On $[1,2]$ $S''=M(2-x)$, so $S'(1)=(y_2-y_1)-\frac M3=${y[2] - y[1]}-\frac M3$.`, R`Equate: $\frac{2M}3=${d2}$, so $M=${qT(M)}$, and then $S'(1)=${qT(m)}$.`],
          };
        },
        (r) => {
          const y0 = r.int(-5, 5), y1 = r.int(-5, 5), d0 = r.int(-6, 6); let d1; do d1 = r.int(-6, 6); while (d1 === d0); const c2 = 3 * (y1 - y0) - 2 * d0 - d1, c3 = 2 * (y0 - y1) + d0 + d1, ans = q(4 * (y0 + y1) + d0 - d1, 8), H = (t) => y0 + d0 * t + c2 * t * t + c3 * t ** 3;
          return {
            lv: 2, q: R`The cubic $p$ satisfies $p(0)=${y0}$, $p'(0)=${d0}$, $p(1)=${y1}$, $p'(1)=${d1}$ (Hermite interpolation). Find $p\!\left(\tfrac12\right)$.`, a: qA(ans), v: near(H(1), y1) && near(num.d(H, 1), d1, 1e-5) && near(H(0.5), qv(ans)), hint: R`Write $p=y_0+d_0x+cx^2+dx^3$ with $y_0=p(0)$ and $d_0=p'(0)$, and solve for $c,d$.`,
            why: [R`$p=y_0+d_0x+cx^2+dx^3$. The conditions at $1$ are $c+d=${y1 - y0 - d0}$ and $2c+3d=${d1 - d0}$.`, R`So $d=${c3}$ and $c=${c2}$.`, R`$p(\frac12)=${y0}${f.sg(d0)}\cdot\frac12${f.sg(c2)}\cdot\frac14${f.sg(c3)}\cdot\frac18=${qT(ans)}$, which agrees with $\frac{y_0+y_1}2+\frac{d_0-d_1}8$.`],
          };
        },
        (r) => {
          const h = r.pick([[1, 10], [1, 5], [1, 4], [1, 2], [1, 3], [2, 5]]), M = r.int(1, 9), H = h[0] / h[1]; let m = 0; for (let i = 0; i <= 20000; i++) { const x = -H + (2 * H * i) / 20000; m = Math.max(m, Math.abs((x * x - H * H) * x)); } const n = M * h[0] ** 3, d = 27 * h[1] ** 3;
          return {
            lv: 3, q: R`$p$ is the quadratic interpolating $f$ at $-h,0,h$ with $h=${f.frac(...h)}$, and $|f'''|\le${M}$ on $[-h,h]$. Find the best bound for $|f(x)-p(x)|$ on $[-h,h]$ that the error formula gives.`, a: `${f.fr(n, d)}*sqrt(3)`, v: (M * m) / 6, hint: R`Maximise $|x(x^2-h^2)|$ on $[-h,h]$.`,
            why: [R`$|f(x)-p(x)|\le\frac{${M}}{3!}\max|x(x^2-h^2)|$.`, R`$\frac d{dx}(x^3-h^2x)=0$ at $x=\pm\frac h{\sqrt3}$, where $|x(x^2-h^2)|=\frac{2h^3}{3\sqrt3}$.`, R`The bound is $\frac{${M}}6\cdot\frac{2h^3}{3\sqrt3}=\frac{${M}h^3}{9\sqrt3}$, and $h^3=${f.frac(h[0] ** 3, h[1] ** 3)}$ gives $${f.frac(n, d)}\sqrt3\approx${D((n / d) * Math.sqrt(3), 6)}$.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`Use uniqueness: two polynomials of degree at most $n$ that agree at $n+1$ points are equal.`,
          multi: [[R`$\sum_kL_k(x)=1$ for all $x$`, true], [R`The Lagrange and Newton forms can give different polynomials for the same data`, false], [R`$f[x_0,x_1,x_2]$ doesn't change if the nodes are reordered`, true], [R`If $f$ is a polynomial of degree at most $n$, interpolation at $n+1$ nodes reproduces $f$`, true], [R`For every continuous $f$, interpolants at equally spaced nodes converge uniformly to $f$ as $n\to\infty$`, false], [R`Chebyshev nodes minimise $\max_{[-1,1]}\left|\prod(x-x_i)\right|$ among all choices of $n+1$ nodes in $[-1,1]$`, true]],
          why: [R`$\sum L_k$ interpolates the constant $1$ and has degree at most $n$, so it is $1$. The same uniqueness settles the second and fourth statements.`, R`$f[x_0,x_1,x_2]$ is the leading coefficient of the interpolating quadratic, which doesn't depend on the order.`, R`Runge's function $\frac1{1+25x^2}$ is a counterexample for equally spaced nodes.`, R`With Chebyshev nodes the product is $2^{-n}T_{n+1}(x)$, whose maximum $2^{-n}$ is the smallest possible for a monic polynomial of degree $n+1$.`],
        },
        {
          lv: 3, q: R`"For infinitely differentiable $f$ on $[-1,1]$, the interpolants $p_n$ at $n+1$ equally spaced points converge uniformly to $f$." Which step fails?`, keep: true, ans: 2, hint: R`How fast can derivatives grow? Try $\frac1{1+25x^2}$.`,
          mc: [R`$f(x)-p_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^n(x-x_i)$ for some $\xi\in(-1,1)$`, R`$|x-x_i|\le2$, so the product is at most $2^{n+1}$`, R`$\frac{2^{n+1}}{(n+1)!}\max|f^{(n+1)}|\to0$, because factorials grow faster than exponentials`, R`If that quantity tends to $0$, the convergence is uniform on $[-1,1]$`],
          why: [R`$\max|f^{(n+1)}|$ also depends on $n$. For $\frac1{1+25x^2}$ it grows like $5^{n+1}(n+1)!$, which beats the factorial.`, R`If all derivatives are bounded by $CA^n$, as for $e^x$ or $\sin x$, the argument is correct.`],
        },
        {
          lv: 2, q: R`Order the proof that at most one polynomial of degree $\le n$ passes through $n+1$ points with distinct $x_i$.`, hint: R`Subtract two candidates.`,
          order: [R`Let $p$ and $s$ both have degree at most $n$ with $p(x_i)=s(x_i)=y_i$ for $i=0,\dots,n$`, R`Then $d=p-s$ has degree at most $n$ and $d(x_i)=0$ for all $i$`, R`So this $d$ has at least $n+1$ distinct roots`, R`A nonzero polynomial of degree at most $n$ has at most $n$ roots, so $d=0$ and $p=s$`],
          why: [R`The count of $n+1$ roots uses that the $x_i$ are distinct.`, R`Existence is a separate statement and follows from Lagrange's formula.`],
        },
        {
          lv: 2, q: R`Let $L_0,\dots,L_n$ be the Lagrange basis for distinct nodes $x_0,\dots,x_n$. Prove $\sum_kx_k^mL_k(x)=x^m$ for $0\le m\le n$, and $\sum_k(x_k-x)^mL_k(x)=0$ for $1\le m\le n$.`, hint: R`The first sum interpolates $x^m$.`,
          proof: {
            model: [R`Fix $m\le n$ and let $p(x)=\sum_kx_k^mL_k(x)$. It has degree at most $n$, and $p(x_j)=x_j^m$ as $L_k(x_j)=0$ for $k\ne j$ and $L_j(x_j)=1$.`, R`$x^m$ also has degree at most $n$ and takes the same values at the $n+1$ nodes. By uniqueness $p(x)=x^m$.`, R`For the second part, fix a number $t$ and consider the polynomial $(x-t)^m$ in $x$, of degree $m\le n$. By the same argument $(x-t)^m=\sum_k(x_k-t)^mL_k(x)$ for all $x$.`, R`Put $x=t$: the left side is $0$ since $m\ge1$. So $\sum_k(x_k-t)^mL_k(t)=0$ for every $t$.`],
            rubric: [R`Evaluates the sum at the nodes`, R`Uses uniqueness with the degree condition $m\le n$`, R`Applies the same argument to $(x-t)^m$ with $t$ fixed`, R`Sets $x=t$ and uses $m\ge1$`],
          },
        },
        {
          lv: 3, q: R`Let $f$ be $n+1$ times continuously differentiable on $[a,b]$ and $p$ interpolate $f$ at distinct $x_0,\dots,x_n\in[a,b]$. Prove that for each $x\in[a,b]$ there is $\xi\in[a,b]$ with $f(x)-p(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod(x-x_i)$.`, hint: R`For fixed $x$ study $\phi(t)=f(t)-p(t)-K\prod(t-x_i)$ with a suitable $K$.`,
          proof: {
            model: [R`Let $w(t)=\prod_{i=0}^n(t-x_i)$. If $x$ is a node, both sides are $0$ and any $\xi$ works. Otherwise $w(x)\ne0$.`, R`Put $K=\frac{f(x)-p(x)}{w(x)}$ and $\phi(t)=f(t)-p(t)-Kw(t)$. Then $\phi$ vanishes at $x_0,\dots,x_n$ and at $x$: $n+2$ distinct points of $[a,b]$.`, R`By Rolle's theorem $\phi'$ has at least $n+1$ distinct zeros, $\phi''$ at least $n$, and so on. So $\phi^{(n+1)}$ has at least one zero $\xi\in[a,b]$.`, R`$p^{(n+1)}=0$ since $\deg p\le n$, and $w^{(n+1)}=(n+1)!$ as $w$ is monic of degree $n+1$. So $0=\phi^{(n+1)}(\xi)=f^{(n+1)}(\xi)-K(n+1)!$.`, R`Hence $K=\frac{f^{(n+1)}(\xi)}{(n+1)!}$, and $f(x)-p(x)=Kw(x)$ is the claim.`],
            rubric: [R`Treats the case where $x$ is a node`, R`Chooses $K$ so that $\phi$ has $n+2$ zeros`, R`Applies Rolle repeatedly`, R`Computes the $(n+1)$st derivatives of $p$ and $w$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    quad: {
      guide: {
        ideas: [
          R`With $h=\frac{b-a}n$: **trapezoid** $T_n=h\left(\frac{f_0}2+f_1+\dots+f_{n-1}+\frac{f_n}2\right)$, **midpoint** $M_n=h\sum f(\text{midpoints})$, **Simpson** ($n$ even) $S_n=\frac h3(f_0+4f_1+2f_2+4f_3+\dots+4f_{n-1}+f_n)$.`,
          R`**Errors:** $|E_T|\le\frac{(b-a)h^2}{12}\max|f''|$, $|E_M|\le\frac{(b-a)h^2}{24}\max|f''|$, $|E_S|\le\frac{(b-a)h^4}{180}\max|f^{(4)}|$.`,
          R`The **degree of exactness** of $\sum w_if(x_i)$ is the largest $d$ such that it is exact for all polynomials of degree $\le d$. Simpson: $3$.`,
          R`**Gauss quadrature** chooses the nodes too. With $n$ nodes it is exact up to degree $2n-1$, the most possible. On $[-1,1]$ with $2$ nodes: $x=\pm\frac1{\sqrt3}$, weights $1$.`,
          R`**Richardson:** if $A(h)=I+ch^p+\dots$, then $\dfrac{2^pA(h/2)-A(h)}{2^p-1}$ removes the $h^p$ term.`,
        ],
        approach: [
          R`To find weights, require exactness for $1,x,x^2,\dots$ and solve the linear equations.`,
          R`To find the degree of exactness, test $1,x,x^2,\dots$ until one fails. Symmetric rules get odd powers for free.`,
          R`To measure the order, halve $h$: the error should drop by $2^p$.`,
        ],
        ex: {
          q: R`Estimate $\int_0^1x^4\,dx$ with Simpson's rule, $n=2$.`,
          s: [R`$h=\frac12$: $S=\frac16\left(0+4\cdot\frac1{16}+1\right)=\frac5{24}$.`, R`Exact: $\frac15$. The error is $\frac1{120}$, and the bound $\frac{h^4}{180}\cdot24=\frac1{120}$ is attained because $f^{(4)}$ is constant.`],
          a: R`$\frac5{24}$`,
        },
        traps: [
          R`Simpson needs an **even** number of intervals.`,
          R`The error formulas need bounded derivatives. For $\int_0^1\sqrt x\,dx$ the trapezoid rule only has order $1.5$.`,
          R`Don't forget the factor $\frac{b-a}2$ when you move a Gauss rule from $[-1,1]$ to $[a,b]$.`,
        ],
        fig: fig.plot({ x: [-0.2, 4.3], y: [0, 5], fns: [{ f: (x) => 1 + 2.6 * Math.sin(0.75 * x) + 0.12 * x * x, c: 1 }], polys: range(4).map((i) => { const g = (x) => 1 + 2.6 * Math.sin(0.75 * x) + 0.12 * x * x; return { pts: [[i, 0], [i, g(i)], [i + 1, g(i + 1)], [i + 1, 0]], c: 2 }; }), nonum: true, alt: "Trapezoid rule with four intervals" }),
        figcap: R`The trapezoid rule replaces $f$ by chords. Where $f$ is concave it underestimates.`,
      },
      qs: [
        (r) => {
          const n = r.pick([4, 6]), hs = r.pick([[1, 1], [1, 2], [2, 1]]), h = hs[0] / hs[1], t = r.int(0, 1), y = range(n + 1).map(() => r.int(0, 9)), a = r.int(0, 2), w = range(n + 1).map((i) => (i === 0 || i === n ? 1 : t ? (i % 2 ? 4 : 2) : 2)), s = dot(w, y), ans = q(s * hs[0], hs[1] * (t ? 3 : 2));
          const chk = t ? range(n / 2).reduce((S, i) => S + (h / 3) * (y[2 * i] + 4 * y[2 * i + 1] + y[2 * i + 2]), 0) : range(n).reduce((S, i) => S + (h * (y[i] + y[i + 1])) / 2, 0);
          return {
            q: R`Estimate $\displaystyle\int_{${a}}^{${D(a + n * h)}}f(x)\,dx$ from this table with the ${t ? "**Simpson**" : "**trapezoid**"} rule using all points.${f.table(["x", ...y.map((_, i) => D(a + i * h))], [["f", ...y]])}`, a: qA(ans), v: chk,
            why: [R`$h=${D(h)}$ and $n=${n}$. The weights are $${w.join(",\\ ")}$, with the factor $\frac h${t ? 3 : 2}$ in front.`, R`The weighted sum is $${w.map((c, i) => (c === 1 ? "" : c + "\\cdot") + y[i]).join("+")}=${s}$.`, R`$\frac{${D(h)}}${t ? 3 : 2}\cdot${s}=${qT(ans)}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), L = r.int(1, 4), M = r.pick([1, 2, 3, 5, 6, 10, 12]), k = r.int(3, 6), c = [12, 24, 180][t], p = [2, 2, 4][t], B = (n) => (M * L ** (p + 1)) / (c * n ** p); let n = t === 2 ? 2 : 1; while (B(n) > 10 ** -k * (1 + 1e-12)) n += t === 2 ? 2 : 1; const ex = ((M * L ** (p + 1) * 10 ** k) / c) ** (1 / p), al = Math.max(t === 2 ? 2 : 1, t === 2 ? 2 * Math.ceil(ex / 2 - 1e-9) : Math.ceil(ex - 1e-9));
          return {
            lv: 2, q: R`$|f${t === 2 ? "^{(4)}" : "''"}|\le${M}$ on $[0,${L}]$. Find the smallest $n$ for which the standard error bound guarantees that the ${["trapezoid", "midpoint", "Simpson"][t]} rule with $n$ intervals has error at most $10^{-${k}}$.`, a: al, v: n, hint: R`The bound is $\frac{(b-a)h^{${p}}}{${c}}\max|f${t === 2 ? "^{(4)}" : "''"}|$.`,
            why: [R`$\frac{(b-a)h^{${p}}}{${c}}\cdot${M}$ with $h=\frac{${L}}n$ is $\frac{${M * L ** (p + 1)}}{${c}n^{${p}}}$.`, R`This is at most $10^{-${k}}$ iff $n\ge\left(\frac{${M * L ** (p + 1)}\cdot10^{${k}}}{${c}}\right)^{1/${p}}\approx${D(ex, 3)}$.`, t === 2 ? R`Simpson needs $n$ even, so $n=${n}$.` : R`So $n=${n}$.`],
          };
        },
        (r) => {
          const B = [["f(0)", [0], [2], 1], [R`f(-1)+f(1)`, [-1, 1], [1, 1], 1], [R`\tfrac13\big(f(-1)+4f(0)+f(1)\big)`, [-1, 0, 1], [1 / 3, 4 / 3, 1 / 3], 3], [R`\tfrac14\big(f(-1)+3f(-\tfrac13)+3f(\tfrac13)+f(1)\big)`, [-1, -1 / 3, 1 / 3, 1], [0.25, 0.75, 0.75, 0.25], 3], [R`f(-\tfrac1{\sqrt3})+f(\tfrac1{\sqrt3})`, [-1 / Math.sqrt(3), 1 / Math.sqrt(3)], [1, 1], 3], [R`\tfrac19\big(5f(-\sqrt{0.6})+8f(0)+5f(\sqrt{0.6})\big)`, [-Math.sqrt(0.6), 0, Math.sqrt(0.6)], [5 / 9, 8 / 9, 5 / 9], 5], [R`\tfrac12f(-1)+\tfrac32f(\tfrac13)`, [-1, 1 / 3], [0.5, 1.5], 2], [R`f(-\tfrac12)+f(\tfrac12)`, [-0.5, 0.5], [1, 1], 1], [R`2f(-1)`, [-1], [2], 0], [R`\tfrac1{45}\big(7f(-1)+32f(-\tfrac12)+12f(0)+32f(\tfrac12)+7f(1)\big)`, [-1, -0.5, 0, 0.5, 1], [7, 32, 12, 32, 7].map((x) => x / 45), 5]], k = r.pick(B), E = (d) => k[1].reduce((s, x, i) => s + k[2][i] * x ** d, 0), I = (d) => (d % 2 ? 0 : 2 / (d + 1)); let d = 0; while (near(E(d), I(d))) d++;
          return {
            lv: 2, q: R`What is the degree of exactness of the rule $\displaystyle\int_{-1}^1f(x)\,dx\approx ${k[0]}$?`, a: k[3], v: d - 1, hint: R`Test $1,x,x^2,\dots$ in turn. The exact integral of $x^d$ is $\frac2{d+1}$ for even $d$ and $0$ for odd $d$.`,
            why: [R`The rule is exact for ${range(k[3] + 1).map((j) => (j === 0 ? "$1$" : j === 1 ? "$x$" : `$x^{${j}}$`)).join(", ")}.`, R`For $x^{${d}}$ the rule gives $${D(E(d), 5)}$, but the integral is $${D(I(d), 5)}$.`, R`So the degree of exactness is $${k[3]}$.`],
          };
        },
        (r) => {
          const [n, d] = r.pick([[1, 2], [2, 3], [1, 1], [3, 4], [3, 5], [4, 5], [1, 3], [5, 6]]), w = q(d * d, 3 * n * n), w0 = qa(q(2), qm(q(-2), w)), a = n / d;
          return {
            lv: 2, q: R`Find $w_0,w_1$ so that $\displaystyle\int_{-1}^1f(x)\,dx\approx w_1f(-c)+w_0f(0)+w_1f(c)$ with $c=${f.frac(n, d)}$ is exact for all polynomials of degree at most $3$.`, a: [qA(w0), qA(w)], labels: ["w_0", "w_1"], v: near(2 * qv(w) + qv(w0), 2) && near(2 * qv(w) * a * a, 2 / 3),
            hint: R`Odd powers are automatic by symmetry. Use $f=1$ and $f=x^2$.`,
            why: [R`$f=x$ and $f=x^3$ give $0=0$ by symmetry.`, R`$f=x^2$: $2w_1\cdot${f.frac(n * n, d * d)}=\frac23$, so $w_1=${qT(w)}$.`, R`$f=1$: $w_0+2w_1=2$, so $w_0=${qT(w0)}$.${qv(w0) < 0 ? " A negative weight is allowed but makes the rule more sensitive to errors in $f$." : ""}`],
          };
        },
        (r) => {
          const [a, b, c, d] = [r.nz(-5, 5) * 9, r.int(-3, 3) * 3, r.int(-5, 5), r.int(-5, 5)], G = 2 * (a / 9 + b / 3 + d), E = q(2 * a * 3 + 10 * b + 30 * d, 15), g = (x) => a * x ** 4 + b * x * x + c * x + d;
          return {
            lv: 2, q: R`Let $f(x)=${f.poly([a, 0, b, c, d])}$. Find the value that the two-point Gauss rule $f(-\frac1{\sqrt3})+f(\frac1{\sqrt3})$ gives for $\int_{-1}^1f$, and the exact integral.`, a: [G, qA(E)], labels: ["\\text{Gauss}", "\\text{exact}"], v: [g(-1 / Math.sqrt(3)) + g(1 / Math.sqrt(3)), num.int(g, -1, 1)],
            hint: R`$x^2=\frac13$ and $x^4=\frac19$ at both nodes.`,
            why: [R`At the nodes $x^4=\frac19$ and $x^2=\frac13$, and the odd term cancels: $2\left(\frac{${a}}9+\frac{${b}}3${f.sg(d)}\right)=${G}$.`, R`Exact: $2\left(\frac{${a}}5+\frac{${b}}3${f.sg(d)}\right)=${qT(E)}$.`, R`The difference comes only from $x^4$: $2\left(\frac19-\frac15\right)\cdot${f.par(a)}$. Terms up to $x^3$ are integrated exactly.`],
          };
        },
        (r) => {
          const p = r.pick([1, 2, 2, 4]), I = r.int(100, 900) / 100, c = r.nz(-6, 6) * (2 ** p === 16 ? 0.16 : 0.08), A = +(I + c).toFixed(6), B = +(I + c / 2 ** p).toFixed(6), K = 2 ** p;
          return {
            lv: 2, q: R`A method with error $ch^{${p}}+\dots$ gives $A(h)=${D(A)}$ and $A(\frac h2)=${D(B)}$. Use Richardson extrapolation to get a better value.`, a: D(I), v: (() => { const e = (A - B) / (1 - 1 / K); return +(A - e).toFixed(8); })(), hint: R`Solve $A(h)=I+E$, $A(\frac h2)=I+\frac{E}{${K}}$ for $I$.`,
            why: [R`Assume $A(h)=I+E$ and $A(\frac h2)=I+\frac E{${K}}$, since halving $h$ divides the error by $2^{${p}}=${K}$.`, R`Eliminate $E$: $I\approx\frac{${K}A(h/2)-A(h)}{${K - 1}}=\frac{${D(K * B)}-${D(A)}}{${K - 1}}=${D(I)}$.${p === 2 ? " With the trapezoid rule this combination is exactly Simpson's rule." : ""}`],
          };
        },
        (r) => {
          const p = r.int(1, 4), e = r.pick([3.2, 4.8, 6.4, 1.6, 8]), k = r.int(2, 3), e1 = e / 2 ** p, j = r.int(1, 2), E3 = e / 2 ** (p * (1 + j));
          return {
            lv: 2, q: R`With step $h$ the error of a quadrature rule is $${D(e)}\cdot10^{-${k}}$, and with step $\frac h2$ it is $${D(e1)}\cdot10^{-${k}}$. What is the order $p$, and what error do you expect with step $\frac h{${2 ** (1 + j)}}$? Give it as $m\cdot10^{-${k}}$.`, a: [p, D(E3, 12)], labels: ["p", "m"], v: [Math.log2(e / e1), (e1 * (1 / 2 ** j) ** p)],
            why: [R`$\frac{${D(e)}}{${D(e1)}}=${2 ** p}=2^{${p}}$, so the error behaves like $h^{${p}}$ and $p=${p}$.`, R`Going from $\frac h2$ to $\frac h{${2 ** (1 + j)}}$ divides the error by $${2 ** (p * j)}$: $m=${D(E3, 12)}$.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement about estimates of $\int_a^bf$.`, hint: R`Draw a convex function. For periodic functions, think of $e^{2\pi ikx}$.`,
          multi: [[R`If $f''>0$, the trapezoid rule overestimates`, true], [R`If $f''>0$, the midpoint rule overestimates`, false], [R`Simpson's rule is exact for cubics, although it uses a quadratic`, true], [R`Some rule with $3$ nodes is exact for all polynomials of degree $6$`, false], [R`$S_{2n}=\frac{2M_n+T_n}3$`, true], [R`Doubling $n$ divides the trapezoid error by about $4$ for every continuous $f$`, false]],
          why: [R`Chords of a convex function lie above it. Midpoint rectangles have the same area as trapezoids under a tangent line, which lies below the graph, so they underestimate.`, R`By symmetry about the centre the cubic term integrates to $0$ in both the rule and the integral.`, R`With $n$ nodes, $\prod(x-x_i)^2$ has degree $2n$ and positive integral, but the rule gives $0$.`, R`The combination has weights $\frac h3(1,4,2,4,\dots,1)$ with $h=\frac{b-a}{2n}$.`, R`The factor $4$ needs smoothness. For $\sqrt x$ on $[0,1]$ the factor is about $2^{1.5}$.`],
        },
        {
          lv: 2, q: R`"The trapezoid rule for $\int_0^1\sqrt x\,dx$ has error at most $Ch^2$." Which step fails?`, keep: true, ans: 1, hint: R`Compute $f''$.`,
          mc: [R`If $|f''|\le M$ on $[0,1]$, the error is at most $\frac{h^2}{12}M$`, R`$f(x)=\sqrt x$ has a bounded second derivative on $[0,1]$`, R`If $|f''|\le M$, put $C=\frac M{12}$ and the claim follows`],
          why: [R`$f''(x)=-\frac14x^{-3/2}$ is unbounded near $0$.`, R`On the first interval alone the error is $\int_0^h\sqrt x\,dx-\frac h2\sqrt h=\frac16h^{3/2}$, which is not $O(h^2)$.`, R`Substituting $x=t^2$ gives $\int_0^12t^2\,dt$ with a smooth integrand, and the order $2$ returns.`],
        },
        {
          lv: 3, q: R`$f$ is twice continuously differentiable on $[-k,k]$ with $|f''|\le M$. Order the proof that the one-interval midpoint rule satisfies $\left|\int_{-k}^kf-2kf(0)\right|\le\frac{Mk^3}3$.`, hint: R`Taylor at the midpoint.`,
          order: [R`Taylor's theorem at $0$: $f(x)=f(0)+f'(0)x+R(x)$ with $|R(x)|\le\frac M2x^2$`, R`Integrate this over $[-k,k]$: $\int_{-k}^kf=2kf(0)+f'(0)\int_{-k}^kx\,dx+\int_{-k}^kR$`, R`The middle integral is $0$ by symmetry, so the error is $\int_{-k}^kR$`, R`$\left|\int_{-k}^kR\right|\le\int_{-k}^k\frac M2x^2\,dx=\frac{Mk^3}3$`],
          why: [R`Symmetry removes the linear term, which is why a rule using one value is exact for linear functions.`, R`With $h=2k$ the bound is $\frac{Mh^3}{24}$ per interval. Adding $\frac{b-a}h$ intervals gives $\frac{(b-a)h^2}{24}M$.`],
        },
        {
          lv: 2, q: R`Prove that no rule $\sum_{i=1}^nw_if(x_i)$ for $\int_a^bf(x)\,dx$, $a<b$, is exact for all polynomials of degree $2n$. Prove also that if a rule with distinct nodes is exact up to degree $2n-1$, all its weights are positive.`, hint: R`Use $\prod(x-x_i)^2$, then leave out one factor.`,
          proof: {
            model: [R`Let $g(x)=\prod_{i=1}^n(x-x_i)^2$, of degree $2n$. Then $g\ge0$ and $g$ has only finitely many zeros, so $\int_a^bg>0$.`, R`But $g(x_i)=0$ for all $i$, so the rule gives $0$. It isn't exact for $g$.`, R`Now let the rule be exact up to degree $2n-1$. Fix $k$ and let $g_k(x)=\prod_{i\ne k}(x-x_i)^2$, of degree $2n-2\le2n-1$.`, R`The rule gives $w_kg_k(x_k)$ because all the other nodes are zeros of $g_k$. By exactness $w_kg_k(x_k)=\int_a^bg_k>0$.`, R`The nodes are distinct, so $g_k(x_k)>0$. Hence $w_k>0$.`],
            rubric: [R`Uses the squared node polynomial and shows its integral is positive`, R`Shows that the rule returns $0$`, R`Uses degree $2n-2$ polynomials to isolate one weight`, R`Concludes positivity from $g_k(x_k)>0$`],
          },
        },
        {
          lv: 3, q: R`Let $x_1,\dots,x_n$ be the distinct zeros in $(-1,1)$ of a polynomial $q_n$ of degree $n$ with $\int_{-1}^1q_n(x)s(x)\,dx=0$ for all polynomials $s$ of degree $<n$. Let the weights make the rule exact for degree $\le n-1$. Prove it is exact for degree $\le2n-1$.`, hint: R`Divide the given polynomial by $q_n$.`,
          proof: {
            model: [R`Such weights exist: $w_i=\int_{-1}^1L_i(x)\,dx$, with $L_i$ the Lagrange basis, integrates every polynomial of degree $\le n-1$ exactly.`, R`Let $\deg g\le2n-1$. Divide: $g=q_ns+t$ with $\deg s\le n-1$ and $\deg t\le n-1$.`, R`$\int_{-1}^1g=\int_{-1}^1q_ns+\int_{-1}^1t=\int_{-1}^1t$, by the orthogonality of $q_n$ to lower degrees.`, R`At the nodes $g(x_i)=q_n(x_i)s(x_i)+t(x_i)=t(x_i)$. So $\sum w_ig(x_i)=\sum w_it(x_i)$.`, R`The rule is exact for $t$ as $\deg t\le n-1$, so $\sum w_ig(x_i)=\int_{-1}^1t=\int_{-1}^1g$.`],
            rubric: [R`Divides $g$ by $q_n$ with correct degrees`, R`Uses orthogonality for the integral`, R`Uses $q_n(x_i)=0$ for the sum`, R`Applies exactness for degree $\le n-1$ to the remainder`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    linsys: {
      guide: {
        ideas: [
          R`**LU:** Gaussian elimination writes $A=LU$ with $L$ unit lower triangular (the multipliers) and $U$ upper triangular. Then solve $Ly=b$ downwards and $Ux=y$ upwards.`,
          R`**Pivoting:** swap rows to bring the largest entry in the column to the pivot position: $PA=LU$. This keeps multipliers $\le1$ in size and avoids small pivots.`,
          R`**Cost:** LU takes about $\frac23n^3$ operations, each pair of triangular solves about $2n^2$. Symmetric positive definite $A$: Cholesky $A=LL^T$ at half the cost, with no pivoting needed.`,
          R`**Condition number** $\kappa(A)=\|A\|\,\|A^{-1}\|\ge1$. If $A\hat x=b+\delta b$, then $\dfrac{\|\hat x-x\|}{\|x\|}\le\kappa(A)\dfrac{\|\delta b\|}{\|b\|}$.`,
          R`**Iterative:** with $A=D+L+U$, Jacobi uses $D$ and Gauss-Seidel uses $D+L$. Errors satisfy $e_{k+1}=Ge_k$, which tends to $0$ for every start iff the spectral radius $\rho(G)<1$.`,
        ],
        approach: [
          R`$\|A\|_\infty$ is the largest row sum of absolute values, $\|A\|_1$ the largest column sum.`,
          R`Several right sides? Factor once and reuse $L$ and $U$. Don't form $A^{-1}$.`,
          R`Rule of thumb: with $\kappa\approx10^k$ you lose about $k$ digits.`,
          R`For Jacobi and Gauss-Seidel, strict diagonal dominance by rows guarantees convergence.`,
        ],
        ex: {
          q: R`Factor $A=\begin{pmatrix}2&1\\6&8\end{pmatrix}$ and solve $Ax=\begin{pmatrix}3\\19\end{pmatrix}$.`,
          s: [R`Multiplier $3$: $L=\begin{pmatrix}1&0\\3&1\end{pmatrix}$, $U=\begin{pmatrix}2&1\\0&5\end{pmatrix}$.`, R`$Ly=b$: $y=(3,10)$. $Ux=y$: $x_2=2$, $x_1=\frac12$.`],
          a: R`$x=\left(\tfrac12,\,2\right)$`,
        },
        traps: [
          R`A small residual $b-A\hat x$ doesn't imply a small error if $\kappa(A)$ is large.`,
          R`A small determinant doesn't mean ill-conditioned: $0.1I$ has tiny determinant for large $n$ but $\kappa=1$.`,
          R`Without pivoting, LU can fail for invertible $A$, for example $\begin{pmatrix}0&1\\1&0\end{pmatrix}$.`,
        ],
        fig: fig.plot({ x: [-1, 5], y: [-0.5, 3.5], fns: [{ f: (x) => 3 - 0.5 * x, c: 1 }, { f: (x) => 2.8 - 0.42 * x, c: 2 }, { f: (x) => 2.86 - 0.42 * x, c: 2, dash: true }], pts: [[2.5, 1.75, "", { c: 1 }], [1.75, 2.125, "", { c: 3 }]], nonum: true, h: 210, alt: "Two nearly parallel lines" }),
        figcap: R`An ill-conditioned $2\times2$ system: the lines are almost parallel. Shifting one line slightly (dashed) moves the intersection a long way.`,
      },
      qs: [
        (r) => {
          const L = [[1, 0, 0], [r.nz(-3, 3), 1, 0], [r.int(-3, 3), r.nz(-2, 3), 1]], U = [[r.nz(-3, 3), r.int(-4, 4), r.int(-4, 4)], [0, r.nz(-3, 3), r.int(-4, 4)], [0, 0, r.nz(-4, 4)]], A = f.mmul(L, U), t = r.bool();
          /* run elimination */
          const W = A.map((x) => x.slice()), M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let k = 0; k < 2; k++) for (let i = k + 1; i < 3; i++) { const m = W[i][k] / W[k][k]; M[i][k] = m; for (let j = 0; j < 3; j++) W[i][j] -= m * W[k][j]; }
          return {
            q: R`Compute $A=LU$ (no row swaps, $L$ with ones on the diagonal) for $A=${mat(A)}$. Enter $${t ? "U" : "L"}$.`, mat: t ? U : L, v: (t ? W : M).flat().every((x, i) => near(x, (t ? U : L).flat()[i], 1e-9)), hint: R`The multipliers used to clear each column are the entries of $L$.`,
            why: [R`First column: multipliers $\ell_{21}=\frac{${A[1][0]}}{${A[0][0]}}=${L[1][0]}$ and $\ell_{31}=\frac{${A[2][0]}}{${A[0][0]}}=${L[2][0]}$. Subtract these multiples of row $1$.`, R`The second row becomes $(0,${U[1][1]},${U[1][2]})$ and the third $(0,${L[2][1] * U[1][1]},${L[2][1] * U[1][2] + U[2][2]})$, so $\ell_{32}=${L[2][1]}$.`, R`$L=${mat(L)}$ and $U=${mat(U)}$.`],
          };
        },
        (r) => {
          const l = [r.nz(-3, 3), r.int(-3, 3), r.nz(-3, 3)], L = [[1, 0, 0], [l[0], 1, 0], [l[1], l[2], 1]], U = [[r.nz(-3, 3), r.int(-3, 3), r.int(-3, 3)], [0, r.nz(-3, 3), r.int(-3, 3)], [0, 0, r.nz(-3, 3)]], x = [r.int(-4, 4), r.int(-4, 4), r.nz(-4, 4)], y = mv(U, x), b = mv(L, y);
          return {
            q: R`$A=LU$ with $L=${mat(L)}$ and $U=${mat(U)}$. Solve $Ax=${vec(b)}$ with two triangular solves.`, a: x, labels: ["x_1", "x_2", "x_3"], v: mv(f.mmul(L, U), x).every((z, i) => z === b[i]), hint: R`First $Ly=b$ from the top, then $Ux=y$ from the bottom.`,
            why: [R`$Ly=b$: $y_1=${b[0]}$, $y_2=${b[1]}-${f.par(l[0])}\cdot${f.par(y[0])}=${y[1]}$, $y_3=${b[2]}-${f.par(l[1])}\cdot${f.par(y[0])}-${f.par(l[2])}\cdot${f.par(y[1])}=${y[2]}$.`, R`$Ux=y$: $x_3=\frac{${y[2]}}{${U[2][2]}}=${x[2]}$.`, R`Then $x_2=${x[1]}$ from the second row and $x_1=${x[0]}$ from the first.`],
          };
        },
        (r) => {
          let a, b, c, d, dt; do { [a, b, c, d] = [r.nz(-6, 9), r.nz(-6, 9), r.nz(-6, 9), r.nz(-6, 9)]; dt = a * d - b * c; } while (!dt || Math.abs(dt) > 12); const A = [[a, b], [c, d]], B = [[d, -b], [-c, a]], nA = inf(A), nB = inf(B), k = q(nA * nB, Math.abs(dt));
          return {
            lv: 2, q: R`Find $\kappa_\infty(A)=\|A\|_\infty\|A^{-1}\|_\infty$ for $A=${mat(A)}$.`, a: qA(k), v: (() => { let m = 0, w = 0; [[1, 1], [1, -1]].forEach((x) => { m = Math.max(m, ...mv(A, x).map(Math.abs)); w = Math.max(w, ...mv(B, x).map((z) => Math.abs(z / dt))); }); return m * w; })(), hint: R`$\|\cdot\|_\infty$ is the largest row sum of absolute values.`,
            why: [R`$\|A\|_\infty=\max(${Math.abs(a)}+${Math.abs(b)},\ ${Math.abs(c)}+${Math.abs(d)})=${nA}$.`, R`$\det A=${dt}$ and $A^{-1}=${f.frac(1, dt)}${mat(B)}$, so $\|A^{-1}\|_\infty=\frac{${nB}}{${Math.abs(dt)}}$.`, R`$\kappa_\infty=${nA}\cdot${f.frac(nB, Math.abs(dt))}=${qT(k)}$.`],
          };
        },
        (r) => {
          const k = r.int(6, 12), d = r.int(3, k - 2), b1 = r.int(1, 4), b2 = b1 + r.nz(-3, 5), F = (x) => fl(x, d), e = 10 ** -k, m = F(1 / e), u = F(1 - F(m * 1)), c = F(b2 - F(m * b1)), y = F(c / u), x = F(F(b1 - y) / e), y2 = F(F(b1 - F(e * b2)) / F(1 - e)), x2 = F(b2 - y2);
          return {
            lv: 2, q: R`Solve $10^{-${k}}x+y=${b1}$, $x+y=${b2}$ in arithmetic with $${d}$ significant decimal digits, (1) by elimination **without** pivoting and (2) **with** row swap. Which $x$ do you get each time?`, a: [0, b2 - b1], labels: ["(1)\\ x", "(2)\\ x"], v: [Math.abs(x), x2], hint: R`In (1) the multiplier is $10^{${k}}$. What is $1-10^{${k}}$ with $${d}$ digits?`,
            why: [R`(1) Subtract $10^{${k}}$ times row $1$: $(1-10^{${k}})y=${b2}-${b1 === 1 ? "" : b1 + "\\cdot"}10^{${k}}$. With $${d}$ digits both sides lose the small number, so $y=${b1}$.`, R`Then $10^{-${k}}x=${b1}-${b1}=0$, so $x=0$, which is completely wrong.`, R`(2) Pivot $1$, multiplier $10^{-${k}}$: $y=${b1}$ after rounding and $x=${b2}-${b1}=${b2 - b1}$, correct to $${d}$ digits. The system is well-conditioned. Only the small pivot was harmful.`],
          };
        },
        (r) => {
          const a = r.int(3, 9), d = r.int(3, 9), b = r.nz(-2, 2), c = r.nz(-2, 2), b1 = r.int(-9, 9), b2 = r.int(-9, 9), x0 = [r.int(-2, 2), r.int(-2, 2)], gs = r.bool(), x1 = q(b1 - b * x0[1], a), y1 = gs ? qd(qa(q(b2), qn(qm(q(c), x1))), q(d)) : q(b2 - c * x0[0], d);
          return {
            q: R`Do one **${gs ? "Gauss-Seidel" : "Jacobi"}** step for $${f.lc([a, b], ["x", "y"])}=${b1}$, $${f.lc([c, d], ["x", "y"])}=${b2}$, starting from $(x,y)=(${x0})$.`, a: [qA(x1), qA(y1)], labels: ["x", "y"], v: near(a * qv(x1) + b * x0[1], b1) && near(c * (gs ? qv(x1) : x0[0]) + d * qv(y1), b2),
            hint: gs ? R`Use the new $x$ at once when you compute $y$.` : R`Use only the old values on the right side.`,
            why: [R`First equation for $x$: $x=\frac{${b1}-${f.par(b)}\cdot${f.par(x0[1])}}{${a}}=${qT(x1)}$.`, gs ? R`Second equation for $y$ with the **new** $x$: $y=\frac1{${d}}\left(${b2}-${f.par(c)}\cdot${f.par(qT(x1)).includes("(") ? qT(x1) : `\\left(${qT(x1)}\\right)`}\right)=${qT(y1)}$.` : R`Second equation for $y$ with the **old** $x$: $y=\frac{${b2}-${f.par(c)}\cdot${f.par(x0[0])}}{${d}}=${qT(y1)}$.`],
          };
        },
        (r) => {
          const s = r.int(1, 5), t = r.pick(range(8, 2).filter((x) => x !== s && f.gcd(x, s) === 1)), u = r.int(1, 2), sg = r.pick([1, -1]), fa = r.pick(divisors(t * t)), a = fa, d = (t * t) / fa, fb = r.pick(divisors(s * s)), b = fb * u, c = (sg * s * s) / fb, dd = d * u;
          const G = [[0, -b / a], [-c / dd, 0]], it = (x) => [G[0][1] * x[1], G[1][0] * x[0]]; let x = [1, 0.7]; const n0 = Math.hypot(...x); for (let i = 0; i < 40; i++) x = it(x); const est = (Math.hypot(...x) / n0) ** (1 / 40);
          return {
            lv: 3, q: R`For $A=${mat([[a, b], [c, dd]])}$ find the spectral radius of the Jacobi iteration matrix and of the Gauss-Seidel iteration matrix.`, a: [f.fr(s, t), f.fr(s * s, t * t)], labels: ["\\rho_J", "\\rho_{GS}"], v: near(est, s / t, 1e-9) && (() => { let y = [1, 1]; const st = (z) => { const p = (-b * z[1]) / a; return [p, (-c * p) / dd]; }; y = st(y); const w = st(y); return near(Math.abs(w[1] / y[1]), (s * s) / (t * t)); })(),
            hint: R`$G_J=-D^{-1}(L+U)$ has zero diagonal. Find its eigenvalues.`,
            why: [R`$G_J=\begin{pmatrix}0&${f.frac(-b, a)}\\${f.frac(-c, dd)}&0\end{pmatrix}$ has $\lambda^2=\frac{${b}\cdot${f.par(c)}}{${a}\cdot${dd}}=${f.frac(b * c, a * dd)}$, so $\rho_J=${f.frac(s, t)}$.`, R`One Gauss-Seidel step multiplies the error in $y$ by $${f.frac(b * c, a * dd)}$, so $\rho_{GS}=${f.frac(s * s, t * t)}=\rho_J^2$.`, s < t ? R`Both are below $1$, so both converge, and Gauss-Seidel needs about half as many steps.` : R`Both are above $1$, so both diverge for most starting vectors.`],
          };
        },
        (r) => {
          const L = [[r.int(1, 4), 0, 0], [r.int(-3, 3), r.int(1, 4), 0], [r.int(-3, 3), r.nz(-3, 3), r.int(1, 4)]], A = f.mmul(L, L[0].map((_, j) => L.map((row) => row[j])));
          const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let j = 0; j < 3; j++) for (let i = j; i < 3; i++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= C[i][k] * C[j][k]; C[i][j] = i === j ? Math.sqrt(s) : s / C[j][j]; }
          return {
            lv: 2, q: R`Find the Cholesky factor $L$ (lower triangular, positive diagonal) with $A=LL^T$ for $A=${mat(A)}$.`, mat: L, v: C.flat().every((x, i) => near(x, L.flat()[i])), hint: R`Compare entries of $LL^T$ and $A$ column by column, starting with $\ell_{11}^2=a_{11}$.`,
            why: [R`First column: $\ell_{11}=\sqrt{${A[0][0]}}=${L[0][0]}$, $\ell_{21}=\frac{${A[1][0]}}{${L[0][0]}}=${L[1][0]}$, $\ell_{31}=\frac{${A[2][0]}}{${L[0][0]}}=${L[2][0]}$.`, R`Second: $\ell_{22}=\sqrt{${A[1][1]}-${L[1][0] ** 2}}=${L[1][1]}$ and $\ell_{32}=\frac{${A[2][1]}-${f.par(L[2][0] * L[1][0])}}{${L[1][1]}}=${L[2][1]}$.`, R`Third: $\ell_{33}=\sqrt{${A[2][2]}-${L[2][0] ** 2}-${L[2][1] ** 2}}=${L[2][2]}$. All square roots are of positive numbers, so $A$ is positive definite.`],
          };
        },
        (r) => {
          const m = r.int(2, 6), T = r.int(1, 9), k = r.int(1, 5), n = r.pick([300, 600, 900, 1200, 1500]), s = n / 3;
          return {
            q: R`Solving one dense $${n}\times${n}$ system takes LU about $${T}$ seconds (assume cost $\frac23n^3$). About how long does the LU factorization take for size $${m * n}$? And how many right sides can you then solve, at $2N^2$ operations each with $N=${n}$, for the cost of **one** factorization of size $${n}$?`, a: [T * m ** 3, s], labels: ["\\text{seconds}", "\\text{right sides}"], v: [(T * (2 / 3) * (m * n) ** 3) / ((2 / 3) * n ** 3), ((2 / 3) * n ** 3) / (2 * n * n)].map((x) => Math.round(x * 1e6) / 1e6),
            hint: R`Cubic against quadratic.`,
            why: [R`The cost grows like $n^3$, so a factor $${m}$ in size costs $${m}^3=${m ** 3}$ times as much: $${T * m ** 3}$ seconds.`, R`$\frac{\frac23n^3}{2n^2}=\frac n3=${s}$ right sides. So factor once and reuse $L$ and $U$.`],
          };
        },
        {
          lv: 2, q: R`$A$ is an invertible real $n\times n$ matrix. Select every true statement.`, hint: R`Scale $A$, or take $A$ orthogonal.`,
          multi: [[R`$\kappa(cA)=\kappa(A)$ for every $c\ne0$`, true], [R`If $|\det A|$ is very small, $A$ is ill-conditioned`, false], [R`If $A$ is orthogonal, $\kappa_2(A)=1$`, true], [R`$A=LU$ without row swaps always exists`, false], [R`$PA=LU$ exists for some permutation matrix $P$`, true], [R`If $\|b-A\hat x\|$ is small then $\|x-\hat x\|$ is small of the same size`, false]],
          why: [R`$\|cA\|\,\|(cA)^{-1}\|=|c|\,|c|^{-1}\|A\|\,\|A^{-1}\|$.`, R`$0.1I$ has determinant $10^{-n}$ and condition number $1$.`, R`Orthogonal matrices preserve lengths, so $\|A\|_2=\|A^{-1}\|_2=1$.`, R`$\begin{pmatrix}0&1\\1&0\end{pmatrix}$ has no LU. With swaps a nonzero pivot can always be found, as $A$ is invertible.`, R`$x-\hat x=A^{-1}r$ can be $\|A^{-1}\|$ times larger than the residual $r$.`],
        },
        {
          lv: 2, q: R`"The computed $\hat x$ has a tiny relative residual $\frac{\|r\|}{\|b\|}=10^{-10}$ with $r=b-A\hat x$, so $\hat x$ has about $10$ correct digits." Which step fails?`, keep: true, ans: 2, hint: R`How large can $\|A^{-1}r\|\,/\,\|x\|$ be?`,
          mc: [R`$A(x-\hat x)=b-A\hat x=r$`, R`So $\|x-\hat x\|\le\|A^{-1}\|\,\|r\|$`, R`So $\frac{\|x-\hat x\|}{\|x\|}\approx\frac{\|r\|}{\|b\|}=10^{-10}$`, R`A relative error of $10^{-10}$ means about $10$ correct digits`],
          why: [R`From $\|b\|\le\|A\|\,\|x\|$ the right conclusion is $\frac{\|x-\hat x\|}{\|x\|}\le\kappa(A)\frac{\|r\|}{\|b\|}$.`, R`If $\kappa(A)=10^8$, only about $2$ digits are guaranteed.`],
        },
        {
          lv: 3, q: R`$A$ is strictly diagonally dominant: $\sum_{j\ne i}|a_{ij}|<|a_{ii}|$ for all $i$. Order the proof that Jacobi converges to the solution $x$ of $Ax=b$ from every start. Use $\|\cdot\|_\infty$.`, hint: R`Subtract the fixed point equation from the iteration.`,
          order: [R`The iteration is $x_i^{(k+1)}=\frac1{a_{ii}}\big(b_i-\sum_{j\ne i}a_{ij}x_j^{(k)}\big)$, and the solution $x$ satisfies the same equation with $x$ on both sides`, R`Subtract the two: $e_i^{(k+1)}=-\sum_{j\ne i}\frac{a_{ij}}{a_{ii}}e_j^{(k)}$`, R`Hence $|e_i^{(k+1)}|\le\mu\|e^{(k)}\|_\infty$ for each $i$, where $\mu=\max_i\sum_{j\ne i}\frac{|a_{ij}|}{|a_{ii}|}$`, R`This $\mu$ is less than $1$ by diagonal dominance`, R`So $\|e^{(k)}\|_\infty\le\mu^k\|e^{(0)}\|_\infty\to0$`],
          why: [R`The error obeys the iteration without $b$.`, R`$\mu<1$ is the only place where the hypothesis enters. (A solution exists because strictly dominant matrices are invertible.)`],
        },
        {
          lv: 2, q: R`Let $A$ be invertible, $Ax=b\ne0$ and $A\hat x=b+\delta b$. Prove $\dfrac{\|\hat x-x\|}{\|x\|}\le\|A\|\,\|A^{-1}\|\dfrac{\|\delta b\|}{\|b\|}$, and show that $\|A\|\,\|A^{-1}\|\ge1$ (operator norm).`, hint: R`Bound $\|\hat x-x\|$ from above and $\|x\|$ from below.`,
          proof: {
            model: [R`Subtract: $A(\hat x-x)=\delta b$, so $\hat x-x=A^{-1}\delta b$ and $\|\hat x-x\|\le\|A^{-1}\|\,\|\delta b\|$.`, R`From $b=Ax$: $\|b\|\le\|A\|\,\|x\|$. As $b\ne0$, $x\ne0$ and $\frac1{\|x\|}\le\frac{\|A\|}{\|b\|}$.`, R`Multiply the two inequalities, all quantities being nonnegative: $\frac{\|\hat x-x\|}{\|x\|}\le\|A\|\,\|A^{-1}\|\frac{\|\delta b\|}{\|b\|}$.`, R`$1=\|I\|=\|AA^{-1}\|\le\|A\|\,\|A^{-1}\|$.`],
            rubric: [R`Derives $\hat x-x=A^{-1}\delta b$ and bounds it`, R`Gets the lower bound for $\|x\|$ from $b=Ax$`, R`Combines them correctly`, R`Uses submultiplicativity for $\kappa\ge1$`],
          },
        },
        {
          lv: 3, q: R`Let $A$ be $n\times n$ and suppose all leading principal submatrices $A_k$ (top left $k\times k$), $1\le k\le n$, are invertible. Prove $A=LU$ with $L$ unit lower triangular and $U$ upper triangular, and that $L,U$ are unique.`, hint: R`Induction on $n$, with blocks. For uniqueness look at $L_1^{-1}L_2=U_1U_2^{-1}$.`,
          proof: {
            model: [R`Existence by induction. $n=1$: $A=1\cdot A$. For $n>1$ write $A=\begin{pmatrix}A_{n-1}&c\\d^T&\alpha\end{pmatrix}$. By induction $A_{n-1}=L'U'$.`, R`$A_{n-1}$ is invertible, so $L',U'$ are. Put $u=L'^{-1}c$, $\ell^T=d^TU'^{-1}$ and $\beta=\alpha-\ell^Tu$.`, R`Then $\begin{pmatrix}L'&0\\\ell^T&1\end{pmatrix}\begin{pmatrix}U'&u\\0&\beta\end{pmatrix}=\begin{pmatrix}L'U'&L'u\\\ell^TU'&\ell^Tu+\beta\end{pmatrix}=A$.`, R`Uniqueness: let $L_1U_1=L_2U_2=A$. $A=A_n$ is invertible, so all factors are, and $L_2^{-1}L_1=U_2U_1^{-1}$.`, R`The left side is unit lower triangular and the right side is upper triangular, so both equal $I$. Hence $L_1=L_2$ and $U_1=U_2$.`],
            rubric: [R`Sets up an induction with a block decomposition`, R`Uses invertibility of $A_{n-1}$ to solve for the new row and column`, R`Verifies the product`, R`Proves uniqueness through a matrix that is both unit lower and upper triangular`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    leastsq: {
      guide: {
        ideas: [
          R`For an $m\times n$ matrix with $m>n$, $Ax=b$ usually has no solution. The **least squares** solution minimises $\|b-Ax\|_2$.`,
          R`$\hat x$ is a minimiser iff the residual is orthogonal to the columns: $A^T(b-A\hat x)=0$. These are the **normal equations** $A^TA\hat x=A^Tb$. The solution is unique iff the columns of $A$ are independent.`,
          R`$A\hat x$ is the orthogonal projection of $b$ onto the column space.`,
          R`**QR:** $A=QR$ with orthonormal columns in $Q$ ($m\times n$) and $R$ upper triangular. Then $\hat x$ solves $R\hat x=Q^Tb$.`,
          R`Forming $A^TA$ **squares** the condition number: $\kappa_2(A^TA)=\kappa_2(A)^2$. Householder reflections $H=I-2\frac{vv^T}{v^Tv}$ compute QR stably.`,
        ],
        approach: [
          R`To fit $y=c_1g_1(x)+\dots+c_ng_n(x)$, put $g_j(x_i)$ in row $i$, column $j$ of $A$. "Linear" refers to the coefficients.`,
          R`For a line $y=mx+c$: $m=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}$ and $c=\bar y-m\bar x$.`,
          R`Check the answer: the residual must be orthogonal to every column of $A$.`,
          R`On a computer use QR. Use the normal equations only if $A$ is well-conditioned.`,
        ],
        ex: {
          q: R`Fit $y=mx+c$ to $(0,1)$, $(1,1)$, $(2,4)$.`,
          s: [R`$\bar x=1$, $\bar y=2$. $\sum(x-\bar x)(y-\bar y)=(-1)(-1)+0+(1)(2)=3$ and $\sum(x-\bar x)^2=2$.`, R`$m=\frac32$, $c=2-\frac32=\frac12$.`, R`Residuals $\frac12,-1,\frac12$ are orthogonal to $(1,1,1)$ and $(0,1,2)$.`],
          a: R`$y=\frac32x+\frac12$`,
        },
        traps: [
          R`For $m\times n$ $Q$ with $m>n$, $Q^TQ=I_n$ but $QQ^T\ne I_m$: it is the projection onto the column space.`,
          R`Least squares minimises **vertical** distances, so swapping $x$ and $y$ gives a different line.`,
          R`Fitting $\ln y$ instead of $y$ minimises something different.`,
        ],
        fig: fig.draw(300, 170, [P.poly([[20, 130], [200, 130], [270, 80], [90, 80]], { c: 1, fill: true }), P.line(90, 112, 190, 34, { c: 2, arrow: true }), P.line(90, 112, 190, 103, { c: 1, arrow: true }), P.line(190, 34, 190, 103, { c: 3, dash: true }), P.text(128, 62, "b", { c: 2, size: 16 }), P.text(150, 120, "Ax̂", { c: 1, size: 15 }), P.text(222, 66, "b − Ax̂", { c: 3 }), P.text(246, 135, "col(A)", { c: 1, size: 12 })], "Projection of b onto the column space"),
        figcap: R`$A\hat x$ is the point of the column space closest to $b$. The residual is perpendicular to the column space.`,
      },
      qs: [
        (r) => {
          const n = r.int(3, 4), x = n === 3 ? r.pick([[0, 1, 2], [-1, 0, 1], [0, 1, 3], [1, 2, 3]]) : r.pick([[0, 1, 2, 3], [-1, 0, 1, 2], [-2, -1, 1, 2]]); let y, m, c; do { y = x.map(() => r.int(-3, 7)); const sx = dot(x, x.map(() => 1)), sy = y.reduce((a, b) => a + b), sxx = dot(x, x), sxy = dot(x, y), d = n * sxx - sx * sx; m = q(n * sxy - sx * sy, d); c = q(sy * sxx - sx * sxy, d); } while (m[0] === 0 || m[1] > 14 || x.every((t, i) => near(qv(m) * t + qv(c), y[i])));
          const e = x.map((t, i) => y[i] - qv(m) * t - qv(c)), xb = q(x.reduce((a, b) => a + b), n), yb = q(y.reduce((a, b) => a + b), n), lo = Math.min(...y, 0) - 1.5, hi = Math.max(...y) + 1.5;
          return {
            q: R`Find the least squares line $y=mx+c$ for the points ${x.map((t, i) => `$(${t},${y[i]})$`).join(", ")}.`, a: [qA(m), qA(c)], labels: ["m", "c"], v: near(e.reduce((a, b) => a + b), 0) && near(dot(e, x), 0), whyfig: fig.plot({ x: [Math.min(...x) - 1, Math.max(...x) + 1], y: [lo, hi], fns: [{ f: (t) => qv(m) * t + qv(c), c: 1 }], segs: x.map((t, i) => [t, y[i], t, y[i] - e[i], { c: 3, dash: true }]), pts: x.map((t, i) => [t, y[i], "", { c: 2 }]), h: 210, alt: "Data, fitted line and residuals" }),
            hint: R`Find the means first.`,
            why: [R`$\bar x=${qT(xb)}$ and $\bar y=${qT(yb)}$. The line passes through $(\bar x,\bar y)$.`, R`$m=\frac{\sum x_iy_i-n\bar x\bar y}{\sum x_i^2-n\bar x^2}=\frac{${qT(qa(q(dot(x, y)), qn(qm(q(n), qm(xb, yb)))))}}{${qT(qa(q(dot(x, x)), qn(qm(q(n), qm(xb, xb)))))}}=${qT(m)}$.`, R`$c=\bar y-m\bar x=${qT(c)}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 3), x = [1, 2, 3], G = [[R`c\,x`, (u) => u, "c x"], [R`c\,x^2`, (u) => u * u, "c x^2"], [R`\dfrac cx`, (u) => 6 / u, "c/x"], [R`c\,(x-2)`, (u) => u - 2, ""]][t], y = x.map(() => r.nz(-9, 9)), g = x.map(G[1]), s = t === 2 ? 6 : 1; if (dot(g, y) === 0) y[2] += 1; const c = q(dot(g, y) * s, dot(g, g)); const cv = qv(c), E = (k) => x.reduce((S, u, i) => S + (y[i] - (k * g[i]) / s) ** 2, 0);
          return {
            q: R`Find the $c$ for which $y=${G[0]}$ fits the points $(1,${y[0]})$, $(2,${y[1]})$, $(3,${y[2]})$ best in the least squares sense.`, a: qA(c), v: near(E(cv + 1e-3), E(cv - 1e-3), 1e-9), hint: R`There is one unknown: $c=\frac{g\cdot y}{g\cdot g}$ with $g$ the vector of basis values.`,
            why: [R`The column is $g=${vec(g.map((v) => f.frac(v, s)))}$. Orthogonality $g\cdot(y-cg)=0$ gives $c=\frac{g\cdot y}{g\cdot g}$.`, R`$g\cdot y=${f.frac(dot(g, y), s)}$ and $g\cdot g=${f.frac(dot(g, g), s * s)}$.`, R`$c=${qT(c)}$.`],
          };
        },
        (r) => {
          let A, x, p, b, n; do { const u = [r.int(-2, 3), r.int(-2, 3), r.int(-2, 3)], v = [r.int(-2, 3), r.int(-2, 3), r.int(-2, 3)]; A = u.map((z, i) => [z, v[i]]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const g = n.reduce((a, c) => (a || c ? f.gcd(a, c) : 0), 0); if (g) n = n.map((z) => z / g); x = [r.int(-3, 3), r.nz(-3, 3)]; p = mv(A, x); const k = r.pick([1, -1]); b = p.map((z, i) => z + k * n[i]); } while (n.every((z) => !z) || Math.max(...n.map(Math.abs)) > 5); const AT = [0, 1].map((j) => A.map((z) => z[j])), N = f.mmul(AT, A), rb = mv(AT, b);
          return {
            lv: 2, q: R`Find the least squares solution $\hat x$ of $Ax=b$ with $A=${mat(A)}$, $b=${vec(b)}$, and the minimal value of $\|b-Ax\|^2$.`, a: [x[0], x[1], dot(n, n)], labels: ["\\hat x_1", "\\hat x_2", "\\|b-A\\hat x\\|^2"], v: (() => { const d = N[0][0] * N[1][1] - N[0][1] ** 2, s = [(rb[0] * N[1][1] - rb[1] * N[0][1]) / d, (N[0][0] * rb[1] - N[0][1] * rb[0]) / d], e = b.map((z, i) => z - dot(A[i], s)); return near(s[0], x[0]) && near(s[1], x[1]) && near(dot(e, e), dot(n, n)); })(),
            hint: R`Set up $A^TA\hat x=A^Tb$.`,
            why: [R`$A^TA=${mat(N)}$ and $A^Tb=${vec(rb)}$.`, R`Solving the $2\times2$ system gives $\hat x=(${x.join(",\\,")})$.`, R`$A\hat x=(${p.join(",")})$, so the residual is $(${b.map((z, i) => z - p[i]).join(",")})$, with square length $${dot(n, n)}$. It is orthogonal to both columns of $A$.`],
          };
        },
        (r) => {
          const B = [[1, 2, 2], [2, 1, -2], [2, -2, 1]], i = r.int(0, 2), j = (i + r.int(1, 2)) % 3, sg = [r.pick([1, -1]), r.pick([1, -1])], q1 = B[i].map((z) => z * sg[0]), q2 = B[j].map((z) => z * sg[1]), a = 3 * r.int(1, 3), c = 3 * r.int(1, 3), b = 3 * r.nz(-2, 2), A = range(3).map((k) => [(q1[k] * a) / 3, (q1[k] * b + q2[k] * c) / 3]), RR = [[a, b], [0, c]];
          const u = A.map((z) => z[0]), v = A.map((z) => z[1]), r11 = Math.hypot(...u), r12 = dot(u, v) / r11, w = v.map((z, k) => z - (r12 * u[k]) / r11);
          return {
            lv: 2, q: R`Compute $A=QR$ with Gram-Schmidt for $A=${mat(A)}$. Enter $R$ (upper triangular, positive diagonal).`, mat: RR, v: near(r11, a) && near(r12, b) && near(Math.hypot(...w), c), hint: R`$r_{11}$ is the length of the first column.`,
            why: [R`$r_{11}=\|a_1\|=\sqrt{${dot(u, u)}}=${a}$, so $q_1=\frac13(${q1.join(",")})$.`, R`$r_{12}=q_1\cdot a_2=${b}$. Subtract: $a_2${f.sg(-b)}q_1=(${w.map((z) => Math.round(z)).join(",")})$.`, R`$r_{22}$ is the length of that vector, $${c}$, and $q_2=\frac13(${q2.join(",")})$. So $R=${mat(RR)}$.`],
          };
        },
        (r) => {
          const B = [[1, 2, 2], [2, 1, -2], [2, -2, 1]], i = r.int(0, 2), j = (i + r.int(1, 2)) % 3, k = 3 - i - j, R2 = [[r.int(1, 4), r.nz(-3, 3)], [0, r.int(1, 4)]], x = [r.int(-3, 3), r.nz(-3, 3)], y = mv(R2, x), t = r.nz(-3, 3), s = r.pick([3]), b = range(3).map((m) => y[0] * B[i][m] + y[1] * B[j][m] + t * B[k][m]), Y = y.map((z) => 3 * z), X = x.map((z) => 3 * z);
          const Q = range(3).map((m) => [B[i][m] / 3, B[j][m] / 3]), A = f.mmul(Q, R2), e = b.map((z, m) => z - dot(A[m], X));
          return {
            lv: 2, q: R`$A=QR$ with $Q=\frac13${mat(range(3).map((m) => [B[i][m], B[j][m]]))}$ and $R=${mat(R2)}$. Find the least squares solution of $Ax=b$ for $b=${vec(b)}$, and the residual norm $\|b-A\hat x\|$.`, a: [X[0], X[1], 3 * Math.abs(t)], labels: ["\\hat x_1", "\\hat x_2", "\\text{residual}"], v: near(dot(e, A.map((z) => z[0])), 0) && near(dot(e, A.map((z) => z[1])), 0) && near(Math.hypot(...e), 3 * Math.abs(t)),
            hint: R`Solve $R\hat x=Q^Tb$. Then $\|b\|^2=\|Q^Tb\|^2+\|b-A\hat x\|^2$.`,
            why: [R`$Q^Tb=(${Y.join(",\\,")})$.`, R`Back substitution in $R\hat x=Q^Tb$: $\hat x_2=\frac{${Y[1]}}{${R2[1][1]}}=${X[1]}$, then $\hat x_1=${X[0]}$.`, R`$\|b-A\hat x\|^2=\|b\|^2-\|Q^Tb\|^2=${dot(b, b)}-${dot(Y, Y)}=${dot(b, b) - dot(Y, Y)}$, so the residual norm is $${3 * Math.abs(t)}$.`],
          };
        },
        (r) => {
          const T = r.pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7]]), x = r.shuffle(T).map((z) => z * r.pick([1, -1])), n = Math.hypot(...x), s = x[0] > 0 ? 1 : -1, v = [x[0] + s * n, x[1], x[2]], vv = dot(v, v), vx = dot(v, x), H = x.map((z, i) => z - (2 * v[i] * vx) / vv);
          return {
            lv: 3, q: R`A Householder reflection $H=I-2\frac{vv^T}{v^Tv}$ should map $x=(${x.join(",")})$ to a multiple of $e_1$. Find $v=x\pm\|x\|e_1$ with the sign that avoids cancellation, and the number $\alpha$ with $Hx=\alpha e_1$.`, a: [v[0], v[1], v[2], -s * n], labels: ["v_1", "v_2", "v_3", "\\alpha"], v: near(H[0], -s * n) && near(H[1], 0) && near(H[2], 0) && Math.abs(v[0]) > n,
            hint: R`$\|x\|=${n}$. Add a number with the same sign as $x_1=${x[0]}$.`,
            why: [R`$\|x\|=\sqrt{${x.map((z) => z * z).join("+")}}=${n}$.`, R`$x_1=${x[0]}$ is ${s > 0 ? "positive" : "negative"}, so use $${s > 0 ? "+" : "-"}$: $v=(${v.join(",")})$. The other sign would subtract numbers of similar size.`, R`$H$ reflects $x$ in the plane orthogonal to $v$. $v^Tx=${vx}$ and $v^Tv=${vv}$, so $Hx=x-\frac{2\cdot${vx}}{${vv}}v=(${-s * n},0,0)$.`],
          };
        },
        (r) => {
          const [p, w, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13], [15, 8, 17]]), k = r.int(1, 3), a = p * k * r.pick([1, -1]), b = w * k * r.pick([1, -1]), n = h * k, c = q(a, n), s = q(b, n);
          return {
            q: R`Find the Givens rotation with $\begin{pmatrix}c&s\\-s&c\end{pmatrix}\begin{pmatrix}${a}\\${b}\end{pmatrix}=\begin{pmatrix}\rho\\0\end{pmatrix}$ and $\rho>0$.`, a: [qA(c), qA(s), n], labels: ["c", "s", "\\rho"], v: near(qv(c) ** 2 + qv(s) ** 2, 1) && near(-qv(s) * a + qv(c) * b, 0) && near(qv(c) * a + qv(s) * b, n), hint: R`Rotations keep lengths, so $\rho$ is the length of the vector.`,
            why: [R`$\rho=\sqrt{${f.par(a)}^2+${f.par(b)}^2}=${n}$.`, R`$-s\cdot${f.par(a)}+c\cdot${f.par(b)}=0$ with $c^2+s^2=1$ and $\rho>0$ gives $c=\frac{${a}}{\rho}$, $s=\frac{${b}}{\rho}$.`, R`$c=${qT(c)}$, $s=${qT(s)}$. A sequence of such rotations turns a matrix into upper triangular form one zero at a time.`],
          };
        },
        (r) => {
          const k = r.int(2, 7), d = 16;
          return {
            lv: 2, q: R`$\kappa_2(A)=10^{${k}}$ and the arithmetic has relative precision $10^{-${d}}$. Use "error $\approx$ condition number $\times$ precision" with $\kappa_2(A)$ for the QR method on a problem with small residual, and with the condition number of $A^TA$ for the normal equations. About how many correct digits does each give?`, a: [d - k, d - 2 * k], labels: ["\\text{QR}", "\\text{normal eq.}"], v: [Math.round(-Math.log10(10 ** k * 1e-16)), Math.round(-Math.log10((10 ** k) ** 2 * 1e-16))],
            why: [R`QR: $10^{${k}}\cdot10^{-16}=10^{-${d - k}}$, about $${d - k}$ digits.`, R`$\kappa_2(A^TA)=\kappa_2(A)^2=10^{${2 * k}}$, since the singular values are squared.`, R`Normal equations: $10^{${2 * k}}\cdot10^{-16}=10^{${2 * k - d}}$, about $${d - 2 * k}$ digits.`],
          };
        },
        {
          lv: 2, q: R`$A$ is $m\times n$ with $m>n$ and independent columns, and $A=QR$ with $Q$ of size $m\times n$ with orthonormal columns. Select every true statement.`, hint: R`$Q^TQ$ and $QQ^T$ have different sizes.`,
          multi: [[R`$Q^TQ=I_n$`, true], [R`$QQ^T=I_m$`, false], [R`$QQ^Tb$ is the point of the column space of $A$ closest to $b$`, true], [R`The least squares solution satisfies $A\hat x=b$`, false], [R`$A^TA=R^TR$`, true], [R`If $b$ is orthogonal to all columns of $A$, then $\hat x=0$`, true]],
          why: [R`$Q^TQ=I_n$ says the columns are orthonormal. $QQ^T$ has rank $n<m$, so it can't be $I_m$. It is the orthogonal projection onto the column space.`, R`$A\hat x=b$ only if $b$ is in the column space.`, R`$A^TA=R^TQ^TQR=R^TR$, so $R$ is the transpose of the Cholesky factor of $A^TA$, up to signs.`, R`Then $A^Tb=0$, and $A^TA\hat x=0$ gives $\hat x=0$.`],
        },
        {
          lv: 2, q: R`"$A=QR$ with $Q$ of size $m\times n$, $m>n$, so the residual $b-A\hat x$ of $R\hat x=Q^Tb$ is always $0$." Which step fails?`, keep: true, ans: 2, hint: R`Is $Q$ square?`,
          mc: [R`$R\hat x=Q^Tb$ gives $A\hat x=QR\hat x=QQ^Tb$`, R`$Q$ has orthonormal columns, so $Q^TQ=I$`, R`Hence also $QQ^T=I$, and $A\hat x=b$`, R`If $A\hat x=b$, then the residual is $0$`],
          why: [R`A one-sided inverse is two-sided only for **square** matrices. Here $QQ^T$ is an $m\times m$ matrix of rank $n<m$.`, R`$A\hat x=QQ^Tb$ is the projection of $b$ onto the column space, which is what least squares should give.`],
        },
        {
          lv: 2, q: R`$\hat x$ satisfies $A^T(b-A\hat x)=0$. Order the proof that $\|b-Ax\|\ge\|b-A\hat x\|$ for every $x$.`, hint: R`Pythagoras.`,
          order: [R`Let $x$ be arbitrary and split $b-Ax=(b-A\hat x)+A(\hat x-x)$`, R`The two parts are orthogonal: $(A(\hat x-x))^T(b-A\hat x)=(\hat x-x)^TA^T(b-A\hat x)=0$`, R`By Pythagoras for these orthogonal parts, $\|b-Ax\|^2=\|b-A\hat x\|^2+\|A(\hat x-x)\|^2$`, R`The last term is at least $0$, so $\|b-Ax\|\ge\|b-A\hat x\|$`],
          why: [R`Orthogonality comes directly from the normal equations and is what Pythagoras needs.`, R`Equality holds iff $A(\hat x-x)=0$. So the minimiser is unique iff the columns of $A$ are independent.`],
        },
        {
          lv: 2, q: R`Prove $\ker(A^TA)=\ker A$ for every real matrix $A$. Deduce that $A^TA$ is invertible iff the columns of $A$ are linearly independent, and that $A^TAx=A^Tb$ always has a solution.`, hint: R`Multiply $A^TAx=0$ by $x^T$. For solvability compare ranks.`,
          proof: {
            model: [R`If $Ax=0$ then $A^TAx=0$. Conversely, if $A^TAx=0$ then $0=x^TA^TAx=\|Ax\|^2$, so $Ax=0$.`, R`$A^TA$ is square, so it is invertible iff $\ker(A^TA)=\ker A=\{0\}$, i.e. iff the columns of $A$ are independent.`, R`Rank-nullity with equal kernels (and the same number $n$ of columns) gives $\operatorname{rank}(A^TA)=\operatorname{rank}A=\operatorname{rank}A^T$.`, R`The column space of $A^TA$ is contained in that of $A^T$ and has the same dimension, so they are equal. $A^Tb$ lies in it, so the system has a solution.`],
            rubric: [R`Shows both inclusions, using $\|Ax\|^2$`, R`Relates invertibility to a trivial kernel`, R`Compares ranks`, R`Concludes that $A^Tb$ is in the column space of $A^TA$`],
          },
        },
        {
          lv: 3, q: R`Let $A$ be a real $m\times n$ matrix with independent columns. Prove $A=QR$ exists with $Q^TQ=I_n$ and $R$ upper triangular with positive diagonal, and that $Q,R$ are unique.`, hint: R`Existence: Gram-Schmidt. Uniqueness: $A^TA=R^TR$ for both factorizations.`,
          proof: {
            model: [R`Let $a_1,\dots,a_n$ be the columns. Put $w_k=a_k-\sum_{i<k}(q_i\cdot a_k)q_i$ and $q_k=\frac{w_k}{\|w_k\|}$. $w_k\ne0$, since otherwise $a_k$ would lie in the span of $q_1,\dots,q_{k-1}$, which is the span of $a_1,\dots,a_{k-1}$.`, R`By induction $w_k\perp q_j$ for $j<k$, so the $q_k$ are orthonormal. And $a_k=\sum_{i<k}(q_i\cdot a_k)q_i+\|w_k\|q_k$, which is $A=QR$ with $r_{ik}=q_i\cdot a_k$ for $i<k$, $r_{kk}=\|w_k\|>0$ and zeros below.`, R`Uniqueness: let $A=Q_1R_1=Q_2R_2$. Then $R_1^TR_1=A^TA=R_2^TR_2$, so $S:=R_1R_2^{-1}=R_1^{-T}R_2^T$.`, R`The first form of $S$ is upper triangular and the second is lower triangular, so $S$ is diagonal with positive entries. Also $S=R_1^{-T}R_2^T=(R_2R_1^{-1})^T=(S^{-1})^T=S^{-1}$, so $S^2=I$ and $S=I$.`, R`Hence $R_1=R_2$ and $Q_1=AR_1^{-1}=Q_2$.`],
            rubric: [R`Defines Gram-Schmidt and shows $w_k\ne0$ from independence`, R`Identifies the entries of $R$ with a positive diagonal`, R`Uses $A^TA=R^TR$ for uniqueness`, R`Concludes that the quotient is diagonal, positive and squares to $I$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    odes: {
      guide: {
        ideas: [
          R`For $y'=f(t,y)$, $y(t_0)=y_0$ and step $h$. **Euler:** $y_{n+1}=y_n+hf(t_n,y_n)$. **Backward Euler:** $y_{n+1}=y_n+hf(t_{n+1},y_{n+1})$, an equation for $y_{n+1}$.`,
          R`**Heun:** $k_1=f(t_n,y_n)$, $k_2=f(t_n+h,y_n+hk_1)$, $y_{n+1}=y_n+\frac h2(k_1+k_2)$. **RK4** uses four slopes with weights $\frac16,\frac26,\frac26,\frac16$.`,
          R`The **local error** made in one step is $O(h^{p+1})$ and the **global error** at a fixed time is $O(h^p)$. Order $p$: Euler $1$, Heun and trapezoid $2$, RK4 $4$.`,
          R`**Stability:** on $y'=\lambda y$ a one-step method gives $y_{n+1}=R(z)y_n$ with $z=h\lambda$. It decays iff $|R(z)|<1$. Euler: $R=1+z$. Backward Euler: $R=\frac1{1-z}$.`,
          R`A problem is **stiff** if stability, not accuracy, limits $h$ for explicit methods. Implicit methods such as backward Euler avoid this.`,
        ],
        approach: [
          R`Keep a table with $t_n$, $y_n$ and the slopes.`,
          R`Write higher-order equations as systems: for $y''$, use $v=y'$ as a second unknown.`,
          R`To find the order from data, halve $h$ and see by what factor the error falls.`,
          R`For a linear system $y'=Ay$, every eigenvalue $\lambda$ must satisfy the stability condition for $h\lambda$.`,
        ],
        ex: {
          q: R`Use Euler with $h=\frac12$ to estimate $y(1)$ for $y'=y$, $y(0)=1$.`,
          s: [R`Each step multiplies by $1+h=\frac32$.`, R`$y_1=\frac32$, $y_2=\frac94$.`, R`The exact value is $e\approx2.718$. Euler is too low because the solution is convex.`],
          a: R`$y(1)\approx\frac94$`,
        },
        traps: [
          R`In a system, use **old** values for every component of an Euler step.`,
          R`Halving $h$ halves Euler's global error, although the local error is divided by $4$: there are twice as many steps.`,
          R`An unstable $h$ gives growing oscillations that are not in the true solution.`,
        ],
        fig: fig.plot({ x: [-0.1, 2.3], y: [0, 8.5], fns: [{ f: Math.exp, c: 1, label: "exact", at: 1.93 }], segs: [[0, 1, 0.5, 1.5, { c: 2 }], [0.5, 1.5, 1, 2.25, { c: 2 }], [1, 2.25, 1.5, 3.375, { c: 2 }], [1.5, 3.375, 2, 5.0625, { c: 2 }]], pts: [[0, 1], [0.5, 1.5], [1, 2.25], [1.5, 3.375], [2, 5.0625, "Euler"]].map((p) => [p[0], p[1], p[2] || "", { c: 2, dx: -4, dy: 16 }]), step: [0.5, 2], alt: "Euler polygon below the exponential" }),
        figcap: R`$y'=y$ with $h=0.5$: Euler follows the slope at the start of each step and falls behind.`,
      },
      qs: [
        (r) => {
          const K = [[R`t+y`, (t, y) => qa(t, y)], [R`t-y`, (t, y) => qa(t, qn(y))], [R`ty`, (t, y) => qm(t, y)], [R`2t-y`, (t, y) => qa(qm(q(2), t), qn(y))], [R`1-ty`, (t, y) => qa(q(1), qn(qm(t, y)))], [R`y-t^2`, (t, y) => qa(y, qn(qm(t, t)))], [R`y^2-t`, (t, y) => qa(qm(y, y), qn(t))]], k = r.pick(K), h = r.pick([q(1, 2), q(1, 4), q(1, 5), q(1, 10)]); let t = q(r.int(0, 1)), y = q(r.int(1, 3)); const t0 = t, y0 = y, w = [], n = 2; let ok = true, ty = qv(t), yy = qv(y); for (let i = 0; i < n; i++) { const s = k[1](t, y), yn = qa(y, qm(h, s)); w.push(R`$y_{${i + 1}}=y_{${i}}+h\,f(${qT(t)},\,${qT(y)})=${qT(y)}+${qT(h)}\cdot${s[0] < 0 ? `\\left(${qT(s)}\\right)` : qT(s)}=${qT(yn)}$.`); const F = k[1](t, y); yy += qv(h) * qv(F); ty += qv(h); t = qa(t, h); y = yn; } ok = near(yy, qv(y)) && near(ty, qv(t));
          return { q: R`Take two Euler steps with $h=${qT(h)}$ for $y'=${k[0]}$, $y(${t0[0]})=${y0[0]}$. Give $y_2\approx y(${qT(t)})$ exactly.`, a: qA(y), v: ok, hint: R`$y_{n+1}=y_n+hf(t_n,y_n)$. Don't forget to move $t$.`, why: w };
        },
        (r) => {
          const mid = r.bool(), h = r.pick([q(1, 2), q(1, 5), q(1, 10), q(1)]), a = r.int(1, 3), b = r.nz(-2, 2), y0 = q(r.int(1, 4)), t0 = q(0), F = (t, y) => qa(qm(q(a), t), qm(q(b), y)), k1 = F(t0, y0), hh = mid ? qm(h, q(1, 2)) : h, ym = qa(y0, qm(hh, k1)), k2 = F(hh, ym), y1 = mid ? qa(y0, qm(h, k2)) : qa(y0, qm(qm(h, q(1, 2)), qa(k1, k2)));
          const H = qv(h), z = b * H, v = y0[0] * (1 + z + (z * z) / 2) + (mid ? H * (a * H / 2) : (H / 2) * a * H);
          return {
            q: R`Take one step of size $h=${qT(h)}$ with ${mid ? R`the **midpoint method** ($k_1=f(t_n,y_n)$, $y_{n+1}=y_n+hf(t_n+\frac h2,y_n+\frac h2k_1)$)` : "**Heun's method**"} for $y'=${f.lc([a, b], ["t", "y"])}$, $y(0)=${y0[0]}$.`, a: qA(y1), v, hint: R`First compute the slope at the start.`,
            why: [R`$k_1=f(0,${y0[0]})=${qT(k1)}$.`, mid ? R`Go half a step: $y\approx${qT(ym)}$ at $t=${qT(hh)}$. The slope there is $k_2=${qT(k2)}$.` : R`Euler predicts $${qT(ym)}$ at $t=${qT(h)}$. The slope there is $k_2=${qT(k2)}$.`, mid ? R`$y_1=${y0[0]}+${qT(h)}\cdot${k2[0] < 0 ? `\\left(${qT(k2)}\\right)` : qT(k2)}=${qT(y1)}$.` : R`$y_1=${y0[0]}+\frac h2(k_1+k_2)=${qT(y1)}$.`],
          };
        },
        (r) => {
          const M = [["Euler", "1+z", (z) => 1 + z], ["backward Euler", R`\frac1{1-z}`, (z) => 1 / (1 - z)], ["the trapezoid method $y_{n+1}=y_n+\\frac h2(f_n+f_{n+1})$", R`\frac{1+z/2}{1-z/2}`, (z) => (1 + z / 2) / (1 - z / 2)], ["Heun's method", R`1+z+\frac{z^2}2`, (z) => 1 + z + (z * z) / 2]], i = r.int(0, 3), L = r.int(1, 9), h = r.pick([q(1), q(1, 2), q(1, 4), q(1, 3), q(1, 5)]), z = qm(q(-L), h), o = q(1), g = [() => qa(o, z), () => qd(o, qa(o, qn(z))), () => qd(qa(o, qm(z, q(1, 2))), qa(o, qn(qm(z, q(1, 2))))), () => qa(qa(o, z), qm(qm(z, z), q(1, 2)))][i](), G = qv(g);
          const H = qv(h), sim = [() => 1 + H * -L, () => { let y = 1; for (let k = 0; k < 400; k++) y = y - (y - 1 - H * -L * y) / (1 + H * L); return y; }, () => { let y = 1; for (let k = 0; k < 400; k++) y = y - (y - 1 - (H / 2) * (-L - L * y)) / (1 + (H * L) / 2); return y; }, () => { const k1 = -L, k2 = -L * (1 + H * k1); return 1 + (H / 2) * (k1 + k2); }][i]();
          return {
            lv: 2, q: R`Apply ${M[i][0]} to $y'=-${L === 1 ? "" : L}y$ with $h=${qT(h)}$. By what factor $\frac{y_{n+1}}{y_n}$ does each step multiply?`, a: qA(g), v: sim, hint: R`Put $f=-${L === 1 ? "" : L}y$ into the method and solve for $y_{n+1}$.`,
            why: [R`With $z=h\lambda=${qT(z)}$ the factor is $R(z)=${M[i][1]}$.`, R`$R=${qT(g)}$.`, Math.abs(G) < 1 - 1e-9 ? R`$|R|<1$, so the numerical solution decays, like the true one${G < 0 ? ", but with alternating signs" : ""}.` : Math.abs(G) < 1 + 1e-9 ? R`$|R|=1$, so the numerical solution doesn't decay, although the true one does.` : R`$|R|>1$, so the numerical solution blows up although the true one decays. The step is too big.`],
          };
        },
        (r) => {
          const a = r.int(1, 20), b = r.int(a + 2, 60), s = (a + b) % 2 === 0, A = s ? [[-(a + b) / 2, (b - a) / 2], [(b - a) / 2, -(a + b) / 2]] : [[-a, r.nz(-5, 5)], [0, -b]];
          const grow = (h) => { let x = [1, -0.6]; for (let i = 0; i < 4000; i++) { const d = mv(A, x); x = x.map((z, j) => z + h * d[j]); const n = Math.hypot(...x); if (n > 1e30) return true; if (n < 1e-30) return false; } return Math.hypot(...x) > 1e3; };
          return {
            lv: 2, q: R`Euler's method is applied to $y'=Ay$ with $A=${mat(A)}$. Find the number $H$ such that numerical solutions tend to $0$ for every start exactly when $0<h<H$.`, a: f.fr(2, b), v: grow((2 / b) * 1.03) && !grow((2 / b) * 0.97), hint: R`Find the eigenvalues. Each one needs $|1+h\lambda|<1$.`,
            why: [s ? R`The eigenvectors are $(1,1)$ and $(1,-1)$, with eigenvalues $-${a}$ and $-${b}$.` : R`$A$ is triangular, so its eigenvalues are $-${a}$ and $-${b}$.`, R`$|1+h\lambda|<1$ for real $\lambda<0$ means $h<\frac2{|\lambda|}$.`, R`The fastest decaying part decides: $H=\frac2{${b}}${f.frac(2, b) === `\\frac{2}{${b}}` ? "" : "=" + f.frac(2, b)}$, even after that part has become negligible. That is stiffness.`],
          };
        },
        (r) => {
          const p = r.pick([1, 2, 4]), e = r.pick([1.6, 3.2, 4.8, 8]), k = r.int(2, 4), m = r.int(2, 3), N = r.pick([10, 20, 50]), e2 = e / 2 ** p, fin = e / (2 ** m) ** p;
          return {
            q: R`A method gives a global error of $${D(e)}\cdot10^{-${k}}$ with $${N}$ steps and $${D(e2)}\cdot10^{-${k}}$ with $${2 * N}$ steps over the same time interval. Find its order, and the error you expect with $${N * 2 ** m}$ steps, as $m\cdot10^{-${k}}$.`, a: [p, D(fin, 12)], labels: ["\\text{order}", "m"], v: [Math.log2(e / e2), e2 / 2 ** (p * (m - 1))], hint: R`The error behaves like $Ch^p$.`,
            why: [R`Halving $h$ divides the error by $\frac{${D(e)}}{${D(e2)}}=${2 ** p}=2^{${p}}$, so the order is $${p}$.`, R`$${N * 2 ** m}$ steps means $h$ is divided by $${2 ** m}$, so the error is divided by $${2 ** m}^{${p}}=${2 ** (m * p)}$.`, R`$m=\frac{${D(e)}}{${2 ** (m * p)}}=${D(fin, 12)}$.`],
          };
        },
        (r) => {
          const s = r.int(2, 9), h = r.pick([q(1), q(1, 2), q(1, 4)]), y0 = qd(q(s * s - 1), qm(q(4), h)), y1 = qd(q(s - 1), qm(q(2), h)), H = qv(h);
          let x = qv(y0); for (let i = 0; i < 60; i++) x -= (x + H * x * x - qv(y0)) / (1 + 2 * H * x);
          return {
            lv: 2, q: R`Take one **backward Euler** step with $h=${qT(h)}$ for $y'=-y^2$, $y(0)=${qT(y0)}$. Choose the positive solution for $y_1$.`, a: qA(y1), v: x, hint: R`$y_1$ appears on both sides: $y_1=y_0-hy_1^2$.`,
            why: [R`$y_1=${qT(y0)}-${h[1] === 1 ? "" : qT(h)}y_1^2$, a quadratic equation for $y_1$.`, R`$y_1=\frac{-1+\sqrt{1+4hy_0}}{2h}$ with $4hy_0=${s * s - 1}$, so the root is $\sqrt{${s * s}}=${s}$.`, R`So $y_1=\frac{-1+${s}}{2h}=${qT(y1)}$. In practice such equations are solved with Newton's method at every step.`],
          };
        },
        (r) => {
          const w = r.int(1, 4), c = r.int(0, 2), h = r.pick([q(1, 2), q(1, 10), q(1, 5), q(1)]), y0 = q(r.int(1, 4)), v0 = q(r.int(-2, 2)), st = ([y, v]) => [qa(y, qm(h, v)), qa(v, qm(h, qa(qm(q(-w), y), qm(q(-c), v))))], s1 = st([y0, v0]), s2 = st(s1), H = qv(h);
          const B = f.mmul([[1, H], [-w * H, 1 - c * H]], [[1, H], [-w * H, 1 - c * H]]), z = mv(B, [y0[0], v0[0]]);
          return {
            lv: 2, q: R`Write $y''${c ? "+" + (c === 1 ? "" : c) + "y'" : ""}+${w === 1 ? "" : w}y=0$, $y(0)=${y0[0]}$, $y'(0)=${v0[0]}$ as a system with $v=y'$, and take two Euler steps with $h=${qT(h)}$.`, a: [qA(s2[0]), qA(s2[1])], labels: ["y_2", "v_2"], v: z, hint: R`$y'=v$ and $v'=-${w === 1 ? "" : w}y${c ? "-" + (c === 1 ? "" : c) + "v" : ""}$. Use old values on the right.`,
            why: [R`System: $y'=v$, $v'=-${w === 1 ? "" : w}y${c ? "-" + (c === 1 ? "" : c) + "v" : ""}$.`, R`Step 1: $y_1=${y0[0]}+${qT(h)}\cdot${f.par(v0[0])}=${qT(s1[0])}$ and $v_1=${v0[0]}+${qT(h)}\cdot${f.par(-w * y0[0] - c * v0[0])}=${qT(s1[1])}$.`, R`Step 2, using $y_1$ and $v_1$ on the right: $y_2=${qT(s2[0])}$ and $v_2=${qT(s2[1])}$.`],
          };
        },
        (r) => {
          const [n, d] = r.pick([[1, 2], [1, 1], [2, 3], [3, 4], [1, 3], [1, 4], [3, 5], [2, 5], [4, 5]]), b2 = q(d, 2 * n), b1 = qa(q(1), qn(b2)), c = n / d;
          const S = (F, y, t, h) => { const k1 = F(t, y), k2 = F(t + c * h, y + c * h * k1); return y + h * (qv(b1) * k1 + qv(b2) * k2); }, er = (h) => Math.abs(S((t, y) => y * y + t, 1, 0, h) - (() => { let y = 1; const N = 200, u = h / N; for (let i = 0; i < N; i++) { const t = i * u, F = (a, b) => b * b + a, k1 = F(t, y), k2 = F(t + u / 2, y + (u / 2) * k1), k3 = F(t + u / 2, y + (u / 2) * k2), k4 = F(t + u, y + u * k3); y += (u / 6) * (k1 + 2 * k2 + 2 * k3 + k4); } return y; })());
          return {
            lv: 3, q: R`A two-stage method is $k_1=f(t_n,y_n)$, $k_2=f(t_n+ch,\ y_n+chk_1)$, $y_{n+1}=y_n+h(b_1k_1+b_2k_2)$ with $c=${f.frac(n, d)}$. Find $b_1,b_2$ that make it second order.`, a: [qA(b1), qA(b2)], labels: ["b_1", "b_2"], v: Math.abs(Math.log2(er(0.02) / er(0.01)) - 3) < 0.2, hint: R`Compare the Taylor expansion of $y(t_n+h)$ with the method up to $h^2$.`,
            why: [R`$y(t+h)=y+hf+\frac{h^2}2(f_t+ff_y)+O(h^3)$.`, R`$k_2=f+ch(f_t+ff_y)+O(h^2)$, so the method gives $y+h(b_1+b_2)f+h^2b_2c(f_t+ff_y)+O(h^3)$.`, R`So $b_1+b_2=1$ and $b_2c=\frac12$: $b_2=${qT(b2)}$, $b_1=${qT(b1)}$.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`Use $R(z)$ for the stability claims.`,
          multi: [[R`Backward Euler applied to $y'=\lambda y$ with $\lambda<0$ decays for every $h>0$`, true], [R`Euler applied to $y'=i\omega y$ with real $\omega\ne0$ keeps $|y_n|$ constant`, false], [R`The trapezoid method applied to $y'=i\omega y$ keeps $|y_n|$ constant`, true], [R`A method with higher order always has a smaller error for a given $h$`, false], [R`Backward Euler is more accurate than Euler because it is implicit`, false], [R`Some explicit Runge-Kutta method decays on $y'=\lambda y$ for all $\lambda<0$ and all $h>0$`, false]],
          why: [R`$\frac1{1-z}$ with $z<0$ lies in $(0,1)$.`, R`$|1+ih\omega|=\sqrt{1+h^2\omega^2}>1$, so Euler spirals outwards. For the trapezoid method numerator and denominator are complex conjugates, so $|R|=1$.`, R`Order describes $h\to0$. For large $h$ a low-order method may be better.`, R`Both Euler methods have order $1$. The implicit one gains stability, not accuracy.`, R`For explicit Runge-Kutta methods $R$ is a nonconstant polynomial, so $|R(z)|\to\infty$ as $z\to-\infty$.`],
        },
        {
          lv: 2, q: R`"Euler's method has global error $O(h^2)$ at time $T$." Which step fails?`, keep: true, ans: 2, hint: R`How many steps are there?`,
          mc: [R`If $y$ is twice continuously differentiable, $y(t+h)=y(t)+hf(t,y(t))+\frac{h^2}2y''(\xi)$`, R`So the error made in one step, starting from the exact value, is at most $\frac M2h^2$, with $|y''|\le M$`, R`The errors of the single steps add up to $O(h^2)$, since each of them is $O(h^2)$`, R`If the total is at most $Ch^2$, the global error is $O(h^2)$`],
          why: [R`There are $\frac Th$ steps, a number that grows as $h\to0$. The total is about $\frac Th\cdot\frac M2h^2=O(h)$.`, R`Even that needs care, because earlier errors are also magnified by later steps. This is where the factor $e^{LT}$ comes from.`],
        },
        {
          lv: 2, q: R`Order the proof that Euler's method with $h=\frac Tn$ for $y'=\lambda y$, $y(0)=1$, converges: $y_n\to e^{\lambda T}$ as $n\to\infty$.`, hint: R`Find a closed formula for $y_n$ and take its logarithm.`,
          order: [R`Each step gives $y_{k+1}=y_k+h\lambda y_k=(1+h\lambda)y_k$`, R`By induction from this recursion, $y_n=\left(1+\frac{\lambda T}n\right)^n$`, R`For large $n$ the base is positive, so $\ln y_n=n\ln\left(1+\frac{\lambda T}n\right)$`, R`Since $\ln(1+u)=u+O(u^2)$, this logarithm equals $\lambda T+O\left(\frac1n\right)\to\lambda T$`, R`The exponential function is continuous, so $y_n\to e^{\lambda T}$`],
          why: [R`The logarithm can be taken only once $1+\frac{\lambda T}n>0$, which holds for large $n$.`, R`The remainder $O(\frac1n)=O(h)$ also shows that the order is $1$.`],
        },
        {
          lv: 2, q: R`A method is **A-stable** if $|R(z)|<1$ for all $z\in\C$ with $\operatorname{Re}z<0$. Prove that backward Euler and the trapezoid method are A-stable, and that no explicit Runge-Kutta method is. (You may use that its $R$ is a polynomial with $R(0)=1$ and $R'(0)=1$.)`, hint: R`Interpret $|1-z|$ and $|2+z|,|2-z|$ as distances.`,
          proof: {
            model: [R`Let $z=x+iy$ with $x<0$. Backward Euler: $|1-z|^2=(1-x)^2+y^2>1$, so $|R(z)|=\frac1{|1-z|}<1$.`, R`Trapezoid: $R(z)=\frac{2+z}{2-z}$. $|2+z|^2=(2+x)^2+y^2$ and $|2-z|^2=(2-x)^2+y^2$. The difference $|2-z|^2-|2+z|^2=-8x>0$, so $|R(z)|<1$.`, R`Explicit Runge-Kutta: $R$ is a polynomial, and $R'(0)=1$ shows that it isn't constant.`, R`So $|R(x)|\to\infty$ as $x\to-\infty$ along the real axis, and $|R(x)|>1$ for some $x<0$. The method isn't A-stable.`],
            rubric: [R`Proves $|1-z|>1$ for $\operatorname{Re}z<0$`, R`Compares $|2+z|$ and $|2-z|$ correctly`, R`Notes that $R$ is a nonconstant polynomial`, R`Uses unboundedness of the polynomial on the negative axis`],
          },
        },
        {
          lv: 3, q: R`Let $|f(t,u)-f(t,w)|\le L|u-w|$ with $L>0$, and let the exact solution satisfy $|y''|\le M$ on $[0,T]$. Prove that Euler's errors $e_n=y(t_n)-y_n$, with $e_0=0$ and $nh\le T$, satisfy $|e_n|\le\frac{hM}{2L}\left(e^{LT}-1\right)$.`, hint: R`Derive $|e_{n+1}|\le(1+hL)|e_n|+\frac M2h^2$ and sum a geometric series.`,
          proof: {
            model: [R`Taylor: $y(t_{n+1})=y(t_n)+hf(t_n,y(t_n))+\frac{h^2}2y''(\xi_n)$. Subtract $y_{n+1}=y_n+hf(t_n,y_n)$: $e_{n+1}=e_n+h\big(f(t_n,y(t_n))-f(t_n,y_n)\big)+\frac{h^2}2y''(\xi_n)$.`, R`By the Lipschitz condition $|e_{n+1}|\le(1+hL)|e_n|+\frac M2h^2$.`, R`With $e_0=0$, induction gives $|e_n|\le\frac M2h^2\sum_{k=0}^{n-1}(1+hL)^k=\frac M2h^2\cdot\frac{(1+hL)^n-1}{hL}$.`, R`$1+hL\le e^{hL}$, so $(1+hL)^n\le e^{nhL}\le e^{LT}$.`, R`Therefore $|e_n|\le\frac{hM}{2L}\left(e^{LT}-1\right)$, which is $O(h)$.`],
            rubric: [R`Uses Taylor with remainder for one step of the exact solution`, R`Applies the Lipschitz condition to get the recursion`, R`Solves the recursion with a geometric sum`, R`Uses $1+x\le e^x$ and $nh\le T$`],
          },
        },
      ],
    },
  });
  function divisors(n) { return range(n, 1).filter((k) => n % k === 0); }
})();
