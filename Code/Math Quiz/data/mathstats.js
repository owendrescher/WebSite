/* Mathematical Statistics */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  const some = (r, pool, k = 4) => {
    let s;
    do { s = r.sample(pool, k); } while (s.every((x) => x[1]) || s.every((x) => !x[1]));
    return { multi: s.map((x) => [x[0], x[1]]), why: s.map((x) => x[2]) };
  };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), mean = (a) => sum(a) / a.length;
  const C = f.binom, fr = f.fr, F = f.frac, d4 = (x) => +x.toFixed(4), d3 = (x) => +x.toFixed(3);
  const pT = (t) => (/\\frac/.test(t) ? R`\left(${t}\right)` : t), tx = (s) => F(...String(s).split("/").concat("1").slice(0, 2).map(Number));
  const bell = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), Phi = (z) => 0.5 + (z >= 0 ? 1 : -1) * num.int(bell, 0, Math.abs(z), 300);
  const G = (k) => (k === 1 ? Math.sqrt(Math.PI) : k === 2 ? 1 : (k / 2 - 1) * G(k - 2)); /* Gamma(k/2) */
  const chiD = (x, k) => (x ** (k / 2 - 1) * Math.exp(-x / 2)) / (2 ** (k / 2) * G(k)), chiC = (x, k) => num.int((t) => chiD(t, k), 0, x, 800);
  const tD = (x, k) => (G(k + 1) / (Math.sqrt(k * Math.PI) * G(k))) * (1 + (x * x) / k) ** (-(k + 1) / 2), tC = (x, k) => 0.5 + num.int((t) => tD(t, k), 0, x, 400);
  const pmfBin = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k), pmfPoi = (l, k) => { let s = Math.exp(-l); for (let i = 1; i <= k; i++) s *= l / i; return s; };
  const maxi = (g, a, b) => { for (let i = 0; i < 200; i++) { const u = a + (b - a) / 3, w = b - (b - a) / 3; g(u) < g(w) ? (a = u) : (b = w); } return (a + b) / 2; };
  const near = (x, y, e = 1e-6) => Math.abs(x - y) <= e * Math.max(1, Math.abs(y));
  const T975 = { 4: 2.776, 5: 2.571, 7: 2.365, 8: 2.306, 9: 2.262, 15: 2.131, 24: 2.064, 10: 2.228, 14: 2.145, 18: 2.101, 20: 2.086 };
  const CH = { 6: [1.237, 14.449], 8: [2.18, 17.535], 10: [3.247, 20.483], 12: [4.404, 23.337], 16: [6.908, 28.845], 20: [9.591, 34.17] };
  const ZC = [[90, 1.645], [95, 1.96], [99, 2.576]];

  MQ.add("mathstats", {
    /* ------------------------------------------------------------ */
    sampling: {
      guide: {
        ideas: [
          R`For an i.i.d. sample with mean $\mu$ and variance $\sigma^2$: $\E[\bar X]=\mu$, $\Var(\bar X)=\frac{\sigma^2}n$. The sample variance $S^2=\frac1{n-1}\sum(X_i-\bar X)^2$ has $\E[S^2]=\sigma^2$.`,
          R`**From standard normals** $Z,Z_i$: $\sum_{i=1}^kZ_i^2\sim\chi^2_k$ (mean $k$, variance $2k$); $\frac{Z}{\sqrt{V/k}}\sim t_k$ and $\frac{V/k}{W/m}\sim F_{k,m}$ for independent $Z$, $V\sim\chi^2_k$, $W\sim\chi^2_m$.`,
          R`**Normal samples**: $\bar X\sim N(\mu,\frac{\sigma^2}n)$ and $\frac{(n-1)S^2}{\sigma^2}\sim\chi^2_{n-1}$ are *independent*, so $\frac{\bar X-\mu}{S/\sqrt n}\sim t_{n-1}$.`,
          R`**Delta method**: if $\sqrt n(T_n-\theta)\to N(0,v)$ in distribution and $g'(\theta)$ exists, then $\sqrt n(g(T_n)-g(\theta))\to N(0,g'(\theta)^2v)$.`,
          R`**Order statistics**: $X_{(k)}$ has density $\frac{n!}{(k-1)!(n-k)!}F^{k-1}(1-F)^{n-k}f$.`,
        ],
        approach: [
          R`Standardize every normal in the expression first. Then count independent squares to find the degrees of freedom.`,
          R`For a $t$ or $F$ statistic, check that numerator and denominator are independent: they should use different $Z_i$, or $\bar X$ and $S^2$.`,
          R`Delta method: identify $\theta$, the variance $v$ of one observation, and $g'(\theta)$. Keep the factor $\frac1n$ for the variance of the estimator itself.`,
        ],
        ex: {
          q: R`$X_i$ are i.i.d. exponential with mean $\theta$. Find the approximate variance of $\ln\bar X$ for large $n$.`,
          s: [R`CLT: $\sqrt n(\bar X-\theta)\to N(0,\theta^2)$, since the variance is $\theta^2$.`, R`$g(x)=\ln x$ has $g'(\theta)=\frac1\theta$.`, R`Delta method: $\sqrt n(\ln\bar X-\ln\theta)\to N\left(0,\frac1{\theta^2}\cdot\theta^2\right)=N(0,1)$, so $\Var(\ln\bar X)\approx\frac1n$.`],
          a: R`$\frac1n$, whatever $\theta$ is`,
        },
        traps: [
          R`$\frac{\bar X-\mu}{\sigma/\sqrt n}$ is normal, $\frac{\bar X-\mu}{S/\sqrt n}$ is $t_{n-1}$. Estimating $\sigma$ costs one degree of freedom and fattens the tails.`,
          R`$\sigma$ is the spread of one observation. $\frac\sigma{\sqrt n}$ is the spread of the average.`,
          R`Independence of $\bar X$ and $S^2$ is special to the normal distribution.`,
        ],
        fig: fig.plot({ x: [-4, 4], y: [-0.03, 0.46], h: 190, step: [1, 0.1], nonum: false, fns: [{ f: bell, label: "N(0,1)", at: 0.9 }, { f: (x) => tD(x, 2), label: "t_2", at: 2.6 }] }),
        figcap: R`The $t_2$ density is lower in the middle and has heavier tails than $N(0,1)$. As the degrees of freedom grow, $t_k$ approaches $N(0,1)$.`,
      },
      qs: [
        (r) => {
          let x; do { x = range(1, 5).map(() => r.int(1, 12)); } while (sum(x) % 5 || new Set(x).size < 3);
          const m = mean(x), q = sum(x.map((y) => (y - m) ** 2));
          return { q: R`A sample is $${x.join(",\\ ")}$. Find $\bar x$ and the sample variance $s^2$ (the unbiased version).`, a: [m, fr(q, 4)], labels: [R`\bar x`, "s^2"], v: [m, (sum(x.map((y) => y * y)) - sum(x) ** 2 / 5) / 4], hint: R`Divide the sum of squared deviations by $n-1=4$.`, why: [R`$\bar x=\frac{${sum(x)}}5=${m}$.`, R`Deviations: $${x.map((y) => y - m).join(",\\ ")}$. Their squares add up to $${q}$.`, R`$s^2=\frac{${q}}{4}${q % 4 && q % 2 ? "" : "=" + F(q, 4)}$.`] };
        },
        (r) => {
          const mu = r.pick([20, 50, 80, 100]), n = r.pick([4, 9, 16, 25, 36]), q = Math.sqrt(n), s = q * r.int(1, 4), z = r.pick([0.5, 1, 1.5, 2]), p = d4(Phi(z)), e = (s / q) * z, two = r.bool();
          return { q: R`A normal population has mean $${mu}$ and standard deviation $${s}$. For a sample of size $${n}$, find ${two ? R`$\P(|\bar X-${mu}|\le${d4(e)})$` : R`$\P(\bar X>${d4(mu + e)})$`}. Use $\Phi(${z})=${p}$.`, a: d4(two ? 2 * p - 1 : 1 - p), tol: 0.002, v: Math.abs((two ? num.int(bell, -z, z) : num.int(bell, z, 10)) - (two ? 2 * p - 1 : 1 - p)) < 2e-4, hint: R`$\bar X$ has standard deviation $\frac{${s}}{\sqrt{${n}}}$.`, whyfig: fig.normal({ shade: two ? [-z, z] : [z, 4], mu, sd: s / q }), why: [R`$\bar X\sim N\left(${mu},\frac{${s * s}}{${n}}\right)$, with standard deviation $${s / q}$.`, R`$z=\frac{${d4(e)}}{${s / q}}=${z}$.`, two ? R`$2\Phi(${z})-1=${d4(2 * p - 1)}$.` : R`$1-\Phi(${z})=${d4(1 - p)}$.`] };
        },
        (r) => {
          const k = r.int(2, 5), m = r.int(2, 5), T = r.pick([
            [R`Z_1^2+\dots+Z_{${k}}^2`.replace(k === 2 ? R`\dots+` : "~", ""), R`$\chi^2_{${k}}$`, [R`$\chi^2_{${k - 1}}$`, R`$t_{${k}}$`, R`$N(0,${k})$`], R`A sum of $${k}$ squares of independent standard normals is $\chi^2_{${k}}$ by definition. Nothing was estimated, so no degree of freedom is lost.`],
            [R`\sum_{i=1}^{${k + 1}}(Z_i-\bar Z)^2`, R`$\chi^2_{${k}}$`, [R`$\chi^2_{${k + 1}}$`, R`$t_{${k}}$`, R`$N(0,${k + 1})$`], R`This is $(n-1)S^2/\sigma^2$ with $n=${k + 1}$ and $\sigma=1$. Subtracting $\bar Z$ costs one degree of freedom.`],
            [R`\frac{Z_0}{\sqrt{(Z_1^2+\dots+Z_{${k + 1}}^2)/${k + 1}}}`, R`$t_{${k + 1}}$`, [R`$t_{${k}}$`, R`$N(0,1)$`, R`$F_{1,${k + 1}}$`], R`A standard normal over the root of an independent $\chi^2_{${k + 1}}$ divided by its degrees of freedom is $t_{${k + 1}}$.`],
            [R`\frac{Z_0^2}{(Z_1^2+\dots+Z_{${k + 1}}^2)/${k + 1}}`, R`$F_{1,${k + 1}}$`, [R`$t_{${k + 1}}$`, R`$F_{${k + 1},1}$`, R`$\chi^2_1$`], R`The top is $\chi^2_1/1$ and the bottom is an independent $\chi^2_{${k + 1}}/${k + 1}$. (The square of a $t_{${k + 1}}$ variable is always $F_{1,${k + 1}}$.)`],
            [R`\frac{(Z_1+\dots+Z_{${m}})^2}{${m}}`.replace(m === 2 ? R`\dots+` : "~", ""), R`$\chi^2_1$`, [R`$\chi^2_{${m}}$`, R`$N(0,1)$`, R`$F_{1,${m}}$`], R`The sum is $N(0,${m})$, so dividing by $\sqrt{${m}}$ gives one standard normal, and its square is $\chi^2_1$.`],
          ]);
          return { q: R`$Z_0,Z_1,Z_2,\dots$ are independent standard normals. What is the distribution of $${T[0]}$?`, mc: [T[1], ...T[2]], hint: R`Count independent squares, and check whether a mean was subtracted.`, why: [T[3], R`So the distribution is ${T[1]}.`] };
        },
        (r) => {
          const n = r.pick([5, 6, 9, 11, 13, 17, 21]), s2 = r.int(2, 8);
          return { lv: 2, q: R`A sample of size $${n}$ comes from a normal distribution with variance $${s2}$. Find $\E[S^2]$ and $\Var(S^2)$.`, a: [s2, fr(2 * s2 * s2, n - 1)], labels: [R`\E[S^2]`, R`\Var(S^2)`], v: (() => { const k = n - 1, g = (x) => (s2 * x) / k, m = num.int((x) => g(x) * chiD(x, k), 0, 160, 6000); return [m, num.int((x) => (g(x) - m) ** 2 * chiD(x, k), 0, 160, 6000)]; })(), hint: R`$\frac{(n-1)S^2}{\sigma^2}\sim\chi^2_{n-1}$, and $\chi^2_k$ has mean $k$ and variance $2k$.`, why: [R`$S^2=\frac{${s2}}{${n - 1}}V$ with $V\sim\chi^2_{${n - 1}}$.`, R`$\E[S^2]=\frac{${s2}}{${n - 1}}\cdot${n - 1}=${s2}$.`, R`$\Var(S^2)=\left(\frac{${s2}}{${n - 1}}\right)^2\cdot2\cdot${n - 1}=\frac{2\cdot${s2}^2}{${n - 1}}=${F(2 * s2 * s2, n - 1)}$.`] };
        },
        (r) => {
          const a = r.int(1, 4), b = r.nz(-4, 4), k = r.int(2, 5), q = a * a + b * b;
          return { lv: 2, q: R`$Z_1,\dots,Z_{${k + 2}}$ are independent standard normals. For which $c>0$ does $$c\,\frac{${f.lc([a, b], ["Z_1", "Z_2"])}}{\sqrt{Z_3^2+\dots+Z_{${k + 2}}^2}}$$ have a $t$ distribution, and with how many degrees of freedom?`.replace(k === 2 ? R`\dots+` : "~", ""), a: [`sqrt(${fr(k, q)})`, k], labels: ["c", R`\text{df}`], form: "any", v: (() => { /* variance matching of numerator and denominator scale */ const s = Math.sqrt(a * a + b * b); return [Math.sqrt(k) / s, k]; })(), hint: R`What are the distributions of the numerator and of the sum under the root?`, why: [R`The numerator is $N(0,${a * a}+${b * b})=N(0,${q})$. Divide it by $\sqrt{${q}}$ to standardize.`, R`The sum of $${k}$ squares is $\chi^2_{${k}}$ and independent of the numerator. The $t$ needs $\sqrt{\chi^2_{${k}}/${k}}$ in the denominator.`, R`$t_{${k}}=\frac{N/\sqrt{${q}}}{\sqrt{V/${k}}}$, so $c=\sqrt{\frac{${k}}{${q}}}$.`] };
        },
        (r) => {
          const n = r.int(3, 8), m = r.int(2, 6), l = r.int(2, 5);
          const T = r.pick([
            [R`$X_i$ are uniform on $(0,${m})$. Find the mean of the range $X_{(n)}-X_{(1)}$`, fr((n - 1) * m, n + 1), () => num.int((x) => x * n * (n - 1) * (x / m) ** (n - 2) * (1 - x / m) / m, 0, m), [R`For uniform variables on $(0,1)$, $X_{(k)}$ has mean $\frac k{n+1}$: the $n$ points split the interval into $n+1$ gaps with equal means.`, R`The range covers $n-1=${n - 1}$ gaps: $${m}\cdot\frac{${n - 1}}{${n + 1}}=${F((n - 1) * m, n + 1)}$.`]],
            [R`$X_i$ are exponential with mean $${l}$. Find the mean of the minimum $X_{(1)}$`, fr(l, n), () => num.int((x) => Math.exp((-n * x) / l), 0, (40 * l) / n), [R`$\P(X_{(1)}>x)=\left(e^{-x/${l}}\right)^{${n}}=e^{-${n}x/${l}}$.`, R`So the minimum is exponential with rate $\frac{${n}}{${l}}$ and mean $${F(l, n)}$.`]],
            [R`$X_i$ are exponential with mean $${l}$. Find the mean of the maximum $X_{(n)}$`, (() => { const D = f.fact(n); return fr(l * sum(range(1, n).map((i) => D / i)), D); })(), () => num.int((x) => 1 - (1 - Math.exp(-x / l)) ** n, 0, 45 * l, 6000), [R`With $j$ variables still running, the wait for the next one to finish is exponential with rate $\frac{j}{${l}}$ (memoryless), so its mean is $\frac{${l}}j$.`, R`Add the waits: $${l}\left(${range(1, n).reverse().map((i) => (i > 1 ? R`\frac1${i}` : "1")).join("+")}\right)$.`]],
            [R`$X_i$ have density $${l}x^{${l - 1}}$ on $(0,1)$. Find the mean of the maximum $X_{(n)}$`.replace("^{1}", ""), fr(n * l, n * l + 1), () => num.int((x) => 1 - x ** (l * n), 0, 1), [R`$\P(X_{(n)}\le x)=(x^{${l}})^{${n}}=x^{${n * l}}$, so the maximum has density $${n * l}x^{${n * l - 1}}$.`, R`Mean: $\int_0^1${n * l}x^{${n * l}}dx=${F(n * l, n * l + 1)}$.`]],
          ]);
          return { lv: 2, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. and $n=${n}$. ${T[0]}.`, a: T[1], v: T[2](), hint: R`Maximum: multiply cdfs. Minimum: multiply tails.`, why: T[3] };
        },
        (r) => {
          const k = r.int(2, 4), T = r.pick([
            [R`Poisson with mean $\lambda$`, "lambda", R`\lambda`, (t) => t, [[R`\sqrt{\bar X}`, "1/4", (t) => Math.sqrt(t), R`\frac1{2\sqrt\lambda}`, R`\frac1{4\lambda}\cdot\lambda=\frac14`], [R`e^{-\bar X}`, "lambda*e^(-2lambda)", (t) => Math.exp(-t), R`-e^{-\lambda}`, R`e^{-2\lambda}\cdot\lambda`], [R`\bar X^{${k}}`, `${k * k}*lambda^(${2 * k - 1})`, (t) => t ** k, R`${k}\lambda${k > 2 ? `^{${k - 1}}` : ""}`, R`${k * k}\lambda^{${2 * k - 2}}\cdot\lambda=${k * k}\lambda^{${2 * k - 1}}`]]],
            [R`exponential with mean $\theta$`, "theta", R`\theta^2`, (t) => t * t, [[R`\frac1{\bar X}`, "1/theta^2", (t) => 1 / t, R`-\frac1{\theta^2}`, R`\frac1{\theta^4}\cdot\theta^2=\frac1{\theta^2}`], [R`\bar X^{${k}}`, `${k * k}*theta^(${2 * k})`, (t) => t ** k, R`${k}\theta${k > 2 ? `^{${k - 1}}` : ""}`, R`${k * k}\theta^{${2 * k - 2}}\cdot\theta^2=${k * k}\theta^{${2 * k}}`], [R`\sqrt{\bar X}`, "theta/4", (t) => Math.sqrt(t), R`\frac1{2\sqrt\theta}`, R`\frac1{4\theta}\cdot\theta^2=\frac\theta4`]]],
            [R`Bernoulli with success probability $p$`, "p", R`p(1-p)`, (t) => t * (1 - t), [[R`\ln\frac{\bar X}{1-\bar X}`, "1/(p(1-p))", (t) => Math.log(t / (1 - t)), R`\frac1{p(1-p)}`, R`\frac{p(1-p)}{p^2(1-p)^2}=\frac1{p(1-p)}`], [R`\ln\bar X`, "(1-p)/p", (t) => Math.log(t), R`\frac1p`, R`\frac{p(1-p)}{p^2}=\frac{1-p}p`], [R`\arcsin\sqrt{\bar X}`, "1/4", (t) => Math.asin(Math.sqrt(t)), R`\frac1{2\sqrt{p(1-p)}}`, R`\frac{p(1-p)}{4p(1-p)}=\frac14`]]],
          ]), g = r.pick(T[4]), nm = T[1] === "p" ? "p" : "\\" + T[1];
          return { lv: 2, q: R`$X_i$ are i.i.d. ${T[0]}. Then $\sqrt n\left(g(\bar X)-g(${nm})\right)\to N(0,w)$ in distribution, where $g(\bar X)=${g[0]}$. Find $w$.`, a: g[1], form: "any", dom: T[1] === "p" ? "unit" : "pos", v: [0.3, 0.6, 0.8].every((t) => near(MQ.val(g[1], { [T[1]]: t }), num.d(g[2], t) ** 2 * T[3](t), 1e-6)), hint: R`Delta method: $w=g'(${nm})^2\cdot\Var(X_1)$.`, why: [R`One observation has variance $${T[2]}$.`, R`$g'(${nm})=${g[3]}$.`, R`$w=g'(${nm})^2\Var(X_1)=${g[4]}$.`] };
        },
        (r) => {
          const c = r.int(2, 9), T = r.pick([
            [R`${c}\theta`, R`\sqrt{\bar X}`, [R`\ln\bar X`, R`\bar X^2`, R`\frac1{\bar X}`], R`\theta^{-1/2}`, R`\theta^{1/2}`],
            [R`${c}\theta^2`, R`\ln\bar X`, [R`\sqrt{\bar X}`, R`\frac1{\bar X}`, R`\bar X^2`], R`\theta^{-1}`, R`\ln\theta`],
            [R`${c}\theta^4`, R`\frac1{\bar X}`, [R`\ln\bar X`, R`\sqrt{\bar X}`, R`\bar X^3`], R`\theta^{-2}`, R`\theta^{-1}`],
            [R`${c}\theta^3`, R`\frac1{\sqrt{\bar X}}`, [R`\ln\bar X`, R`\sqrt{\bar X}`, R`\frac1{\bar X}`], R`\theta^{-3/2}`, R`\theta^{-1/2}`],
            [R`${c}\theta(1-\theta)`, R`\arcsin\sqrt{\bar X}`, [R`\ln\frac{\bar X}{1-\bar X}`, R`\ln\bar X`, R`\sqrt{\bar X}`], R`\left(\theta(1-\theta)\right)^{-1/2}`, R`\arcsin\sqrt\theta`],
          ]);
          return { lv: 3, q: R`Observations with mean $\theta>0$ have variance $${T[0]}$. Which transformation of $\bar X$ has an asymptotic variance that does not depend on $\theta$?`, mc: [T[1], ...T[2]].map((x) => `$${x}$`), hint: R`You need $g'(\theta)^2\cdot\Var$ to be constant, so $g'(\theta)\propto\Var^{-1/2}$.`, why: [R`The delta method gives asymptotic variance $g'(\theta)^2\cdot ${T[0]}$. It is constant when $g'(\theta)\propto ${T[3]}$.`, R`Integrate: $g(\theta)\propto ${T[4]}$, up to constants. So use $${T[1]}$, a variance-stabilizing transformation.`] };
        },
        (r) => {
          const n = r.int(3, 12), l = r.int(1, 4), a = r.int(2, 6);
          return { lv: 2, q: r.bool() ? R`$X_1,\dots,X_{${n}}$ are i.i.d. exponential with mean $${a}$. For which $c$ does $c(X_1+\dots+X_{${n}})$ have a $\chi^2_k$ distribution, and what is $k$?` : R`Each of $${n}$ independent components lasts an exponential time with mean $${a}$ years. Their total lifetime is $T$. For which $c$ is $cT\sim\chi^2_k$, and what is $k$?`, a: [fr(2, a), 2 * n], labels: ["c", "k"], v: (() => { /* match mean and variance: c*n*a = k, c^2*n*a^2 = 2k */ const c = (2 * n * a) / (n * a * a); return [c, c * n * a]; })(), hint: R`Compare mgfs: $\chi^2_k$ has $(1-2t)^{-k/2}$.`, why: [R`The sum has mgf $(1-${a}t)^{-${n}}$.`, R`$c$ times the sum has mgf $(1-${a}ct)^{-${n}}$. This equals $(1-2t)^{-k/2}$ when $${a}c=2$ and $\frac k2=${n}$.`, R`$c=${F(2, a)}$ and $k=${2 * n}$. Each exponential contributes two degrees of freedom.`] };
        },
        (r) => ({
          lv: 2, q: R`$X_1,\dots,X_n$ ($n\ge2$) is a sample from $N(\mu,\sigma^2)$ with $\sigma>0$. Which statements are true?`, hint: R`Which facts use normality, and which quantities are functions of $X_i-\bar X$?`,
          ...some(r, [
            [R`$\bar X$ and $S^2$ are independent`, true, R`For normal samples $\bar X$ is independent of the vector of deviations $X_i-\bar X$, hence of $S^2$.`],
            [R`$\bar X$ and $X_1$ are independent`, false, R`$\Cov(\bar X,X_1)=\frac{\sigma^2}n\neq0$, so $\bar X$ and $X_1$ are dependent.`],
            [R`$\bar X$ and $X_1-\bar X$ are independent`, true, R`$\Cov(\bar X,X_1-\bar X)=\frac{\sigma^2}n-\frac{\sigma^2}n=0$, and they are jointly normal, so they are independent.`],
            [R`$\E[S]=\sigma$`, false, R`$\E[S^2]=\sigma^2$, but by Jensen $\E[S]<\sqrt{\E[S^2]}=\sigma$: $S$ is biased.`],
            [R`$\sum_{i=1}^n\frac{(X_i-\mu)^2}{\sigma^2}\sim\chi^2_n$`, true, R`With the true mean $\mu$ these are $n$ independent squared standard normals: $\chi^2_n$.`],
            [R`$\sum_{i=1}^n\frac{(X_i-\bar X)^2}{\sigma^2}\sim\chi^2_n$`, false, R`Deviations from $\bar X$ satisfy one linear relation (they sum to $0$), so $\sum(X_i-\bar X)^2/\sigma^2\sim\chi^2_{n-1}$.`],
            [R`$\frac{X_1-\bar X}{S}$ has a distribution that does not depend on $\mu$ or $\sigma$`, true, R`Replacing $X_i$ by $\mu+\sigma Z_i$ in $\frac{X_1-\bar X}S$, both $\mu$ and $\sigma$ cancel.`],
            [R`$\frac{\bar X-\mu}{S/\sqrt n}$ is exactly $N(0,1)$ if $n\ge30$`, false, R`$\frac{\bar X-\mu}{S/\sqrt n}$ is exactly $t_{n-1}$ for every $n$. The normal is only an approximation.`],
          ]),
        }),
        {
          lv: 3, q: R`$X_i$ are i.i.d. with mean $\mu=0$ and variance $\sigma^2>0$. What is the limiting behaviour of $\bar X^2$?`,
          mc: [R`$n\bar X^2\to\sigma^2\chi^2_1$ in distribution`, R`$\sqrt n\,\bar X^2\to N(0,\sigma^4)$ in distribution`, R`$\sqrt n\,\bar X^2\to N(0,4\sigma^2)$ in distribution`, R`$n\bar X^2\to\sigma^2$ in probability`],
          hint: R`For $g(x)=x^2$, $g'(0)=0$, so the usual delta method gives a degenerate limit.`,
          why: [R`$\sqrt n\bar X\to\sigma Z$ with $Z\sim N(0,1)$.`, R`By continuous mapping $n\bar X^2=(\sqrt n\bar X)^2\to\sigma^2Z^2$, which is $\sigma^2\chi^2_1$.`, R`On the $\sqrt n$ scale the limit is $0$, as the first-order delta method says with $g'(0)=0$.`],
        },
        {
          lv: 2, q: R`Order this proof that $\E[S^2]=\sigma^2$ for i.i.d. $X_i$ with mean $\mu$ and variance $\sigma^2$.`,
          order: [R`Write $X_i-\bar X=(X_i-\mu)-(\bar X-\mu)$, square and sum over $i$: $\sum(X_i-\bar X)^2=\sum(X_i-\mu)^2-2(\bar X-\mu)\sum(X_i-\mu)+n(\bar X-\mu)^2$.`, R`In this expansion $\sum(X_i-\mu)=n(\bar X-\mu)$, so it simplifies to $\sum(X_i-\mu)^2-n(\bar X-\mu)^2$.`, R`Take expectations of the simplified form: $n\sigma^2-n\Var(\bar X)=n\sigma^2-n\cdot\frac{\sigma^2}n=(n-1)\sigma^2$.`, R`Divide by $n-1$: $\E[S^2]=\sigma^2$.`],
          hint: R`Expand first, then simplify the cross term, then take expectations.`, why: [R`The algebra comes before the expectation, because it removes the dependent cross term.`, R`The missing $\sigma^2$ is exactly $n\Var(\bar X)$: the data are closer to their own mean than to $\mu$. That is why we divide by $n-1$.`],
        },
        {
          lv: 3, q: R`Prove the delta method: if $\sqrt n(T_n-\theta)\to N(0,v)$ in distribution and $g$ is continuously differentiable, then $\sqrt n(g(T_n)-g(\theta))\to N(0,g'(\theta)^2v)$ in distribution.`,
          proof: { model: [R`First, $T_n\to\theta$ in probability: $T_n-\theta=\frac1{\sqrt n}\cdot\sqrt n(T_n-\theta)$ is a factor tending to $0$ times a sequence converging in distribution, so by Slutsky it tends to $0$.`, R`By the mean value theorem $g(T_n)-g(\theta)=g'(\xi_n)(T_n-\theta)$ for some $\xi_n$ between $\theta$ and $T_n$.`, R`$|\xi_n-\theta|\le|T_n-\theta|$, so $\xi_n\to\theta$ in probability. Since $g'$ is continuous, $g'(\xi_n)\to g'(\theta)$ in probability.`, R`Hence $\sqrt n(g(T_n)-g(\theta))=g'(\xi_n)\cdot\sqrt n(T_n-\theta)$. By Slutsky this converges in distribution to $g'(\theta)W$ with $W\sim N(0,v)$, which is $N(0,g'(\theta)^2v)$.`], rubric: [R`Shows that $T_n\to\theta$ in probability`, R`Linearizes $g$ with the mean value theorem or a Taylor expansion with remainder`, R`Shows that the factor $g'(\xi_n)$ (or the remainder) converges in probability`, R`Finishes with Slutsky's theorem`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    estim: {
      guide: {
        ideas: [
          R`**Method of moments**: express $\E[X],\E[X^2],\dots$ through the parameters, replace them by the sample moments $\frac1n\sum x_i^k$, and solve.`,
          R`**Likelihood**: $L(\theta)=\prod f(x_i;\theta)$ as a function of $\theta$ with the data fixed. The **MLE** $\hat\theta$ maximizes $L$, or equivalently $\ell=\ln L$.`,
          R`**Invariance**: the MLE of $g(\theta)$ is $g(\hat\theta)$.`,
          R`**Large samples**: under regularity conditions $\sqrt n(\hat\theta-\theta)\to N\left(0,\frac1{I(\theta)}\right)$, with $I(\theta)=-\E\left[\frac{\partial^2}{\partial\theta^2}\ln f(X;\theta)\right]$ the Fisher information of one observation.`,
        ],
        approach: [
          R`Write $\ell(\theta)$, drop terms without $\theta$, solve $\ell'(\theta)=0$, and check that it is a maximum.`,
          R`If the support depends on $\theta$, don't differentiate blindly. Write the indicator into $L$ and see where $L$ is nonzero and largest.`,
          R`Want a probability or another function of $\theta$? Find $\hat\theta$, then plug in.`,
          R`Censored data: an observation known only to exceed $c$ contributes $\P(X>c)$ to the likelihood.`,
        ],
        ex: {
          q: R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$, $\theta>0$. Find the method of moments estimator and the MLE.`,
          s: [R`$\E[X]=\frac\theta{\theta+1}$. Setting this equal to $\bar x$ gives $\tilde\theta=\frac{\bar x}{1-\bar x}$.`, R`$\ell(\theta)=n\ln\theta+(\theta-1)\sum\ln x_i$.`, R`$\ell'(\theta)=\frac n\theta+\sum\ln x_i=0$ gives $\hat\theta=-\frac n{\sum\ln x_i}$. Since $\ell''=-\frac n{\theta^2}<0$, it is a maximum.`],
          a: R`$\tilde\theta=\frac{\bar x}{1-\bar x}$, $\hat\theta=-\frac{n}{\sum\ln x_i}$`,
        },
        traps: [
          R`The likelihood is not a density in $\theta$. It doesn't integrate to $1$.`,
          R`The normal MLE of $\sigma^2$ divides by $n$, not by $n-1$.`,
          R`For uniform on $(0,\theta)$, $L(\theta)=\theta^{-n}$ decreases, so the maximum is at the edge $\theta=x_{(n)}$, not where a derivative vanishes.`,
        ],
        fig: fig.plot({ x: [0, 1], y: [-0.1, 1.15], h: 180, step: [0.2, 0.5], fns: [{ f: (p) => pmfBin(10, p, 7) / pmfBin(10, 0.7, 7) }], segs: [[0.7, 0, 0.7, 1, { dash: true }]], pts: [[0.7, 1, "", {}]] }),
        figcap: R`The likelihood of $p$ after $7$ successes in $10$ trials, scaled to height $1$. It peaks at $\hat p=0.7$, and its curvature there measures the information.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 5), T = r.pick([
            [R`uniform on $(0,\theta)$`, "2m", (t) => t / 2, R`\frac\theta2`, R`2m`],
            [R`$f(x;\theta)=(\theta+1)x^\theta$ on $(0,1)$`, "(2m-1)/(1-m)", (t) => num.int((x) => x * (t + 1) * x ** t, 0, 1), R`\frac{\theta+1}{\theta+2}`, R`\frac{2m-1}{1-m}`, [0.6, 0.7, 0.9]],
            [R`$f(x;\theta)=\frac{2(\theta-x)}{\theta^2}$ on $(0,\theta)$`, "3m", (t) => num.int((x) => (x * 2 * (t - x)) / t / t, 0, t), R`\frac\theta3`, "3m"],
            [R`$f(x;\theta)=e^{-(x-\theta)}$ for $x>\theta$`, "m-1", (t) => t + 1, R`\theta+1`, "m-1"],
            [R`$f(x;\theta)=\theta x^{-\theta-1}$ for $x>1$, with $\theta>1$`, "m/(m-1)", (t) => t / (t - 1), R`\frac\theta{\theta-1}`, R`\frac m{m-1}`, [1.4, 2, 3]],
            [R`Gamma with shape $${k}$ and rate $\theta$, so $f(x;\theta)\propto x^{${k - 1}}e^{-\theta x}$`.replace("^{1}", ""), `${k}/m`, (t) => k / t, R`\frac{${k}}\theta`, R`\frac{${k}}m`],
            [R`uniform on $(-${k},\theta)$`, `2m+${k}`, (t) => (t - k) / 2, R`\frac{\theta-${k}}2`, R`2m+${k}`],
          ]);
          return { q: R`Model for i.i.d. data: ${T[0]}. Find the method of moments estimator of $\theta$ in terms of the sample mean $m$.`, a: T[1], form: "any", v: (T[5] || [0.6, 1.1, 1.7]).every((m) => near(T[2](MQ.val(T[1], { m })), m, 1e-4)), hint: R`Compute $\E[X]$ as a function of $\theta$ and set it equal to $m$.`, why: [R`$\E[X]=${T[3]}$.`, R`Set $${T[3]}=m$ and solve for $\theta$.`, R`$\tilde\theta=${T[4]}$.`] };
        },
        (r) => {
          const ty = r.int(0, 2), x = range(1, 5).map(() => r.int(1, 7)), s = sum(x), T = [
            [R`Poisson with mean $\theta$`, fr(s, 5), (t) => s * Math.log(t) - 5 * t, [0.01, 12], R`\ell(\theta)=${s}\ln\theta-5\theta+\text{const}`, R`\frac{${s}}\theta-5=0`],
            [R`geometric with success probability $\theta$, $\P(X=k)=(1-\theta)^{k-1}\theta$`, fr(5, s), (t) => 5 * Math.log(t) + (s - 5) * Math.log(1 - t), [1e-6, 1 - 1e-9], R`\ell(\theta)=5\ln\theta+${s - 5}\ln(1-\theta)`, R`\frac5\theta-\frac{${s - 5}}{1-\theta}=0`],
            [R`exponential with rate $\theta$`, fr(5, s), (t) => 5 * Math.log(t) - s * t, [1e-6, 6], R`\ell(\theta)=5\ln\theta-${s}\theta`, R`\frac5\theta-${s}=0`],
          ][ty];
          if (s === 5) return { q: R`A sample from the Poisson distribution with mean $\theta$ is $1,1,1,1,1$. Find the maximum likelihood estimate of $\theta$.`, a: 1, why: [R`$\ell(\theta)=5\ln\theta-5\theta+\text{const}$.`, R`$\ell'(\theta)=\frac5\theta-5=0$ gives $\hat\theta=1$.`], hint: R`Maximize the log-likelihood.` };
          return { q: R`Model: ${T[0]}. A sample is $${x.join(",\\ ")}$. Find the maximum likelihood estimate of $\theta$.`, a: T[1], v: near(maxi(T[2], ...T[3]), eval2(T[1]), 1e-4), hint: R`The data enter only through $\sum x_i=${s}$.`, why: [R`$\sum x_i=${s}$, and $${T[4]}$.`, R`$${T[5]}$.`, R`$\hat\theta=${tx(T[1])}$.`] };
        },
        (r) => {
          const k = r.int(2, 4), T = r.pick([
            [R`\frac x\theta e^{-x^2/(2\theta)}\ (x>0)`, R`t=\sum x_i^2`, "t/(2n)", (q, n, t) => -n * Math.log(q) - t / 2 / q, R`-n\ln\theta-\frac t{2\theta}`, R`-\frac n\theta+\frac t{2\theta^2}=0`, R`\frac t{2n}`, 1],
            [R`(\theta+1)x^\theta\ (0<x<1)`, R`t=\sum\ln x_i`, "-n/t-1", (q, n, t) => n * Math.log(q + 1) + q * t, R`n\ln(\theta+1)+\theta t`, R`\frac n{\theta+1}+t=0`, R`-\frac nt-1`, -1],
            [R`\theta x^{-\theta-1}\ (x>1)`, R`t=\sum\ln x_i`, "n/t", (q, n, t) => n * Math.log(q) - (q + 1) * t, R`n\ln\theta-(\theta+1)t`, R`\frac n\theta-t=0`, R`\frac nt`, 1],
            [R`${k}\theta x^{${k - 1}}e^{-\theta x^{${k}}}\ (x>0)`.replace("^{1}", ""), R`t=\sum x_i^{${k}}`, "n/t", (q, n, t) => n * Math.log(q) - q * t, R`n\ln\theta-\theta t+\text{const}`, R`\frac n\theta-t=0`, R`\frac nt`, 1],
            [R`\frac1{2\theta}e^{-|x|/\theta}\ (x\in\R)`, R`t=\sum|x_i|`, "t/n", (q, n, t) => -n * Math.log(q) - t / q, R`-n\ln\theta-\frac t\theta+\text{const}`, R`-\frac n\theta+\frac t{\theta^2}=0`, R`\frac tn`, 1],
            [R`\frac{x^{${k - 1}}}{${f.fact(k - 1)}\,\theta^{${k}}}e^{-x/\theta}\ (x>0)`.replace("x^{1}", "x").replace(R`{1\,`, "{"), R`t=\sum x_i`, `t/(${k}n)`, (q, n, t) => -k * n * Math.log(q) - t / q, R`-${k}n\ln\theta-\frac t\theta+\text{const}`, R`-\frac{${k}n}\theta+\frac t{\theta^2}=0`, R`\frac t{${k}n}`, 1],
          ]);
          return { lv: 2, q: R`$f(x;\theta)=${T[0]}$ with $\theta>${T[7] < 0 ? -1 : 0}$. Let $${T[1]}$. Find the MLE of $\theta$ in terms of $n$ and $t$.`, a: T[2], form: "any", v: [[5, 2], [8, 3]].every(([n, t]) => { const q = MQ.val(T[2], { n, t: T[7] * t }); return q > 0 && Math.abs(num.d((z) => T[3](z, n, T[7] * t), q)) < 1e-4; }), hint: R`Write $\ell(\theta)$ with $t$ in it and differentiate.`, why: [R`$\ell(\theta)=${T[4]}$ (terms without $\theta$ dropped).`, R`$\ell'(\theta)=${T[5]}$.`, R`$\hat\theta=${T[6]}$, where $\ell'$ changes from $+$ to $-$.`] };
        },
        (r) => {
          const x = r.sample(range(21, 89), 5).map((y) => y / 10), M = Math.max(...x), m = Math.min(...x), T = r.pick([
            [R`uniform on $(0,\theta)$`, M, R`L(\theta)=\theta^{-5}`, R`\theta\ge${M}`, "decreases", "the largest observation", (t) => (t >= M - 1e-9 ? t ** -5 : 0), R`as small as allowed`],
            [R`$f(x;\theta)=e^{-(x-\theta)}$ for $x\ge\theta$`, m, R`L(\theta)=e^{5\theta-${d4(sum(x))}}`, R`\theta\le${m}`, "increases", "the smallest observation", (t) => (t <= m + 1e-9 ? Math.exp(5 * t - sum(x)) : 0), R`as large as allowed`],
            [R`uniform on $(-\theta,\theta)$`, M, R`L(\theta)=(2\theta)^{-5}`, R`\theta\ge${M}`, "decreases", "the largest absolute value", (t) => (t >= M - 1e-9 ? (2 * t) ** -5 : 0), R`as small as allowed`],
            [R`$f(x;\theta)=\frac{2\theta^2}{x^3}$ for $x\ge\theta$`, m, R`L(\theta)\propto\theta^{10}`, R`0<\theta\le${m}`, "increases", "the smallest observation", (t) => (t <= m + 1e-9 ? t ** 10 : 0), R`as large as allowed`],
            [R`$f(x;\theta)=\frac{3x^2}{\theta^3}$ for $0\le x\le\theta$`, M, R`L(\theta)\propto\theta^{-15}`, R`\theta\ge${M}`, "decreases", "the largest observation", (t) => (t >= M - 1e-9 ? t ** -15 : 0), R`as small as allowed`],
          ]);
          return { lv: 2, q: R`Model: ${T[0]}. A sample is $${x.join(",\\ ")}$. Find the maximum likelihood estimate of $\theta$.`, a: T[1], exact: true, v: (() => { let b = -1, B = 0; for (let i = 1; i <= 1200; i++) { const t = i / 100, L = T[6](t); if (L > b) { b = L; B = t; } } return B; })(), hint: R`For which $\theta$ is the likelihood not zero?`, why: [R`$${T[2]}$ as long as every observation is possible, which means $${T[3]}$. Otherwise $L=0$.`, R`On the allowed set $L$ ${T[4]}, so $\theta$ should be ${T[7]}.`, R`$\hat\theta=${T[1]}$, ${T[5]}.`] };
        },
        (r) => {
          const n = r.pick([10, 20, 25, 40]), m = r.int(2, 8), c = r.int(1, 9), T = r.pick([
            [R`$${n}$ exponential lifetimes have sample mean $${m}$. Find the MLE of $\P(X>${c})$.`, `e^(-${c}/${m})`, R`The MLE of the mean is $\hat\theta=${m}$.`, R`$\P(X>${c})=e^{-${c}/\theta}$, so by invariance the MLE is $e^{-${c}/${m}}$.`, () => 1 - num.int((x) => Math.exp(-x / m) / m, 0, c)],
            [R`$${n}$ Poisson counts have sample mean $${m}$. Find the MLE of $\P(X\le1)$.`, `(${m + 1})*e^(-${m})`, R`The MLE of the mean is $\hat\lambda=${m}$.`, R`$\P(X\le1)=(1+\lambda)e^{-\lambda}$, so by invariance the MLE is $${m + 1}e^{-${m}}$.`, () => pmfPoi(m, 0) + pmfPoi(m, 1)],
            [R`$${n}$ exponential lifetimes have sample mean $${m}$. Find the MLE of the median.`, `${m}*ln(2)`, R`The MLE of the mean is $\hat\theta=${m}$.`, R`The median solves $e^{-x/\theta}=\frac12$, so it is $\theta\ln2$. By invariance its MLE is $${m}\ln2$.`, () => maxi((x) => -Math.abs(Math.exp(-x / m) - 0.5), 0, 5 * m)],
            [R`There are $${m}$ successes in $${n}$ independent trials. Find the MLE of the odds $\frac p{1-p}$.`, fr(m, n - m), R`The MLE of $p$ is $\hat p=\frac{${m}}{${n}}$.`, R`By invariance the MLE of the odds is $\frac{\hat p}{1-\hat p}=\frac{${m}}{${n - m}}$.`, () => { const p = maxi((q) => m * Math.log(q) + (n - m) * Math.log(1 - q), 1e-6, 1 - 1e-6); return m / n / (1 - m / n) + (Math.abs(p - m / n) < 1e-5 ? 0 : 9); }],
          ]);
          return { lv: 2, q: T[0], a: T[1], form: "any", v: T[4](), hint: R`Use invariance: estimate the parameter, then plug in.`, why: [T[2], T[3]], tol: 1e-6 };
        },
        (r) => {
          let x; do { x = range(1, 4).map(() => r.int(1, 12)); } while (sum(x) % 4 || new Set(x).size < 3);
          const m = mean(x), q = sum(x.map((y) => (y - m) ** 2)), g = r.bool();
          if (g) return { lv: 2, q: R`Fit a Gamma distribution with shape $\alpha$ and rate $\beta$ (mean $\frac\alpha\beta$, variance $\frac\alpha{\beta^2}$) by the method of moments to data with $\bar x=${m}$ and $\frac1n\sum x_i^2=${fr(4 * m * m + q, 4)}$.`.replace(/=(\d+)\/(\d+)\$/, (_, a, b) => R`=\frac{${a}}{${b}}$`), a: [fr(4 * m * m, q), fr(4 * m, q)], labels: [R`\hat\alpha`, R`\hat\beta`], v: (() => { const V = q / 4, b = m / V; return [b * m, b]; })(), hint: R`First find the plug-in variance $\frac1n\sum x_i^2-\bar x^2$.`, why: [R`Plug-in variance: $${F(4 * m * m + q, 4)}-${m * m}=${F(q, 4)}$.`, R`Mean over variance is $\beta$: $\hat\beta=\frac{${m}}{${q % 4 ? q + "/4" : q / 4}}=${F(4 * m, q)}$.`, R`$\hat\alpha=\hat\beta\bar x=${F(4 * m * m, q)}$.`] };
          return { lv: 2, q: R`A sample from $N(\mu,\sigma^2)$, both parameters unknown, is $${x.join(",\\ ")}$. Find the maximum likelihood estimates.`, a: [m, fr(q, 4)], labels: [R`\hat\mu`, R`\hat\sigma^2`], v: near(maxi((v) => -2 * Math.log(v) - q / 2 / v, 0.01, 200), q / 4, 1e-4), hint: R`The MLE of $\sigma^2$ divides by $n$.`, why: [R`For every $\sigma^2$ the likelihood is largest at $\mu=\bar x=${m}$.`, R`Then $\ell=-2\ln\sigma^2-\frac{${q}}{2\sigma^2}$ plus a constant, since $\sum(x_i-\bar x)^2=${q}$.`, R`Setting the derivative in $\sigma^2$ to zero: $\hat\sigma^2=\frac{${q}}4${q % 2 ? "" : "=" + F(q, 4)}$. (The unbiased $s^2$ would be $${F(q, 3)}$.)`] };
        },
        (r) => {
          const M = r.int(20, 60), n = r.int(20, 50), k = r.int(3, 9), A = Math.floor((M * n) / k);
          if ((M * n) % k === 0) return { lv: 3, q: R`Data $x_1<x_2<\dots<x_{${2 * (k % 4) + 5}}$ come from $f(x;\theta)=\frac12e^{-|x-\theta|}$. Which observation is the MLE of $\theta$? Give its index.`, a: (k % 4) + 3, v: (() => { const N = 2 * (k % 4) + 5; let b = 1e9, B = 0; range(1, N).forEach((i) => { const s = sum(range(1, N).map((j) => Math.abs(j * j - i * i))); if (s < b) { b = s; B = i; } }); return B; })(), hint: R`Maximizing $L$ means minimizing $\sum|x_i-\theta|$.`, why: [R`$\ell(\theta)=-n\ln2-\sum|x_i-\theta|$, so minimize the sum of distances.`, R`Moving $\theta$ right costs $1$ for every point on its left and gains $1$ for every point on its right. The balance point is the median.`, R`With $${2 * (k % 4) + 5}$ observations the median is number $${(k % 4) + 3}$.`] };
          return { lv: 3, q: R`$${M}$ fish are caught, tagged and released. Later $${n}$ fish are caught without replacement and $${k}$ of them have tags. Find the MLE of the number $N$ of fish in the lake.`, a: A, v: (() => { let l = 0, N = M + n - k, b = 0, B = N; for (; N < 4000; N++) { if (N > M + n - k) l += Math.log(((N - M) / (N - M - (n - k))) * ((N - n) / N)); if (N === M + n - k || l > b) { b = l; B = N; } } return B; })(), hint: R`Compare $L(N)$ with $L(N-1)$ for the hypergeometric likelihood.`, why: [R`$L(N)=\binom{${M}}{${k}}\binom{N-${M}}{${n - k}}/\binom N{${n}}$.`, R`$\frac{L(N)}{L(N-1)}=\frac{(N-${M})(N-${n})}{N(N-${M}-${n}+${k})}$, which exceeds $1$ exactly when $${k}N<${M}\cdot${n}$.`, R`So $L$ increases up to the integer part of $\frac{${M * n}}{${k}}\approx${((M * n) / k).toFixed(2)}$: $\hat N=${A}$.`] };
        },
        (r) => {
          const a = r.int(5, 40), b = r.int(5, 40), c = r.int(5, 40), n = a + b + c;
          return { lv: 2, q: R`In a population the types AA, Aa, aa have probabilities $\theta^2$, $2\theta(1-\theta)$, $(1-\theta)^2$. In a sample of $${n}$ there are $${a}$ AA, $${b}$ Aa and $${c}$ aa. Find the MLE of $\theta$.`, a: fr(2 * a + b, 2 * n), v: near(maxi((t) => 2 * a * Math.log(t) + b * Math.log(2 * t * (1 - t)) + 2 * c * Math.log(1 - t), 1e-6, 1 - 1e-6), (2 * a + b) / (2 * n), 1e-5), hint: R`Collect the powers of $\theta$ and of $1-\theta$ in the likelihood.`, why: [R`$L(\theta)\propto\theta^{2\cdot${a}+${b}}(1-\theta)^{${b}+2\cdot${c}}=\theta^{${2 * a + b}}(1-\theta)^{${b + 2 * c}}$.`, R`This is a binomial likelihood with $${2 * n}$ trials (the genes) and $${2 * a + b}$ successes.`, R`$\hat\theta=\frac{${2 * a + b}}{${2 * n}}${f.gcd(2 * a + b, 2 * n) > 1 ? "=" + F(2 * a + b, 2 * n) : ""}$.`] };
        },
        (r) => {
          const N = r.int(6, 12), T = r.int(8, 20), k = r.int(2, 4), x = r.sample(range(1, T - 1), k).sort((a, b) => a - b), tot = sum(x) + (N - k) * T;
          return { lv: 3, q: R`$${N}$ lamps with exponential lifetimes of mean $\theta$ are tested for $${T}$ days. $${k}$ fail, at days $${x.join(", ")}$. The others still work at the end. Find the MLE of $\theta$.`, a: fr(tot, k), v: near(maxi((t) => -k * Math.log(t) - sum(x) / t - ((N - k) * T) / t, 1, 400), tot / k, 1e-4), hint: R`A lamp that still works contributes $\P(X>${T})=e^{-${T}/\theta}$.`, why: [R`$L(\theta)=\prod_{\text{failed}}\frac1\theta e^{-x_i/\theta}\cdot\left(e^{-${T}/\theta}\right)^{${N - k}}=\theta^{-${k}}e^{-${tot}/\theta}$.`, R`Here $${tot}=${x.join("+")}+${N - k}\cdot${T}$ is the total time on test.`, R`Maximize: $\hat\theta=\frac{\text{total time}}{\text{number of failures}}=\frac{${tot}}{${k}}${f.gcd(tot, k) > 1 ? "=" + F(tot, k) : ""}$.`] };
        },
        (r) => {
          const n = r.pick([25, 36, 49, 64, 100]), q = Math.sqrt(n), m = r.int(2, 12), T = r.pick([
            [R`Poisson with mean $\lambda$`, R`$\bar x=${m * m}$`, fr(m, q), R`\frac1\lambda`, R`\sqrt{\frac{\lambda}{n}}`, R`\sqrt{\frac{${m * m}}{${n}}}`, (() => { const l = m * m; return Math.sqrt(1 / (n * num.sum((k) => (k / l - 1) ** 2 * pmfPoi(l, k), 0, l * 4 + 30))); })()],
            [R`exponential with mean $\theta$`, R`$\bar x=${m}$`, fr(m, q), R`\frac1{\theta^2}`, R`\frac{\theta}{\sqrt n}`, R`\frac{${m}}{${q}}`, Math.sqrt(1 / (n * num.int((x) => ((x / m / m - 1 / m) ** 2 * Math.exp(-x / m)) / m, 0, 60 * m, 8000)))],
            [R`exponential with rate $\lambda$`, R`$\hat\lambda=${m}$`, fr(m, q), R`\frac1{\lambda^2}`, R`\frac{\lambda}{\sqrt n}`, R`\frac{${m}}{${q}}`, Math.sqrt(1 / (n * num.int((x) => (1 / m - x) ** 2 * m * Math.exp(-m * x), 0, 60 / m, 8000)))],
          ]);
          return { lv: 2, q: R`Model: ${T[0]}. A sample of size $${n}$ has ${T[1]}. Use the large-sample theory of the MLE to estimate its standard error.`, a: T[2], v: T[6], hint: R`The asymptotic variance of the MLE is $\frac1{nI(\theta)}$, evaluated at the estimate.`, why: [R`The Fisher information of one observation is $${T[3]}$.`, R`The standard error is $\frac1{\sqrt{nI}}=${T[4]}$.`, R`Plug in the estimate: $${T[5]}=${tx(T[2])}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which statements about maximum likelihood estimators are true?`, hint: R`Think of the normal variance and of uniform distributions.`,
          ...some(r, [
            [R`MLEs are always unbiased`, false, R`MLEs can be biased: for normal data $\hat\sigma^2=\frac1n\sum(X_i-\bar X)^2$ has mean $\frac{n-1}n\sigma^2$.`],
            [R`If $\hat\theta$ is the MLE of $\theta>0$, then $\hat\theta^2$ is the MLE of $\theta^2$`, true, R`This is the invariance property of the MLE applied to $g(\theta)=\theta^2$.`],
            [R`If $\hat\theta$ is unbiased for $\theta$, then $\hat\theta^2$ is unbiased for $\theta^2$`, false, R`$\E[\hat\theta^2]=\theta^2+\Var(\hat\theta)>\theta^2$ unless $\hat\theta$ is constant: unbiasedness is not preserved by functions.`],
            [R`The MLE always solves $\ell'(\theta)=0$`, false, R`For uniform on $(0,\theta)$ the MLE is $x_{(n)}$, at a jump of the likelihood. The derivative isn't zero there.`],
            [R`The MLE may fail to be unique`, true, R`For uniform on $(\theta,\theta+1)$ every $\theta$ in $[x_{(n)}-1,x_{(1)}]$ has $L(\theta)=1$: the MLE is not unique.`],
            [R`The likelihood integrates to $1$ over $\theta$`, false, R`$L(\theta)$ is a density in the data, not in $\theta$. For one exponential observation with mean $\theta$, $\int_0^\infty\frac1\theta e^{-x/\theta}d\theta=\infty$.`],
            [R`Multiplying the likelihood by a positive factor that depends only on the data doesn't change the MLE`, true, R`A positive factor $h(x)$ shifts $\ell$ by the constant $\ln h(x)$, so the maximizer stays the same.`],
            [R`The method of moments can give estimates that are impossible for the observed data`, true, R`For uniform on $(0,\theta)$ and data $1,1,10$ the moment estimate is $2\bar x=8$, but $\theta\ge10$ is certain.`],
          ]),
        }),
        {
          lv: 2, q: R`$X_1,\dots,X_n$ is a sample from the uniform distribution on $[0,\theta]$, $\theta>0$, and not all observations are $0$. Prove that the MLE of $\theta$ is $X_{(n)}=\max X_i$.`,
          proof: { model: [R`The density is $\frac1\theta$ for $0\le x\le\theta$ and $0$ otherwise. So $L(\theta)=\theta^{-n}$ if all $x_i\le\theta$, and $L(\theta)=0$ if some $x_i>\theta$.`, R`All $x_i\le\theta$ is equivalent to $\theta\ge x_{(n)}$. Hence $L(\theta)=0$ for $\theta<x_{(n)}$ and $L(\theta)=\theta^{-n}$ for $\theta\ge x_{(n)}$, where $x_{(n)}>0$.`, R`On $[x_{(n)},\infty)$ the function $\theta^{-n}$ is strictly decreasing, so its maximum is at the left endpoint, with positive value $x_{(n)}^{-n}$.`, R`This also beats the value $0$ on $\theta<x_{(n)}$. So $\hat\theta=x_{(n)}$, and it is unique.`], rubric: [R`Writes the likelihood with the condition on the support (an indicator)`, R`Translates the condition into $\theta\ge x_{(n)}$`, R`Uses monotonicity of $\theta^{-n}$, not a derivative set to zero`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    quality: {
      guide: {
        ideas: [
          R`**Bias**: $\E_\theta[T]-\theta$. **Mean squared error**: $\E_\theta[(T-\theta)^2]=\Var(T)+\text{bias}^2$. **Consistent**: $T_n\to\theta$ in probability for every $\theta$.`,
          R`**Fisher information** of one observation: $I(\theta)=\E\left[\left(\frac{\partial}{\partial\theta}\ln f(X;\theta)\right)^2\right]=-\E\left[\frac{\partial^2}{\partial\theta^2}\ln f(X;\theta)\right]$. A sample of $n$ has $nI(\theta)$.`,
          R`**Cramér-Rao**: under regularity, an unbiased estimator $T$ of $\psi(\theta)$ has $\Var_\theta(T)\ge\frac{\psi'(\theta)^2}{nI(\theta)}$. An estimator that attains the bound is **efficient**.`,
          R`**UMVU**: unbiased with the smallest variance for *every* $\theta$. Attaining the Cramér-Rao bound is enough for UMVU, but it isn't necessary.`,
        ],
        approach: [
          R`Bias: compute $\E[T]$ and subtract the target. For maxima and minima, find their distribution first.`,
          R`Information: take $\ln f$ for **one** observation, differentiate twice, put in $\E[X]$, change the sign.`,
          R`Check regularity: if the support depends on $\theta$, the Cramér-Rao bound doesn't apply.`,
          R`To optimize a constant $c$ in $cT$, write the MSE as a quadratic in $c$.`,
        ],
        ex: {
          q: R`$X_i$ are i.i.d. Poisson with mean $\lambda$. Find $I(\lambda)$ and decide whether $\bar X$ attains the Cramér-Rao bound.`,
          s: [R`$\ln f=-\lambda+x\ln\lambda-\ln x!$, with second derivative $-\frac x{\lambda^2}$.`, R`$I(\lambda)=\frac{\E[X]}{\lambda^2}=\frac1\lambda$. The bound for unbiased estimators of $\lambda$ is $\frac1{nI(\lambda)}=\frac\lambda n$.`, R`$\Var(\bar X)=\frac\lambda n$: equality, so $\bar X$ is efficient and UMVU.`],
          a: R`$I(\lambda)=\frac1\lambda$. Yes.`,
        },
        traps: [
          R`Unbiased isn't automatically better. A little bias can buy a big drop in variance.`,
          R`$S^2$ is unbiased for $\sigma^2$, but $S$ is not unbiased for $\sigma$.`,
          R`$I(\theta)$ depends on the parametrization. If $\psi=\psi(\theta)$, then $I(\theta)=\psi'(\theta)^2I(\psi)$.`,
        ],
        fig: fig.draw(330, 130, [...[[60, "low bias,", "high variance", [[0, 0], [22, 14], [-20, 18], [14, -24], [-24, -12]]], [165, "high bias,", "low variance", [[16, -14], [20, -10], [15, -8], [21, -16], [18, -20]]], [270, "low bias,", "low variance", [[0, 0], [4, 5], [-5, 3], [3, -5], [-4, -4]]]].flatMap(([x, a, b, p]) => [P.circle(x, 44, 36, { w: 1.4 }), P.circle(x, 44, 18, { w: 1.4 }), P.dot(x, 44, "", { c: 0, r: 2 }), ...p.map(([u, v]) => P.dot(x + u, 44 + v, "", { c: 2, r: 3.4 })), P.text(x, 98, a, { size: 12 }), P.text(x, 114, b, { size: 12 })])], "Three targets illustrating bias and variance"),
        figcap: R`Repeated estimates as shots at a target. The MSE is the average squared distance from the centre, variance plus squared bias.`,
      },
      qs: [
        (r) => {
          const d = r.pick([4, 5, 6, 8, 10]), a = r.int(1, d - 2), b = r.int(1, d - 2), c = r.int(1, d - 2), s = r.int(2, 9), S = a + b + c;
          return { q: R`$X_1,X_2,X_3$ are i.i.d. with mean $\mu$ and variance $${s}$. Let $T=\frac{${f.lc([a, b, c], ["X_1", "X_2", "X_3"])}}{${d}}$. Find the bias of $T$ as an estimator of $\mu$, and $\Var(T)$.`, a: [S === d ? 0 : `(${fr(S - d, d)})*mu`, fr((a * a + b * b + c * c) * s, d * d)], labels: [R`\text{bias}`, R`\Var(T)`], form: "any", v: near(MQ.val(S === d ? "0" : `(${fr(S - d, d)})*mu`, { mu: 3 }), ((a * 3 + b * 3 + c * 3) / d) - 3), hint: R`Bias is $\E[T]-\mu$. Coefficients come out of the variance squared.`, why: [R`$\E[T]=\frac{${a}+${b}+${c}}{${d}}\mu=${F(S, d) === "1" ? "" : F(S, d)}\mu$.`, R`Bias: $${S === d ? "0" : (F(S - d, d) === "1" ? "" : F(S - d, d) === "-1" ? "-" : F(S - d, d)) + R`\mu`}$.${S === d ? " The weights add to $1$, so $T$ is unbiased." : ""}`, R`$\Var(T)=\frac{${a * a}+${b * b}+${c * c}}{${d * d}}\cdot${s}=${F((a * a + b * b + c * c) * s, d * d)}$.`] };
        },
        (r) => {
          const n = r.int(4, 12), s = r.int(2, 12), m = r.nz(-4, 4), [a, b] = r.pick([[1, 2], [2, 3], [3, 4], [4, 5], [9, 10]]), V = [a * a * s, b * b * n], B = [(b - a) ** 2 * m * m, b * b], A = fr(a * a * s + n * (b - a) ** 2 * m * m, b * b * n);
          return { q: R`$X_1,\dots,X_{${n}}$ are i.i.d. with true mean $\mu=${m}$ and variance $${s}$. Find the mean squared error of $T=${F(a, b)}\bar X$ as an estimator of $\mu$.`, a: A, v: (() => { const q = Math.sqrt(s / n), t = [m - q, m + q].map((x) => ((a / b) * x - m) ** 2); return (t[0] + t[1]) / 2; })(), hint: R`$\text{MSE}=\Var(T)+\text{bias}^2$.`, why: [R`Variance: $${pT(F(a, b))}^2\cdot\frac{${s}}{${n}}=${F(...V)}$.`, R`Bias: $${F(a, b)}\cdot${f.par(m)}-${f.par(m)}=${F((a - b) * m, b)}$, squared: $${F(...B)}$.`, R`MSE: $${F(...V)}+${F(...B)}=${tx(A)}$, compared with $${F(s, n)}$ for $\bar X$ itself.`] };
        },
        (r) => {
          const n = r.int(3, 9), k = r.int(0, 1), g = (t, h) => num.int((x) => (h(x) * n * x ** (n - 1)) / t ** n, 0, t, 300), A = k ? `(${fr(2, (n + 1) * (n + 2))})*theta^2` : `(${fr(-1, n + 1)})*theta`;
          return { lv: 2, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. uniform on $(0,\theta)$ and $T=\max X_i$. Find the ${k ? "mean squared error" : "bias"} of $T$ as an estimator of $\theta$.`, a: A, in: "theta", v: (t) => (k ? g(t, (x) => (x - t) ** 2) : g(t, (x) => x) - t), form: "any", hint: R`$T$ has density $\frac{${n}t^{${n - 1}}}{\theta^{${n}}}$ on $(0,\theta)$.`.replace("^{1}", ""), why: k ? [R`$\E[T]=\frac{${n}}{${n + 1}}\theta$ and $\E[T^2]=\frac{${n}}{${n + 2}}\theta^2${f.gcd(n, n + 2) > 1 ? "=" + F(n, n + 2) + R`\theta^2` : ""}$, by integrating against the density of the maximum.`, R`$\text{MSE}=\E[T^2]-2\theta\E[T]+\theta^2=\theta^2\left(${F(n, n + 2)}-\frac{${2 * n}}{${n + 1}}+1\right)$.`, R`$=${F(2, (n + 1) * (n + 2))}\theta^2$.`] : [R`$\E[T]=\int_0^\theta t\cdot\frac{${n}t^{${n - 1}}}{\theta^{${n}}}dt=\frac{${n}}{${n + 1}}\theta$.`.replace("t^{1}", "t"), R`Bias: $\frac{${n}}{${n + 1}}\theta-\theta=-\frac1{${n + 1}}\theta$. The maximum is always a bit too small.`, R`Multiplying by $\frac{${n + 1}}{${n}}$ would remove the bias.`] };
        },
        (r) => {
          const k = r.int(2, 6), T = r.pick([
            [R`Bernoulli with success probability $p$`, "p", "1/(p(1-p))", (t) => num.sum((x) => (x / t - (1 - x) / (1 - t)) ** 2 * (x ? t : 1 - t), 0, 1), R`x\ln p+(1-x)\ln(1-p)`, R`-\frac x{p^2}-\frac{1-x}{(1-p)^2}`, R`\frac1p+\frac1{1-p}=\frac1{p(1-p)}`],
            [R`binomial with $${k}$ trials and success probability $p$`, "p", `${k}/(p(1-p))`, (t) => num.sum((x) => (x / t - (k - x) / (1 - t)) ** 2 * pmfBin(k, t, x), 0, k), R`x\ln p+(${k}-x)\ln(1-p)+\text{const}`, R`-\frac x{p^2}-\frac{${k}-x}{(1-p)^2}`, R`\frac{${k}}p+\frac{${k}}{1-p}=\frac{${k}}{p(1-p)}`],
            [R`geometric, $f(x;p)=p(1-p)^{x-1}$ for $x=1,2,\dots$`, "p", "1/(p^2(1-p))", (t) => num.sum((x) => (1 / t - (x - 1) / (1 - t)) ** 2 * t * (1 - t) ** (x - 1), 1, 600), R`\ln p+(x-1)\ln(1-p)`, R`-\frac1{p^2}-\frac{x-1}{(1-p)^2}`, R`\frac1{p^2}+\frac{1/p-1}{(1-p)^2}=\frac1{p^2(1-p)}`],
            [R`exponential with rate $\theta$`, "theta", "1/theta^2", (t) => num.int((x) => (1 / t - x) ** 2 * t * Math.exp(-t * x), 0, 60 / t, 6000), R`\ln\theta-\theta x`, R`-\frac1{\theta^2}`, R`\frac1{\theta^2}`],
            [R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$`, "theta", "1/theta^2", (t) => num.int((y) => (1 / t - y) ** 2 * t * Math.exp(-t * y), 0, 60 / t, 6000), R`\ln\theta+(\theta-1)\ln x`, R`-\frac1{\theta^2}`, R`\frac1{\theta^2}`],
            [R`Gamma with known shape $${k}$ and rate $\theta$`, "theta", `${k}/theta^2`, (t) => num.int((x) => ((k / t - x) ** 2 * t ** k * x ** (k - 1) * Math.exp(-t * x)) / f.fact(k - 1), 0, 80 / t, 6000), R`${k}\ln\theta-\theta x+\text{const}`, R`-\frac{${k}}{\theta^2}`, R`\frac{${k}}{\theta^2}`],
            [R`normal with mean $0$ and variance $\theta$`, "theta", "1/(2theta^2)", (t) => num.int((z) => ((z * z) / 2 / t - 1 / 2 / t) ** 2 * bell(z), -12, 12), R`-\frac12\ln\theta-\frac{x^2}{2\theta}+\text{const}`, R`\frac1{2\theta^2}-\frac{x^2}{\theta^3}`, R`-\frac1{2\theta^2}+\frac\theta{\theta^3}=\frac1{2\theta^2}`],
          ]);
          const nm = T[1] === "p" ? "p" : R`\theta`;
          return { lv: 2, q: R`$X$ is ${T[0]}. Find the Fisher information $I(${nm})$ of one observation.`.replace(R`$X$ is $f`, R`$X$ has density $f`), a: T[2], in: T[1], at: [0.3, 0.5, 0.8], v: T[3], dom: T[1] === "p" ? "unit" : "pos", form: "any", hint: R`$I=-\E\left[\frac{\partial^2}{\partial ${nm}^2}\ln f(X)\right]$.`, why: [R`$\ln f=${T[4]}$.`, R`Second derivative: $${T[5]}$.`, R`Take the expectation and change the sign: $I(${nm})=${T[6]}$.`] };
        },
        (r) => {
          const n = r.int(5, 40), T = r.pick([
            [R`Poisson with mean $\lambda$`, "lambda", R`e^{-\lambda}`, `lambda*e^(-2lambda)/${n}`, (t) => Math.exp(-t), (t) => 1 / t, R`\frac1\lambda`, R`-e^{-\lambda}`, R`\frac{\lambda e^{-2\lambda}}{${n}}`],
            [R`Poisson with mean $\lambda$`, "lambda", R`\lambda^2`, `4*lambda^3/${n}`, (t) => t * t, (t) => 1 / t, R`\frac1\lambda`, R`2\lambda`, R`\frac{4\lambda^3}{${n}}`],
            [R`exponential with mean $\theta$`, "theta", R`\theta^2`, `4*theta^4/${n}`, (t) => t * t, (t) => 1 / t / t, R`\frac1{\theta^2}`, R`2\theta`, R`\frac{4\theta^4}{${n}}`],
            [R`exponential with mean $\theta$`, "theta", R`\frac1\theta`, `1/(${n}*theta^2)`, (t) => 1 / t, (t) => 1 / t / t, R`\frac1{\theta^2}`, R`-\frac1{\theta^2}`, R`\frac1{${n}\theta^2}`],
            [R`Bernoulli with parameter $p$`, "p", R`p(1-p)`, `(1-2p)^2*p*(1-p)/${n}`, (t) => t * (1 - t), (t) => 1 / t / (1 - t), R`\frac1{p(1-p)}`, R`1-2p`, R`\frac{(1-2p)^2p(1-p)}{${n}}`],
            [R`Bernoulli with parameter $p$`, "p", R`p^2`, `4p^3*(1-p)/${n}`, (t) => t * t, (t) => 1 / t / (1 - t), R`\frac1{p(1-p)}`, R`2p`, R`\frac{4p^3(1-p)}{${n}}`],
          ]), nm = T[1] === "p" ? "p" : "\\" + T[1];
          return { lv: 2, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. ${T[0]}. Find the Cramér-Rao lower bound for the variance of an unbiased estimator of $${T[2]}$.`, a: T[3], in: T[1], at: [0.2, 0.4, 0.9], dom: T[1] === "p" ? "unit" : "pos", form: "any", v: (t) => num.d(T[4], t) ** 2 / (n * T[5](t)), hint: R`The bound is $\frac{\psi'(${nm})^2}{nI(${nm})}$ with $\psi(${nm})=${T[2]}$.`, why: [R`One observation has $I(${nm})=${T[6]}$, so the sample has $${n}$ times that.`, R`$\psi'(${nm})=${T[7]}$.`, R`Bound: $\frac{\psi'^2}{${n}\,I}=${T[8]}$.`] };
        },
        (r) => {
          const a = r.int(1, 8); let b = r.int(1, 8); if (a === b) b = a + 1;
          const c = r.pick([0, 0, 1, -1].filter((x) => x * x < a * b && x < Math.min(a, b))), D = a + b - 2 * c;
          return { lv: 2, q: R`$T_1$ and $T_2$ are unbiased estimators of $\theta$ with variances $${a}$ and $${b}$ and covariance $${c}$. For which $w$ does $wT_1+(1-w)T_2$ have the smallest variance, and what is that variance?`, a: [fr(b - c, D), fr(a * b - c * c, D)], labels: ["w", R`\text{variance}`], v: (() => { const V = (w) => w * w * a + (1 - w) ** 2 * b + 2 * w * (1 - w) * c, w = maxi((x) => -V(x), -3, 4); return [+w.toFixed(7), V(w)]; })(), tol: 1e-5, hint: R`Write the variance as a quadratic in $w$.`, why: [R`$V(w)=${f.co(a)}w^2+${f.co(b)}(1-w)^2${c ? `${c > 0 ? "+" : "-"}2w(1-w)` : ""}$.`, R`$V'(w)=0$ gives $w=\frac{\Var(T_2)-\Cov}{\Var(T_1)+\Var(T_2)-2\Cov}=\frac{${b - c}}{${D}}${f.gcd(b - c, D) > 1 ? "=" + F(b - c, D) : ""}$. The more precise estimator gets more weight.`, R`Minimum: $V=${F(a * b - c * c, D)}$, below both $${a}$ and $${b}$.`] };
        },
        (r) => {
          const n = r.int(4, 20), k = n - 1;
          return { lv: 3, q: R`For a normal sample of size $${n}$, $\Var(S^2)=\frac{2\sigma^4}{${k}}$. For which constant $c$ does $cS^2$ have the smallest mean squared error as an estimator of $\sigma^2$?`, a: fr(k, n + 1), v: +maxi((c) => -((c * c * 2) / k + (c - 1) ** 2), 0, 2).toFixed(7), tol: 1e-5, hint: R`$\text{MSE}=\sigma^4\left(\frac{2c^2}{${k}}+(c-1)^2\right)$.`, why: [R`$\E[cS^2]=c\sigma^2$, so the squared bias is $(c-1)^2\sigma^4$, and the variance is $c^2\cdot\frac{2\sigma^4}{${k}}$.`, R`Differentiate in $c$: $\frac{4c}{${k}}+2(c-1)=0$.`, R`$c=\frac{${k}}{${k}+2}=${F(k, n + 1)}$. So dividing $\sum(X_i-\bar X)^2$ by $n+1=${n + 1}$ has the smallest MSE, although it is biased.`] };
        },
        (r) => ({
          lv: 2, q: R`$X_1,X_2,\dots$ are i.i.d. with mean $\mu$ and finite variance $\sigma^2>0$. Which are consistent estimators of $\mu$ as $n\to\infty$?`, hint: R`Does the estimator use more and more data, with bias going to $0$?`,
          ...some(r, [
            [R`$\bar X_n+\frac1n$`, true, R`$\bar X_n+\frac1n$ is biased by $\frac1n\to0$, and $\bar X_n\to\mu$: consistent.`],
            [R`$X_1$`, false, R`$X_1$ is unbiased, but it never improves with $n$: not consistent.`],
            [R`$\frac{X_1+X_n}2$`, false, R`$\frac{X_1+X_n}2$ has variance $\frac{\sigma^2}2$ for every $n\ge2$ and uses only two observations: not consistent.`],
            [R`$\frac1{n+5}\sum_{i=1}^nX_i$`, true, R`$\frac1{n+5}\sum X_i=\frac n{n+5}\bar X_n\to1\cdot\mu$: consistent.`],
            [R`$\frac{n-1}n\bar X_n+\frac1nX_1$`, true, R`$\frac1nX_1\to0$ in probability and $\frac{n-1}n\bar X_n\to\mu$: consistent.`],
            [R`$\frac12\bar X_n+\frac12X_1$`, false, R`Half of the weight stays on $X_1$, so $\Var\ge\frac14\sigma^2$ and the estimator converges to $\frac{\mu+X_1}2$: not consistent.`],
            [R`The average of the first $\lceil\sqrt n\,\rceil$ observations`, true, R`$\lceil\sqrt n\,\rceil\to\infty$, so the LLN still applies: consistent, though wasteful.`],
            [R`The average of the last $100$ observations`, false, R`An average of $100$ observations has variance $\frac{\sigma^2}{100}$ for every $n\ge100$: not consistent.`],
          ]),
        }),
        (r) => {
          const n = r.int(3, 7);
          return {
            lv: 3, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. Bernoulli with parameter $p\in(0,1)$. Which functions of $p$ have an unbiased estimator based on this sample?`, hint: R`For any estimator $T$, what kind of function of $p$ is $\E_p[T]$?`,
            ...(() => {
              const s = some(r, [
                [`$p^${n}$`, true, R`$p^${n}=\P(X_1=\dots=X_{${n}}=1)$, so the indicator of “all successes” is unbiased for it.`],
                [`$p^${n + 1}$`, false, R`$p^{${n + 1}}$ has degree $${n + 1}>${n}$, so it has no unbiased estimator.`],
                [`$p(1-p)$`, true, R`$p(1-p)=\P(X_1=1,X_2=0)$, so the indicator of that event is unbiased.`],
                [R`$\frac1p$`, false, R`$\frac1p$ is unbounded near $p=0$, while $\E_p[T]$ is a polynomial and stays bounded: impossible.`],
                [R`$\sqrt p$`, false, R`$\sqrt p$ is not a polynomial: impossible.`],
                [R`$(1-p)^2$`, true, R`$(1-p)^2=\P(X_1=X_2=0)$ has the indicator of that event as an unbiased estimator.`],
                [R`$\frac p{1-p}$`, false, R`The odds $\frac p{1-p}$ are not a polynomial in $p$: impossible.`],
                [`$3-2p$`, true, R`$3-2X_1$ has mean $3-2p$.`],
              ]);
              return { multi: s.multi, why: [R`$\E_p[T]=\sum_xT(x)\,p^{s}(1-p)^{${n}-s}$ with $s=\sum x_i$. It is a polynomial in $p$ of degree at most $${n}$.`, ...s.why] };
            })(),
          };
        },
        (r) => {
          const k = r.int(2, 6), T = r.pick([
            [R`$N(0,${k * k})$`, "2/pi", R`f(0)=\frac1{${k}\sqrt{2\pi}}`, R`${k * k}`, R`\frac2\pi\approx0.64`, 4 * (bell(0) / k) ** 2 * num.int((z) => z * z * k * k * bell(z), -12, 12)],
            [R`the Laplace distribution $f(x)=\frac1{${2 * k}}e^{-|x|/${k}}$`, 2, R`f(0)=\frac1{${2 * k}}`, R`${2 * k * k}`, "2", (4 / (4 * k * k)) * 2 * num.int((x) => (x * x * Math.exp(-x / k)) / 2 / k, 0, 60 * k, 8000)],
            [R`uniform on $(-${k},${k})$`, "1/3", R`f(0)=\frac1{${2 * k}}`, R`\frac{${2 * k}^2}{12}=${F(k * k, 3)}`, R`\frac13`, (4 / (4 * k * k)) * num.int((x) => (x * x) / 2 / k, -k, k)],
            [R`the density $f(x)=\frac{${k}-|x|}{${k * k}}$ on $(-${k},${k})$`, "2/3", R`f(0)=\frac1{${k}}`, F(k * k, 6), R`\frac23`, (4 / k / k) * 2 * num.int((x) => (x * x * (k - x)) / k / k, 0, k)],
          ]);
          return { lv: 3, q: R`For large $n$ the sample median has variance about $\frac1{4nf(m)^2}$, where $m$ is the true median. For data from ${T[0]}, find the limit of $\frac{\Var(\bar X)}{\Var(\text{sample median})}$.`, a: T[1], form: "any", v: T[5], hint: R`The ratio is $4f(m)^2\sigma^2$.`, why: [R`The ratio is $\frac{\sigma^2/n}{1/(4nf(0)^2)}=4f(0)^2\sigma^2$.`, R`$${T[2]}$ and $\sigma^2=${T[3]}$.`, R`Ratio: $${T[4]}$. ${T[1] === 2 ? "The median is twice as efficient as the mean here." : "It is below $1$, so the mean is better here."}`] };
        },
        {
          lv: 2, q: R`For a sample from the uniform distribution on $(0,\theta)$, $T=\frac{n+1}n\max X_i$ is unbiased with variance $\frac{\theta^2}{n(n+2)}$. Formally “$nI(\theta)=\frac n{\theta^2}$” would give the bound $\frac{\theta^2}n$. What is going on?`,
          mc: [R`The support depends on $\theta$, so the Cramér-Rao theorem does not apply`, R`$T$ must be biased after all, because no unbiased estimator can beat the bound`, R`The bound holds only as $n\to\infty$, and here $n$ is finite`, R`The bound applies only to estimators that are functions of $\bar X$`],
          hint: R`Which step in the proof of the bound moves $\frac{d}{d\theta}$ through an integral?`,
          why: [R`The proof uses $\int\frac{\partial f}{\partial\theta}dx=\frac{d}{d\theta}\int f\,dx=0$. With limits that depend on $\theta$ this fails: here $\frac{\partial}{\partial\theta}\ln f=-\frac1\theta$, whose mean isn't $0$.`, R`So there is no contradiction. The maximum has an error of order $\frac1n$, better than the usual $\frac1{\sqrt n}$.`],
        },
        {
          lv: 3, q: R`$T$ is unbiased for $\psi(\theta)$ based on data with density $f(x;\theta)$, and derivatives may be moved through integrals. Order the proof of the Cramér-Rao inequality.`,
          order: [R`Define the score $U=\frac{\partial}{\partial\theta}\ln f(X;\theta)=\frac{\partial f/\partial\theta}{f}$.`, R`Differentiating $\int f\,dx=1$ shows $\E[U]=0$.`, R`Differentiating $\int T(x)f(x;\theta)\,dx=\psi(\theta)$ gives $\E[TU]=\psi'(\theta)$. Since $\E[U]=0$, this says $\Cov(T,U)=\psi'(\theta)$.`, R`By Cauchy-Schwarz, $\psi'(\theta)^2=\Cov(T,U)^2\le\Var(T)\Var(U)$.`, R`$\Var(U)=\E[U^2]$ is the Fisher information of the data, so dividing by it gives the bound.`],
          hint: R`The inequality is Cauchy-Schwarz for $T$ and the score.`, why: [R`The covariance needs $\E[U]=0$, so that comes first. Cauchy-Schwarz needs the covariance.`, R`Equality holds only if $T$ is a linear function of the score. This is what happens for the natural statistic of an exponential family.`],
        },
        {
          lv: 2, q: R`$T_n$ is an estimator of $\theta$ with finite variance. Prove: if the bias of $T_n$ and $\Var_\theta(T_n)$ both tend to $0$ as $n\to\infty$ for every $\theta$, then $T_n$ is consistent.`,
          proof: { model: [R`Let $b_n=\E_\theta[T_n]-\theta$. Writing $T_n-\theta=(T_n-\E_\theta[T_n])+b_n$ and squaring, the cross term has mean $0$, so $\E_\theta[(T_n-\theta)^2]=\Var_\theta(T_n)+b_n^2$.`, R`By assumption the right side tends to $0$.`, R`Let $\varepsilon>0$. By Markov's inequality for the nonnegative variable $(T_n-\theta)^2$: $\P_\theta(|T_n-\theta|\ge\varepsilon)=\P_\theta((T_n-\theta)^2\ge\varepsilon^2)\le\frac{\E_\theta[(T_n-\theta)^2]}{\varepsilon^2}\to0$.`, R`So $T_n\to\theta$ in probability for every $\theta$, which is consistency.`], rubric: [R`Uses (and justifies) $\text{MSE}=\Var+\text{bias}^2$`, R`Applies Markov's inequality to $(T_n-\theta)^2$ (Chebyshev around $\theta$, not around $\E[T_n]$)`, R`States the conclusion as convergence in probability for every $\theta$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    suff: {
      guide: {
        ideas: [
          R`$T$ is **sufficient** if the distribution of the data given $T$ doesn't depend on $\theta$. **Factorization**: this holds iff $f(x;\theta)=g(T(x),\theta)\,h(x)$. $T$ is **minimal** if it is a function of every sufficient statistic.`,
          R`**Exponential family**: $f(x;\theta)=h(x)\exp\left(\sum_{j=1}^k\eta_j(\theta)T_j(x)-A(\theta)\right)$, support free of $\theta$. For a sample, $\left(\sum_iT_1(x_i),\dots,\sum_iT_k(x_i)\right)$ is sufficient.`,
          R`$T$ is **complete** if $\E_\theta[g(T)]=0$ for all $\theta$ forces $g(T)=0$ almost surely. In an exponential family the statistic is complete if the natural parameters $(\eta_1,\dots,\eta_k)$ range over a set that contains an open set of $\R^k$.`,
          R`**Rao-Blackwell**: $\E[W\mid T]$ has the same mean as $W$ and no larger variance. **Lehmann-Scheffé**: if $T$ is complete and sufficient, an unbiased function of $T$ is the unique UMVU estimator.`,
          R`**Basu**: a complete sufficient statistic is independent of every **ancillary** statistic (one whose distribution is free of $\theta$).`,
        ],
        approach: [
          R`Write the joint density of the sample, indicators included, and collect everything that mixes $x$ with $\theta$.`,
          R`To find a UMVU estimator: either guess an unbiased function of the complete sufficient $T$, or condition a crude unbiased estimator on $T$.`,
          R`To disprove completeness, find a nonconstant function of $T$ whose mean is free of $\theta$.`,
          R`Minimality: $T$ is minimal sufficient if $\frac{f(x;\theta)}{f(y;\theta)}$ is free of $\theta$ exactly when $T(x)=T(y)$.`,
        ],
        ex: {
          q: R`$X_i$ are i.i.d. Poisson with mean $\lambda$, $n\ge2$. Find the UMVU estimator of $e^{-\lambda}=\P(X_1=0)$.`,
          s: [R`$T=\sum X_i$ is complete and sufficient (exponential family with $\eta=\ln\lambda$ ranging over $\R$).`, R`$W=1$ if $X_1=0$, else $W=0$, is unbiased.`, R`Given $T=t$, $X_1$ is Binomial$(t,\frac1n)$, so $\E[W\mid T=t]=\left(1-\frac1n\right)^t$.`, R`It is unbiased and a function of $T$, so it is UMVU by Lehmann-Scheffé.`],
          a: R`$\left(1-\frac1n\right)^{\sum X_i}$`,
        },
        traps: [
          R`Sufficient does not imply complete. For uniform on $(\theta,\theta+1)$, $(X_{(1)},X_{(n)})$ is minimal sufficient, but the range is ancillary.`,
          R`For uniform families don't forget the indicator: $\prod\mathbf 1[x_i\le\theta]=\mathbf 1[x_{(n)}\le\theta]$ is where the data enter.`,
          R`Rao-Blackwell needs a **sufficient** $T$. Otherwise $\E[W\mid T]$ may depend on $\theta$ and is no estimator.`,
        ],
      },
      qs: [
        (r) => {
          const S = { s: R`$\sum X_i$`, q: R`$\sum X_i^2$`, l: R`$\sum\ln X_i$`, M: R`$\max X_i$`, m: R`$\min X_i$`, a: R`$\sum|X_i|$`, i: R`$\sum\frac1{X_i}$` };
          const [d, k, w] = r.pick([
            [R`Poisson with mean $\theta$`, "s", R`\prod\frac{\theta^{x_i}e^{-\theta}}{x_i!}=\theta^{\sum x_i}e^{-n\theta}\cdot\prod\frac1{x_i!}`],
            [R`$N(\theta,1)$`, "s", R`\prod f\propto e^{\theta\sum x_i-n\theta^2/2}\cdot e^{-\sum x_i^2/2}`],
            [R`$N(0,\theta)$`, "q", R`\prod f=(2\pi\theta)^{-n/2}e^{-\sum x_i^2/(2\theta)}`],
            [R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$`, "l", R`\prod f=\theta^n e^{(\theta-1)\sum\ln x_i}`],
            [R`uniform on $(0,\theta)$`, "M", R`\prod f=\theta^{-n}\,\mathbf 1[\max x_i<\theta]\cdot\mathbf 1[\min x_i>0]`],
            [R`$f(x;\theta)=e^{-(x-\theta)}$ for $x>\theta$`, "m", R`\prod f=e^{n\theta}\,\mathbf 1[\min x_i>\theta]\cdot e^{-\sum x_i}`],
            [R`$f(x;\theta)=\frac1{2\theta}e^{-|x|/\theta}$ on $\R$`, "a", R`\prod f=(2\theta)^{-n}e^{-\sum|x_i|/\theta}`],
            [R`$f(x;\theta)=\frac{\theta}{x^2}e^{-\theta/x}$ for $x>0$`, "i", R`\prod f=\theta^n e^{-\theta\sum1/x_i}\cdot\prod x_i^{-2}`],
          ]);
          return { q: R`$X_1,\dots,X_n$ ($n\ge2$) are i.i.d. Model: ${d}. Which statistic is sufficient for $\theta$?`, mc: [S[k], ...r.sample([..."sqlMmi"].filter((x) => x !== k && (/x>0|on \$\(0,1|uniform/.test(d) || !"li".includes(x))), 3).map((x) => S[x])], hint: R`Write the joint density and see which function of the data multiplies or meets $\theta$.`, why: [R`Joint density: $${w}$.`, R`By the factorization theorem ${S[k]} is sufficient. The joint density can't be factored through any of the other options.`] };
        },
        (r) => {
          const n = r.int(3, 6), t = r.int(2, n - 1 > 2 ? n - 1 : 2), ty = r.int(0, 1), u = r.int(2, 5), k = r.int(0, 2);
          if (ty) return { q: R`$X_1,\dots,X_{${n}}$ are i.i.d. Bernoulli with unknown $p\in(0,1)$. Find $\P\left(X_1=1\mid\sum X_i=${t}\right)$.`, a: fr(t, n), v: (() => { let a = 0, b = 0; const p = 0.37; for (let s = 0; s < 1 << n; s++) { const c = range(0, n - 1).filter((i) => (s >> i) & 1).length; if (c === t) { const w = p ** c * (1 - p) ** (n - c); b += w; if (s & 1) a += w; } } return a / b; })(), hint: R`Given the total, all arrangements of the successes are equally likely.`, why: [R`Every sequence with $${t}$ successes has the same probability $p^{${t}}(1-p)^{${n - t}}$, so given the total all $\binom{${n}}{${t}}$ sequences are equally likely.`.replace("^{1}$", "$"), R`A share $\frac{${t}}{${n}}$ of them has a success in place $1$${f.gcd(t, n) > 1 ? ": $" + F(t, n) + "$" : ""}.`, R`The answer is free of $p$. That is what sufficiency of $\sum X_i$ means.`] };
          const A = fr(C(u, Math.min(k, u)) * (n - 1) ** (u - Math.min(k, u)), n ** u), kk = Math.min(k, u);
          return { q: R`$X_1,\dots,X_{${n}}$ are i.i.d. Poisson with unknown mean $\lambda$. Find $\P\left(X_1=${kk}\mid\sum X_i=${u}\right)$.`, a: A, v: (pmfPoi(0.7, kk) * pmfPoi(0.7 * (n - 1), u - kk)) / pmfPoi(0.7 * n, u), hint: R`Given the total $${u}$, each event belongs to $X_1$ with probability $\frac1{${n}}$.`, why: [R`$\P=\frac{\P(X_1=${kk})\,\P(X_2+\dots+X_{${n}}=${u - kk})}{\P(\sum X_i=${u})}$, where the sums are Poisson with means $${n - 1}\lambda$ and $${n}\lambda$.`, R`All factors with $\lambda$ cancel: $\binom{${u}}{${kk}}\left(\frac1{${n}}\right)^{${kk}}\left(\frac{${n - 1}}{${n}}\right)^{${u - kk}}=${tx(A)}$.`, R`The answer is free of $\lambda$. That is what sufficiency of $\sum X_i$ means.`] };
        },
        (r) => ({
          lv: 2, q: R`Which are exponential families (in the parameter $\theta$, over its natural range)?`, hint: R`The support must not depend on $\theta$, and $\ln f$ must be a finite sum of (function of $\theta$)$\times$(function of $x$), plus separate terms.`,
          ...some(r, [
            [R`Poisson with mean $\theta$`, true, R`Poisson: $\ln f=x\ln\theta-\theta-\ln x!$, so $\eta=\ln\theta$ and $T=x$.`],
            [R`Uniform on $(0,\theta)$`, false, R`Uniform on $(0,\theta)$: the support depends on $\theta$.`],
            [R`$N(\theta,1)$`, true, R`$N(\theta,1)$: $\ln f=\theta x-\frac{\theta^2}2-\frac{x^2}2-\frac12\ln2\pi$.`],
            [R`$N(\theta,\theta^2)$, $\theta>0$`, true, R`$N(\theta,\theta^2)$: $\ln f=-\frac{x^2}{2\theta^2}+\frac x\theta-\ln\theta+c$ has two terms with $T=(x^2,x)$. It is a *curved* exponential family.`],
            [R`Cauchy with centre $\theta$`, false, R`Cauchy: $\ln(1+(x-\theta)^2)$ can't be written as a finite sum of products.`],
            [R`Laplace with centre $\theta$: $f=\frac12e^{-|x-\theta|}$`, false, R`$|x-\theta|$ doesn't split into finitely many products of a function of $x$ and one of $\theta$.`],
            [R`Laplace with centre $0$ and scale $\theta$: $f=\frac1{2\theta}e^{-|x|/\theta}$`, true, R`With a fixed centre, $\ln f=-\frac1\theta|x|-\ln2\theta$, so $T=|x|$.`],
            [R`Shifted exponential $e^{-(x-\theta)}$ for $x>\theta$`, false, R`Shifted exponential: the support $(\theta,\infty)$ depends on $\theta$.`],
            [R`Binomial with $10$ trials and success probability $\theta$`, true, R`Binomial with fixed $n$: $\ln f=x\ln\frac\theta{1-\theta}+10\ln(1-\theta)+\ln\binom{10}x$.`],
            [R`$f=\theta x^{\theta-1}$ on $(0,1)$`, true, R`$\ln f=(\theta-1)\ln x+\ln\theta$, so $T=\ln x$.`],
          ]),
        }),
        (r) => {
          const k = r.int(2, 6), T = r.pick([
            [R`${k}\ln(1+e^w)`, [`${k}*e^w/(1+e^w)`, `${k}*e^w/(1+e^w)^2`], (t) => k * Math.log(1 + Math.exp(t)), R`\frac{${k}e^w}{1+e^w}`, R`\frac{${k}e^w}{(1+e^w)^2}`, [0.4, 1.2]],
            [R`${k}e^w`, [`${k}*e^w`, `${k}*e^w`], (t) => k * Math.exp(t), R`${k}e^w`, R`${k}e^w`, [0.4, 1.2]],
            [R`-${k}\ln(-w)`, [`-${k}/w`, `${k}/w^2`], (t) => -k * Math.log(-t), R`-\frac{${k}}w`, R`\frac{${k}}{w^2}`, [-0.5, -2]],
            [R`\frac{${k}w^2}2`, [`${k}*w`, `${k}`], (t) => (k * t * t) / 2, R`${k}w`, `${k}`, [0.4, 1.2]],
            [R`-${k}\ln(1-e^w)`, [`${k}*e^w/(1-e^w)`, `${k}*e^w/(1-e^w)^2`], (t) => -k * Math.log(1 - Math.exp(t)), R`\frac{${k}e^w}{1-e^w}`, R`\frac{${k}e^w}{(1-e^w)^2}`, [-0.4, -1.5]],
          ]);
          return { lv: 2, q: R`$X$ has density $h(x)\,e^{w T(x)-A(w)}$ with $A(w)=${T[0]}$. Find the mean and variance of $T(X)$.`, a: T[1], labels: [R`\E[T]`, R`\Var(T)`], form: "any", v: T[5].every((t) => near(MQ.val(T[1][0], { w: t }), num.d(T[2], t), 1e-5) && near(MQ.val(T[1][1], { w: t }), num.d((u) => num.d(T[2], u), t), 1e-4)), hint: R`$\int h\,e^{w T}dx=e^{A(w)}$. Differentiate in $w$.`, why: [R`Differentiating $\int h(x)e^{w T(x)-A(w)}dx=1$ gives $\E[T]=A'(w)$. A second derivative gives $\Var(T)=A''(w)$.`, R`$A'(w)=${T[3]}$.`, R`$A''(w)=${T[4]}$.`] };
        },
        (r) => {
          const n = r.int(3, 8), ok = (g, w, psi, pts) => pts.every((t) => near(g(t), psi(t), 1e-4));
          const val = (e, n_, t) => MQ.val(e, { n: n_, t });
          const T = r.pick([
            [R`Poisson with mean $\lambda$, and $t=\sum x_i$`, R`\lambda^2`, "t(t-1)/n^2", [0.5, 1.3], (e, l) => num.sum((t) => val(e, n, t) * pmfPoi(n * l, t), 0, 120), (l) => l * l, R`$T\sim$ Poisson$(n\lambda)$, so $\E[T(T-1)]=(n\lambda)^2$.`, R`\frac{t(t-1)}{n^2}`],
            [R`Bernoulli with parameter $p$ ($n\ge2$), and $t=\sum x_i$`, R`p(1-p)`, "t(n-t)/(n(n-1))", [0.3, 0.6], (e, p) => num.sum((t) => val(e, n, t) * pmfBin(n, p, t), 0, n), (p) => p * (1 - p), R`$\E[T(n-T)]=n\cdot np-(np(1-p)+n^2p^2)=n(n-1)p(1-p)$.`, R`\frac{t(n-t)}{n(n-1)}`],
            [R`Bernoulli with parameter $p$ ($n\ge2$), and $t=\sum x_i$`, R`p^2`, "t(t-1)/(n(n-1))", [0.3, 0.6], (e, p) => num.sum((t) => val(e, n, t) * pmfBin(n, p, t), 0, n), (p) => p * p, R`$\E[T(T-1)]=n(n-1)p^2$ for a binomial variable.`, R`\frac{t(t-1)}{n(n-1)}`],
            [R`uniform on $(0,\theta)$, and $t=\max x_i$`, R`\theta`, "(n+1)t/n", [0.7, 2], (e, h) => num.int((t) => (val(e, n, t) * n * t ** (n - 1)) / h ** n, 0, h, 100), (h) => h, R`The maximum has density $\frac{nt^{n-1}}{\theta^n}$, so $\E[T]=\frac n{n+1}\theta$.`, R`\frac{n+1}nt`],
            [R`uniform on $(0,\theta)$, and $t=\max x_i$`, R`\theta^2`, "(n+2)t^2/n", [0.7, 2], (e, h) => num.int((t) => (val(e, n, t) * n * t ** (n - 1)) / h ** n, 0, h, 100), (h) => h * h, R`The maximum has density $\frac{nt^{n-1}}{\theta^n}$, so $\E[T^2]=\frac n{n+2}\theta^2$.`, R`\frac{n+2}nt^2`],
            [R`exponential with mean $\theta$, and $t=\sum x_i$`, R`\theta^2`, "t^2/(n(n+1))", [0.7, 2], (e, h) => num.int((t) => (val(e, n, t) * t ** (n - 1) * Math.exp(-t / h)) / h ** n / f.fact(n - 1), 0, 90 * h, 4000), (h) => h * h, R`$T$ is Gamma with $\E[T]=n\theta$, $\Var(T)=n\theta^2$, so $\E[T^2]=n(n+1)\theta^2$.`, R`\frac{t^2}{n(n+1)}`],
            [R`exponential with rate $\lambda$ ($n\ge3$), and $t=\sum x_i$`, R`\lambda`, "(n-1)/t", [0.7, 2], (e, l) => num.int((t) => (val(e, n, t) * t ** (n - 1) * Math.exp(-t * l) * l ** n) / f.fact(n - 1), 0, 90 / l, 4000), (l) => l, R`$T$ is Gamma$(n,\lambda)$, so $\E\left[\frac1T\right]=\frac\lambda{n-1}$.`, R`\frac{n-1}t`],
          ]);
          return { lv: 3, q: R`$X_1,\dots,X_n$ are i.i.d. ${T[0]}. Find the UMVU estimate of $${T[1]}$ in terms of $n$ and $t$.`, a: T[2], form: "any", v: T[3].every((x) => near(T[4](T[2], x), T[5](x), 1e-3)), hint: R`$T$ is complete and sufficient. Find a function of $T$ with the right mean.`, why: [R`$T$ is complete and sufficient, so any unbiased function of $T$ is UMVU (Lehmann-Scheffé).`, T[6], R`Correct the factor: $${T[7]}$ is unbiased for $${T[1]}$.`] };
        },
        (r) => {
          const n = r.pick([4, 5, 8, 10]), t = r.int(2, 4), k = r.int(0, 2);
          const q = [[R`\P(X_1=0)=e^{-\lambda}`, [(n - 1) ** t, n ** t], R`\left(1-\frac1n\right)^t`, 0], [R`\P(X_1=1)=\lambda e^{-\lambda}`, [t * (n - 1) ** (t - 1), n ** t], R`t\cdot\frac1n\left(1-\frac1n\right)^{t-1}`, 1], [R`\P(X_1\le1)=(1+\lambda)e^{-\lambda}`, [(n - 1) ** t + t * (n - 1) ** (t - 1), n ** t], R`\left(1-\frac1n\right)^t+\frac tn\left(1-\frac1n\right)^{t-1}`, 2]][k];
          return { lv: 3, q: R`A Poisson sample of size $${n}$ has $\sum x_i=${t}$. Find the value of the UMVU estimator of $${q[0]}$.`, a: fr(...q[1]), v: (() => { const l = 1.1, pr = (j) => (pmfPoi(l, j) * pmfPoi(l * (n - 1), t - j)) / pmfPoi(l * n, t); return k === 0 ? pr(0) : k === 1 ? pr(1) : pr(0) + pr(1); })(), hint: R`Rao-Blackwell: condition the indicator of the event on $T=\sum X_i$.`, why: [R`The indicator of the event is unbiased. Condition it on the complete sufficient statistic $T$.`, R`Given $T=t$, $X_1\sim$ Binomial$(t,\frac1n)$, so the estimator is $${q[2]}$.`, R`With $n=${n}$ and $t=${t}$ this is $${F(...q[1])}$. (The MLE, $${["e^{-m}", "me^{-m}", "(1+m)e^{-m}"][k]}$ at $m=${F(t, n)}$, gives $${d4([Math.exp(-t / n), (t / n) * Math.exp(-t / n), (1 + t / n) * Math.exp(-t / n)][k])}$.)`] };
        },
        (r) => ({
          lv: 3, q: R`Which statistics $T$ are complete for the given family?`, hint: R`To disprove completeness, find a function $g(T)$ that isn't $0$ but has mean $0$ for every parameter.`,
          ...some(r, [
            [R`One observation from $N(0,\sigma^2)$, $\sigma>0$: $T=X$`, false, R`For $N(0,\sigma^2)$, $\E[X]=0$ for all $\sigma$, so $g(T)=T$ shows that $X$ isn't complete.`],
            [R`One observation from $N(0,\sigma^2)$, $\sigma>0$: $T=X^2$`, true, R`For $N(0,\sigma^2)$, $X^2$ is the natural statistic of a one-parameter exponential family with $\eta=-\frac1{2\sigma^2}$ filling $(-\infty,0)$: complete.`],
            [R`Two Poisson observations with mean $\lambda>0$: $T=(X_1,X_2)$`, false, R`$\E[X_1-X_2]=0$ for all $\lambda$, so $(X_1,X_2)$ isn't complete.`],
            [R`Poisson sample with mean $\lambda>0$: $T=\sum X_i$`, true, R`$\sum X_i$ is the natural statistic of an exponential family with $\eta=\ln\lambda$ filling $\R$: complete.`],
            [R`Sample from uniform on $(0,\theta)$, $\theta>0$: $T=\max X_i$`, true, R`$\int_0^\theta g(t)t^{n-1}dt=0$ for all $\theta$ forces $g=0$ almost everywhere, by differentiating in $\theta$: complete.`],
            [R`Sample of size $n\ge2$ from uniform on $(\theta,\theta+1)$: $T=(\min X_i,\max X_i)$`, false, R`The range minus its mean, $\max-\min-\frac{n-1}{n+1}$, has mean $0$ for every $\theta$: not complete.`],
            [R`One observation from uniform on $(-\theta,\theta)$, $\theta>0$: $T=X$`, false, R`For uniform on $(-\theta,\theta)$, $\E[X]=0$ for every $\theta$ by symmetry: $X$ isn't complete.`],
            [R`Sample of size $n\ge2$ from $N(\mu,\sigma^2)$, both unknown: $T=(\bar X,S^2)$`, true, R`The natural parameters $\left(\frac\mu{\sigma^2},-\frac1{2\sigma^2}\right)$ fill an open half-plane, so $(\bar X,S^2)$ is complete.`],
            [R`Sample of size $n\ge2$ from $N(\theta,\theta^2)$, $\theta>0$: $T=(\bar X,S^2)$`, false, R`For $N(\theta,\theta^2)$, $\frac{n}{n+1}\bar X^2-S^2$ has mean $\frac n{n+1}\left(\theta^2+\frac{\theta^2}n\right)-\theta^2=0$ for all $\theta$: not complete.`],
          ]),
        }),
        (r) => ({
          lv: 2, q: R`$X_1,\dots,X_n$ ($n\ge3$) is a sample from the family named in each option. Which statistics are ancillary?`, hint: R`Write $X_i=\theta+Z_i$ or $X_i=\theta Z_i$ with $Z_i$ free of $\theta$. Does $\theta$ cancel?`,
          ...some(r, [
            [R`$N(\theta,1)$: $\ S^2$`, true, R`$S^2$ uses only differences $X_i-\bar X=Z_i-\bar Z$, so in $N(\theta,1)$ the location $\theta$ cancels: ancillary.`],
            [R`$N(0,\theta)$: $\ S^2$`, false, R`In $N(0,\theta)$, $\E[S^2]=\theta$ depends on $\theta$: not ancillary.`],
            [R`Uniform on $(\theta,\theta+1)$: $\ \max X_i-\min X_i$`, true, R`The range of $\theta+U_i$ equals the range of the $U_i$: ancillary.`],
            [R`Uniform on $(0,\theta)$: $\ \max X_i-\min X_i$`, false, R`For uniform on $(0,\theta)$ the range is $\theta$ times the range of standard uniforms: not ancillary.`],
            [R`Uniform on $(0,\theta)$: $\ \frac{\min X_i}{\max X_i}$`, true, R`In the ratio of minimum to maximum the scale $\theta$ cancels: ancillary.`],
            [R`Exponential with mean $\theta$: $\ \frac{X_1}{\sum X_i}$`, true, R`With $X_i=\theta Z_i$, the scale cancels in $\frac{X_1}{\sum X_i}$: ancillary.`],
            [R`Exponential with mean $\theta$: $\ \min X_i$`, false, R`The minimum of exponentials is exponential with mean $\frac\theta n$: not ancillary.`],
            [R`$N(\theta,1)$: $\ \frac{X_1}{X_2}$`, false, R`In $\frac{\theta+Z_1}{\theta+Z_2}$ a location doesn't cancel. For large $\theta$ the ratio is close to $1$: not ancillary.`],
            [R`$N(0,\theta)$: $\ \frac{X_1}{X_2}$`, true, R`For $N(0,\theta)$ write $X_i=\sqrt\theta Z_i$. The ratio is $\frac{Z_1}{Z_2}$, a Cauchy variable: ancillary.`],
          ]),
        }),
        (r) => {
          const n = r.int(3, 9), T = r.pick([
            [R`uniform on $(0,\theta)$`, R`\frac{\min X_i}{\max X_i}`, fr(1, n), R`$\max X_i$`, R`The ratio $R$ is ancillary, so it is independent of $M=\max X_i$ and $\E[\min X_i]=\E[R\,M]=\E[R]\,\E[M]$.`, R`$\E[R]=\frac{\theta/${n + 1}}{${n}\theta/${n + 1}}=\frac1{${n}}$.`, () => num.int((u) => u * (n - 1) * (1 - u) ** (n - 2), 0, 1)],
            [R`exponential with mean $\theta$`, R`\left(\frac{X_1}{\sum X_i}\right)^2`, fr(2, n * (n + 1)), R`$\sum X_i$`, R`The fraction $R=\frac{X_1}{\sum X_i}$ is ancillary, so it is independent of $T=\sum X_i$ and $\E[X_1^2]=\E[R^2]\,\E[T^2]$.`, R`$\E[X_1^2]=2\theta^2$ and $\E[T^2]=${n}\theta^2+${n}^2\theta^2=${n * (n + 1)}\theta^2$, so $\E[R^2]=${F(2, n * (n + 1))}$.`, () => num.int((u) => u * u * (n - 1) * (1 - u) ** (n - 2), 0, 1)],
            [R`uniform on $(0,\theta)$`, R`\frac{\sum X_i}{\max X_i}`, fr(n + 1, 2), R`$\max X_i$`, R`The ratio $R$ is ancillary, so it is independent of $M=\max X_i$ and $\E\left[\sum X_i\right]=\E[R]\,\E[M]$.`, R`$\E[R]=\frac{${n}\theta/2}{${n}\theta/${n + 1}}=${F(n + 1, 2)}$.`, () => 1 + (n - 1) * num.int((u) => u, 0, 1)],
          ]);
          return { lv: 3, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. ${T[0]}. Use Basu's theorem to find $\E\left[${T[1]}\right]$.`, a: T[2], v: T[6](), hint: R`The scale $\theta$ cancels in the ratio. ${T[3]} is complete and sufficient.`, why: [R`${T[3]} is complete and sufficient for $\theta$.`, T[4], T[5]] };
        },
        {
          lv: 2, q: R`$X_1,\dots,X_n$ ($n\ge3$) is a sample from the Cauchy density $\frac1{\pi(1+(x-\theta)^2)}$. What is a minimal sufficient statistic for $\theta$?`,
          mc: [R`The order statistics $(X_{(1)},\dots,X_{(n)})$`, R`The sample median`, R`$(\sum X_i,\sum X_i^2)$`, R`$\bar X$`], hint: R`When is $\prod\frac{1+(y_i-\theta)^2}{1+(x_i-\theta)^2}$ free of $\theta$?`,
          why: [R`The ratio is a quotient of two polynomials in $\theta$ with the same leading coefficient. It is constant only if both have the same roots $x_j\pm i$ and $y_j\pm i$.`, R`So it is free of $\theta$ exactly when $y$ is a rearrangement of $x$, that is, when the order statistics agree.`, R`Outside exponential families there is often no real data reduction beyond forgetting the order.`],
        },
        {
          lv: 3, q: R`$X_1,X_2$ are uniform on $(\theta-\frac12,\theta+\frac12)$. Claim: “$M=\frac{X_{(1)}+X_{(2)}}2$ is UMVU for $\theta$ by Lehmann-Scheffé.” Which step of the argument is not justified?`,
          mc: [R`$(X_{(1)},X_{(2)})$ is sufficient, by the factorization theorem.`, R`$M$ is unbiased, by symmetry about $\theta$.`, R`$M$ is a function of the sufficient statistic.`, R`Since it is sufficient, $(X_{(1)},X_{(2)})$ is also complete, so Lehmann-Scheffé applies.`], keep: true, ans: 3, hint: R`Is there a function of the pair whose mean doesn't depend on $\theta$?`,
          why: [R`The joint density is $\mathbf 1[x_{(2)}-\frac12<\theta<x_{(1)}+\frac12]$, so sufficiency is fine, and so are the steps about unbiasedness.`, R`The range $X_{(2)}-X_{(1)}$ is ancillary with mean $\frac13$, so $g=X_{(2)}-X_{(1)}-\frac13$ has mean $0$ for all $\theta$ without being $0$. The pair isn't complete.`],
        },
        {
          lv: 3, q: R`$T$ is complete and sufficient, and $\phi(T)$ is unbiased for $\psi(\theta)$ with finite variance. Order the proof that $\phi(T)$ is UMVU.`,
          order: [R`Let $W$ be any unbiased estimator of $\psi(\theta)$ with finite variance.`, R`Define $\phi_W(T)=\E[W\mid T]$. Because $T$ is sufficient, this does not depend on $\theta$, so it is an estimator.`, R`By Rao-Blackwell, $\phi_W(T)$ is also unbiased, and $\Var_\theta(\phi_W(T))\le\Var_\theta(W)$.`, R`So $\phi_W(T)$ and $\phi(T)$ are both unbiased, and $\E_\theta[\phi_W(T)-\phi(T)]=0$ for all $\theta$.`, R`By completeness this forces $\phi_W(T)=\phi(T)$ almost surely.`, R`Hence $\Var_\theta(\phi(T))=\Var_\theta(\phi_W(T))\le\Var_\theta(W)$ for every $\theta$.`],
          hint: R`Start with an arbitrary competitor and improve it.`, why: [R`Sufficiency makes the conditional expectation a legitimate estimator. Rao-Blackwell compares variances.`, R`Completeness then says that every competitor is improved to the *same* estimator $\phi(T)$. This also gives uniqueness.`],
        },
        {
          lv: 3, q: R`$T$ is sufficient for $\theta$ and $W$ is an unbiased estimator of $\psi(\theta)$ with finite variance. Prove the Rao-Blackwell theorem: $\phi(T)=\E[W\mid T]$ is an estimator, it is unbiased, and $\Var_\theta(\phi(T))\le\Var_\theta(W)$ for all $\theta$.`,
          proof: { model: [R`Since $T$ is sufficient, the conditional distribution of the data given $T$ is free of $\theta$. $W$ is a function of the data, so $\E[W\mid T]$ is free of $\theta$ and can be computed from the data: it is an estimator.`, R`By the law of total expectation $\E_\theta[\phi(T)]=\E_\theta[\E[W\mid T]]=\E_\theta[W]=\psi(\theta)$.`, R`By the law of total variance $\Var_\theta(W)=\E_\theta[\Var(W\mid T)]+\Var_\theta(\E[W\mid T])$.`, R`The first term is $\ge0$, so $\Var_\theta(W)\ge\Var_\theta(\phi(T))$.`], rubric: [R`Says explicitly where sufficiency is used ($\phi(T)$ doesn't involve $\theta$)`, R`Gets unbiasedness from the law of total expectation`, R`Gets the inequality from the law of total variance (or conditional Jensen)`] },
        },
        {
          lv: 3, q: R`$T$ is the maximum of a sample of size $n$ from the uniform distribution on $(0,\theta)$, $\theta>0$. Prove: if $g$ is continuous on $(0,\infty)$ and bounded near $0$, and $\E_\theta[g(T)]=0$ for all $\theta>0$, then $g=0$.`,
          proof: { model: [R`For $0<t<\theta$, $\P_\theta(T\le t)=\left(\frac t\theta\right)^n$, so $T$ has density $\frac{nt^{n-1}}{\theta^n}$ on $(0,\theta)$.`, R`The assumption says $\frac n{\theta^n}\int_0^\theta g(t)t^{n-1}dt=0$, hence $H(\theta)=\int_0^\theta g(t)t^{n-1}dt=0$ for all $\theta>0$.`, R`$g(t)t^{n-1}$ is continuous on $(0,\infty)$, so by the Fundamental Theorem of Calculus $H'(\theta)=g(\theta)\theta^{n-1}$. Since $H$ is constantly $0$, $g(\theta)\theta^{n-1}=0$.`, R`Dividing by $\theta^{n-1}>0$ gives $g(\theta)=0$ for every $\theta>0$.`], rubric: [R`Finds the density of the maximum`, R`Reduces to $\int_0^\theta g(t)t^{n-1}dt=0$ for **all** $\theta$`, R`Differentiates with respect to $\theta$ using the Fundamental Theorem and concludes $g=0$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    ci: {
      guide: {
        ideas: [
          R`A $1-\alpha$ **confidence interval** is a random interval $[L(X),U(X)]$ with $\P_\theta(L\le\theta\le U)\ge1-\alpha$ for every $\theta$. The probability refers to the procedure, not to $\theta$.`,
          R`**Pivot**: a function $Q(X,\theta)$ whose distribution is known and free of all unknown parameters. Write $\P(a\le Q\le b)=1-\alpha$ and solve for $\theta$.`,
          R`**Normal data**: mean with known $\sigma$: $\bar x\pm z\frac\sigma{\sqrt n}$. Unknown $\sigma$: $\bar x\pm t_{n-1}\frac s{\sqrt n}$. Variance: $\left[\frac{(n-1)s^2}{b},\frac{(n-1)s^2}{a}\right]$ with $\chi^2_{n-1}$ quantiles $a<b$.`,
          R`**Large samples**: $\hat\theta\pm z\cdot\frac1{\sqrt{nI(\hat\theta)}}$. For a proportion: $\hat p\pm z\sqrt{\frac{\hat p(1-\hat p)}n}$.`,
          R`**Duality**: the $\theta_0$ that a level $\alpha$ test of $H_0:\theta=\theta_0$ does not reject form a $1-\alpha$ confidence set.`,
        ],
        approach: [
          R`Ask what is known: $\sigma$ known gives $z$, $\sigma$ estimated from normal data gives $t$, a variance gives $\chi^2$.`,
          R`For other families look for a pivot: $\frac{\max X_i}\theta$ for uniform, $\frac{2\sum X_i}\theta$ for exponential with mean $\theta$.`,
          R`When you solve for $\theta$ in a denominator, the inequalities flip, so the large quantile gives the lower limit.`,
          R`Sample size: solve margin $=z\frac\sigma{\sqrt n}$ for $n$ and round up.`,
        ],
        ex: {
          q: R`Nine normal measurements have $\bar x=20$ and $s=3$. Give a $95\%$ confidence interval for $\mu$. ($t_8$ has $97.5\%$ quantile $2.306$.)`,
          s: [R`$\sigma$ is unknown, so use $\frac{\bar X-\mu}{S/\sqrt9}\sim t_8$.`, R`Margin: $2.306\cdot\frac3{\sqrt9}=2.306$.`, R`Interval: $20\pm2.306$.`],
          a: R`$[17.694,\ 22.306]$`,
        },
        traps: [
          R`“$\theta$ lies in $[1.2,3.4]$ with probability $0.95$” is wrong for a computed frequentist interval. $\theta$ is fixed, and $95\%$ of *such intervals* cover it.`,
          R`A $95\%$ interval for $\mu$ doesn't contain $95\%$ of the data.`,
          R`Four times the data halves the width.`,
        ],
        fig: fig.draw(320, 150, [P.line(160, 8, 160, 142, { c: 2, dash: true }), ...[[-12, 34], [20, 40], [-30, 36], [6, 30], [52, 38], [-18, 42], [14, 33], [-4, 37]].map(([m, h], i) => P.line(160 + m - h, 18 + i * 16, 160 + m + h, 18 + i * 16, { c: Math.abs(m) > h ? 2 : 1, w: 3 }) + P.dot(160 + m, 18 + i * 16, "", { c: Math.abs(m) > h ? 2 : 1, r: 3.4 })), P.text(176, 10, "θ", { c: 2 })], "Eight confidence intervals around a fixed parameter, one of them missing it"),
        figcap: R`Intervals from eight repeated samples. The parameter stays fixed and the intervals move. One of these misses $\theta$.`,
      },
      qs: [
        (r) => {
          const n = r.pick([9, 16, 25, 36, 64, 100]), q = Math.sqrt(n), s = r.int(2, 12), m = r.int(20, 90), [c, z] = r.pick(ZC), e = (z * s) / q;
          return { q: R`A normal population has known standard deviation $${s}$. A sample of $${n}$ has mean $${m}$. Find the $${c}\%$ confidence interval for $\mu$. ($z=${z}$)`, a: [d3(m - e), d3(m + e)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.011, v: Math.abs(2 * Phi(((d3(m + e) - m) * q) / s) - 1 - c / 100) < 2e-3, hint: R`Margin: $z\cdot\frac\sigma{\sqrt n}$.`, why: [R`Standard error: $\frac{${s}}{\sqrt{${n}}}=${d4(s / q)}$.`, R`Margin: $${z}\cdot${d4(s / q)}=${d3(e)}$.`, R`$${m}\pm${d3(e)}$ gives $[${d3(m - e)},\ ${d3(m + e)}]$.`] };
        },
        (r) => {
          const [n, df] = r.pick([[5, 4], [9, 8], [10, 9], [16, 15], [25, 24]]), s = r.int(2, 9), m = r.int(15, 80), t = T975[df], e = (t * s) / Math.sqrt(n);
          return { q: R`A sample of $${n}$ from a normal population has $\bar x=${m}$ and $s=${s}$. Find a $95\%$ confidence interval for $\mu$. Quantiles: $z_{0.975}=1.96$, $t_{${df},0.975}=${t}$, $t_{${n},0.975}=${{ 5: 2.571, 9: 2.262, 10: 2.228, 16: 2.12, 25: 2.06 }[n]}$.`, a: [d3(m - e), d3(m + e)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.011, v: Math.abs(tC(t, df) - 0.975) < 2e-4, hint: R`$\sigma$ is estimated, so use the $t$ distribution. How many degrees of freedom?`, why: [R`$\sigma$ is unknown: use $t$ with $n-1=${df}$ degrees of freedom, quantile $${t}$.`, R`Margin: $${t}\cdot\frac{${s}}{\sqrt{${n}}}=${d3(e)}$.`, R`$[${d3(m - e)},\ ${d3(m + e)}]$.`] };
        },
        (r) => {
          const n = r.pick([100, 200, 400, 500, 1000]), p = r.int(15, 85), k = (n * p) / 100, [c, z] = r.pick(ZC), e = z * Math.sqrt((p * (100 - p)) / 10000 / n);
          return { q: R`In a random sample of $${n}$ voters, $${k}$ support a proposal. Find the approximate $${c}\%$ confidence interval for the true proportion, based on $\hat p$ and its standard error. ($z=${z}$)`, a: [d4(p / 100 - e), d4(p / 100 + e)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.0015, v: Math.abs((e / z) ** 2 * n - (k / n) * (1 - k / n)) < 1e-9, hint: R`Standard error: $\sqrt{\frac{\hat p(1-\hat p)}n}$.`, why: [R`$\hat p=\frac{${k}}{${n}}=${p / 100}$.`, R`Standard error: $\sqrt{\frac{${p / 100}\cdot${(100 - p) / 100}}{${n}}}\approx${(e / z).toFixed(4)}$. Margin: $${z}$ times that, $${d4(e)}$.`, R`$[${d4(p / 100 - e)},\ ${d4(p / 100 + e)}]$.`] };
        },
        (r) => ({
          lv: 1, q: R`A $95\%$ confidence interval for a mean $\mu$, computed from $100$ observations, is $[${r.int(10, 14)},${r.int(16, 20)}]$. Which statements are correct?`, hint: R`What is random here, the interval or $\mu$?`,
          ...some(r, [
            [R`If the study were repeated many times, about $95\%$ of the intervals would contain $\mu$`, true, R`The $95\%$ is the long-run coverage of the procedure.`],
            [R`About $95\%$ of the observations lie in the interval`, false, R`The interval is about the mean, not about single observations. With $n=100$ it is far narrower than the spread of the data.`],
            [R`$95\%$ of future sample means will lie in this interval`, false, R`The interval is centred at this sample's mean, which itself misses $\mu$ by some amount. Future means vary around $\mu$, not around this centre.`],
            [R`A $99\%$ interval from the same data would be wider`, true, R`More confidence needs a larger quantile and so a wider interval.`],
            [R`With $400$ observations the interval would be about half as wide`, true, R`The width is proportional to $\frac1{\sqrt n}$, so $4$ times the data gives half the width.`],
            [R`A two-sided $5\%$ level test of $H_0:\mu=15$ based on the same pivot would not reject`, true, R`$15$ lies inside the interval, so by duality the matching test doesn't reject $\mu=15$.`],
            [R`The interval has a $95\%$ chance of containing the sample mean`, false, R`The sample mean is the centre of the interval, so it is always inside.`],
            [R`With $400$ observations the interval would be a quarter as wide`, false, R`The width falls like $\frac1{\sqrt n}$: four times the data gives half the width, not a quarter.`],
          ]),
        }),
        (r) => {
          const [c, z] = r.pick(ZC), ty = r.bool(), e = r.pick([2, 3, 4, 5]), s = r.int(8, 30), E = r.pick([1, 2, 3]), x = ty ? (z * z * 2500) / e / e : ((z * s) / E) ** 2, A = Math.ceil(x - 1e-9);
          return { lv: 2, q: ty ? R`A poll should estimate a proportion with a margin of error of at most $${e}$ percentage points at $${c}\%$ confidence, whatever the true proportion is. How many people are needed? ($z=${z}$)` : R`Measurements have known standard deviation $${s}$. How many are needed so that the $${c}\%$ confidence interval for the mean is at most $${2 * E}$ wide in total? ($z=${z}$)`, a: A, v: (() => { let n = 1; while ((ty ? (z * 50) / Math.sqrt(n) : (z * s) / Math.sqrt(n)) > (ty ? e : E) + 1e-9) n++; return n; })(), hint: ty ? R`The worst case is $p=\frac12$.` : R`The margin is half the width: $${E}$.`, why: ty ? [R`$p(1-p)\le\frac14$, so the margin is at most $${z}\cdot\frac{0.5}{\sqrt n}$.`, R`Require $\frac{${z}\cdot0.5}{\sqrt n}\le${e / 100}$, so $n\ge\left(\frac{${z}\cdot0.5}{${e / 100}}\right)^2\approx${x.toFixed(2)}$.`, R`Round up: $${A}$.`] : [R`Require $${z}\cdot\frac{${s}}{\sqrt n}\le${E}$.`, R`$n\ge\left(\frac{${z}\cdot${s}}{${E}}\right)^2\approx${x.toFixed(2)}$.`, R`Round up: $${A}$.`] };
        },
        (r) => {
          const df = +r.pick(Object.keys(CH)), n = df + 1, [a, b] = CH[df], s2 = r.int(2, 15), L = (df * s2) / b, U = (df * s2) / a;
          return { lv: 2, q: R`A normal sample of size $${n}$ has sample variance $s^2=${s2}$. Find the equal-tailed $95\%$ confidence interval for $\sigma^2$. The $2.5\%$ and $97.5\%$ quantiles of $\chi^2_{${df}}$ are $${a}$ and $${b}$.`, a: [d3(L), d3(U)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.011, v: Math.abs(chiC(a, df) - 0.025) < 2e-4 && Math.abs(chiC(b, df) - 0.975) < 2e-4, hint: R`$\frac{${df}S^2}{\sigma^2}\sim\chi^2_{${df}}$. Solve for $\sigma^2$.`, why: [R`$${a}\le\frac{${df}\cdot${s2}}{\sigma^2}\le${b}$ holds with confidence $95\%$.`, R`Take reciprocals, which swaps the ends: $\frac{${df * s2}}{${b}}\le\sigma^2\le\frac{${df * s2}}{${a}}$.`, R`$[${d3(L)},\ ${d3(U)}]$. The interval isn't symmetric around $${s2}$.`] };
        },
        (r) => {
          const n = r.pick([3, 4, 5, 6, 8, 10]), [a, b] = CH[2 * n], m = r.int(2, 20), s = n * m;
          return { lv: 3, q: R`$${n}$ exponential lifetimes with unknown mean $\theta$ add up to $${s}$ hours. Find the equal-tailed $95\%$ confidence interval for $\theta$. Quantiles: ${[...new Set([n, 2 * n])].filter((k) => CH[k]).map((k) => R`$\chi^2_{${k}}$: $${CH[k][0]}$ and $${CH[k][1]}$`).join("; ")} ($2.5\%$ and $97.5\%$).`, a: [d3((2 * s) / b), d3((2 * s) / a)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.011, v: (() => { const g = (x) => (x ** (n - 1) * Math.exp(-x)) / f.fact(n - 1); return Math.abs(num.int(g, a / 2, b / 2) - 0.95) < 4e-4; })(), hint: R`$\frac{2\sum X_i}\theta\sim\chi^2_{2n}$ is a pivot.`, why: [R`$\frac{2\sum X_i}\theta\sim\chi^2_{${2 * n}}$, free of $\theta$.`, R`$${a}\le\frac{${2 * s}}\theta\le${b}$, so $\frac{${2 * s}}{${b}}\le\theta\le\frac{${2 * s}}{${a}}$.`, R`$[${d3((2 * s) / b)},\ ${d3((2 * s) / a)}]$.`] };
        },
        (r) => {
          const n = r.int(2, 8), M = r.int(3, 12), [al, t] = r.pick([["1/20", 95], ["1/10", 90], ["1/100", 99]]), k = { 95: 20, 90: 10, 99: 100 }[t];
          return { lv: 3, q: R`The largest of $${n}$ observations from the uniform distribution on $(0,\theta)$ is $M=${M}$. Use the pivot $\frac M\theta$ to find the number $u$ for which $[${M},u]$ is a $${t}\%$ confidence interval.`, a: `${M}*${k}^(1/${n})`, form: "any", v: (() => { const u = M * k ** (1 / n), c = M / u; return Math.abs(num.int((x) => n * x ** (n - 1), c, 1, 200) - t / 100) < 1e-6; })(), hint: R`$\P\left(\frac M\theta\le c\right)=c^{${n}}$.`, why: [R`$Q=\frac M\theta$ is the maximum of $${n}$ standard uniforms, so $\P(Q\le c)=c^{${n}}$.`, R`Choose $c^{${n}}=${1 / k}$. Then $\P(c\le Q\le1)=${t / 100}$, and $c\le\frac M\theta\le1$ means $M\le\theta\le\frac Mc$.`, R`$u=\frac{${M}}{${1 / k}^{1/${n}}}=${M}\cdot${k}^{1/${n}}\approx${d3(M * k ** (1 / n))}$.`] };
        },
        (r) => ({
          lv: 2, q: R`In each case the named parameter (or parameters) is unknown. Which quantities are pivots?`, hint: R`A pivot may contain the parameter, but its distribution must be completely known.`,
          ...some(r, [
            [R`$N(\mu,1)$: $\ \bar X-\mu$`, true, R`For $N(\mu,1)$, $\bar X-\mu\sim N(0,\frac1n)$ is completely known: a pivot.`],
            [R`$N(\mu,\sigma^2)$, both unknown: $\ \bar X-\mu$`, false, R`$\bar X-\mu\sim N(0,\frac{\sigma^2}n)$ still depends on the unknown $\sigma$ when both are unknown: not a pivot.`],
            [R`$N(\mu,\sigma^2)$, both unknown: $\ \frac{\bar X-\mu}{S/\sqrt n}$`, true, R`$\frac{\bar X-\mu}{S/\sqrt n}\sim t_{n-1}$ whatever $\mu$ and $\sigma$ are: a pivot.`],
            [R`Exponential with rate $\lambda$: $\ \lambda\bar X$`, true, R`$\lambda X_i$ are standard exponentials, so the distribution of $\lambda\bar X$ is known: a pivot.`],
            [R`Exponential with rate $\lambda$: $\ \bar X-\frac1\lambda$`, false, R`For exponentials $\Var(\bar X-\frac1\lambda)=\frac1{n\lambda^2}$ depends on $\lambda$: not a pivot.`],
            [R`Uniform on $(0,\theta)$: $\ \theta-\max X_i$`, false, R`$\theta-\max X_i$ scales with $\theta$: not a pivot. The ratio $\frac{\max X_i}\theta$ is one.`],
            [R`$f=e^{-(x-\theta)}$, $x>\theta$: $\ \min X_i-\theta$`, true, R`$\min X_i-\theta$ is exponential with rate $n$, free of $\theta$: a pivot.`],
            [R`Bernoulli with parameter $p$: $\ \frac{\bar X-p}{\sqrt{p(1-p)/n}}$`, false, R`The standardized proportion is only *asymptotically* standard normal. For fixed $n$ its distribution is discrete and depends on $p$: not an exact pivot.`],
          ]),
        }),
        (r) => {
          const n = r.int(4, 10), j = r.int(0, 1), A = 2 ** n - 2 * (j ? 1 + n : 1);
          return { lv: 3, q: R`A sample of $${n}$ comes from an unknown continuous distribution with unique median $m$. What is the exact confidence level of the interval $[X_{(${1 + j})},X_{(${n - j})}]$ for $m$?`, a: fr(A, 2 ** n), v: (() => { let c = 0; for (let s = 0; s < 1 << n; s++) { const b = range(0, n - 1).filter((i) => (s >> i) & 1).length; if (b >= 1 + j && n - b >= 1 + j) c++; } return c / 2 ** n; })(), hint: R`The number of observations below $m$ is Binomial$(${n},\frac12)$, whatever the distribution is.`, why: [R`Let $B$ be the number of observations below $m$, so $B\sim$ Binomial$(${n},\frac12)$.`, R`The interval misses $m$ when ${j ? R`$B\le1$ or $B\ge${n - 1}$` : R`$B=0$ or $B=${n}$`}: probability $2\cdot\frac{${j ? `1+${n}` : 1}}{2^{${n}}}$.`, R`Level: $1-\frac{${j ? 2 + 2 * n : 2}}{${2 ** n}}=${F(A, 2 ** n)}\approx${d4(A / 2 ** n)}$. No assumption on the shape was needed.`] };
        },
        (r) => {
          const [n, m, df] = r.pick([[5, 5, 8], [5, 6, 9], [6, 6, 10], [8, 8, 14], [10, 10, 18], [12, 10, 20]]), x = r.int(20, 40), y = r.int(12, 36), a = r.int(4, 15), b = r.int(4, 15), sp = ((n - 1) * a + (m - 1) * b) / df, se = Math.sqrt(sp * (1 / n + 1 / m)), t = T975[df], e = t * se;
          return { lv: 3, q: R`Two independent normal samples with equal unknown variances: $n_1=${n}$, $\bar x=${x}$, $s_1^2=${a}$ and $n_2=${m}$, $\bar y=${y}$, $s_2^2=${b}$. Find the $95\%$ confidence interval for $\mu_1-\mu_2$. ($t_{${df},0.975}=${t}$)`, a: [d3(x - y - e), d3(x - y + e)], labels: [R`\text{lower}`, R`\text{upper}`], tol: 0.02, v: Math.abs(tC(t, df) - 0.975) < 2e-4 && near((e / t) ** 2, (((n - 1) * a + (m - 1) * b) * (n + m)) / ((n + m - 2) * n * m)), hint: R`Pool the variances with weights $n_i-1$.`, why: [R`Pooled variance: $s_p^2=\frac{${n - 1}\cdot${a}+${m - 1}\cdot${b}}{${df}}\approx${d4(sp)}$.`, R`Standard error: $\sqrt{s_p^2\left(\frac1{${n}}+\frac1{${m}}\right)}\approx${d4(se)}$. Margin: $${t}\cdot${d4(se)}\approx${d3(e)}$.`, R`$${x - y}\pm${d3(e)}$: $[${d3(x - y - e)},\ ${d3(x - y + e)}]$. ${Math.abs(x - y) > e ? "It doesn't contain $0$, so the difference is significant at the $5\\%$ level." : "It contains $0$, so the difference is not significant at the $5\\%$ level."}`] };
        },
        {
          lv: 2, q: R`Order the derivation of the confidence interval for $\sigma^2$ from a normal sample. Let $a<b$ be the $\frac\alpha2$ and $1-\frac\alpha2$ quantiles of $\chi^2_{n-1}$.`,
          order: [R`For normal data $Q=\frac{(n-1)S^2}{\sigma^2}\sim\chi^2_{n-1}$, so $Q$ is a pivot.`, R`By the choice of the quantiles, $\P\left(a\le Q\le b\right)=1-\alpha$.`, R`Insert the definition of $Q$ and take reciprocals: $\P\left(\frac1b\le\frac{\sigma^2}{(n-1)S^2}\le\frac1a\right)=1-\alpha$.`, R`Multiply by $(n-1)S^2>0$: $\P\left(\frac{(n-1)S^2}b\le\sigma^2\le\frac{(n-1)S^2}a\right)=1-\alpha$.`],
          hint: R`Pivot, probability statement, then isolate $\sigma^2$.`, why: [R`The distribution of the pivot has to be known before its quantiles can be used.`, R`Taking reciprocals reverses the inequalities, so the larger quantile $b$ ends up in the lower limit.`],
        },
        {
          lv: 3, q: R`$M=\max(X_1,\dots,X_n)$ for a sample from the uniform distribution on $(0,\theta)$ and $0<\alpha<1$. Prove that $[M,\ \alpha^{-1/n}M]$ is an exact $1-\alpha$ confidence interval for $\theta$.`,
          proof: { model: [R`Let $Q=\frac M\theta$. For $0\le c\le1$, $\P_\theta(Q\le c)=\P_\theta(X_i\le c\theta\text{ for all }i)=c^n$ by independence. This is free of $\theta$.`, R`$\theta$ lies in the interval iff $M\le\theta$ and $\theta\le\alpha^{-1/n}M$, that is, iff $\alpha^{1/n}\le Q\le1$.`, R`$Q\le1$ always holds (with probability $1$), so the coverage is $\P_\theta(Q\ge\alpha^{1/n})=1-(\alpha^{1/n})^n=1-\alpha$. ($Q$ is continuous, so the endpoint doesn't matter.)`, R`This holds for every $\theta>0$, so the confidence level is exactly $1-\alpha$.`], rubric: [R`Finds the distribution of $\frac M\theta$ and notes that it is free of $\theta$`, R`Translates “the interval contains $\theta$” into a condition on $\frac M\theta$`, R`Computes the probability as exactly $1-\alpha$ for every $\theta$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    testing: {
      guide: {
        ideas: [
          R`**Type I error**: reject a true $H_0$. **Type II**: keep a false $H_0$. **Size**: the largest rejection probability under $H_0$. **Power** at $\theta$: $\P_\theta(\text{reject})$. **p-value**: the smallest level at which the data lead to rejection.`,
          R`**Neyman-Pearson**: for simple $H_0:f_0$ against simple $H_1:f_1$, the test that rejects when $\frac{f_1(x)}{f_0(x)}>k$ has the largest power among all tests whose size is no larger.`,
          R`**UMP**: if the ratio $\frac{f(x;\theta_1)}{f(x;\theta_0)}$ increases in $T(x)$ for all $\theta_1>\theta_0$ (**monotone likelihood ratio**), “reject for large $T$” is uniformly most powerful for $\theta\le\theta_0$ against $\theta>\theta_0$ (Karlin-Rubin).`,
          R`**Likelihood ratio test**: $\Lambda=\frac{\sup_{H_0}L}{\sup_{\text{all}}L}$, reject for small $\Lambda$. **Wilks**: under $H_0$ and regularity $-2\ln\Lambda\to\chi^2_r$, with $r$ the number of restrictions.`,
        ],
        approach: [
          R`Size and power are the same calculation: the probability of the rejection region, once under $\theta_0$ and once under $\theta_1$.`,
          R`For a most powerful test, write $\frac{f_1}{f_0}$, drop constants, and simplify “ratio large” to “$T$ large” or “$T$ small”. Then fix the cutoff with the distribution of $T$ under $H_0$.`,
          R`If that region doesn't depend on $\theta_1$, the test is UMP. For two-sided alternatives it usually does depend on it.`,
          R`For $-2\ln\Lambda$: maximize $\ell$ freely and under $H_0$, and take twice the difference.`,
        ],
        ex: {
          q: R`One observation $X$ has density $\theta x^{\theta-1}$ on $(0,1)$. Find the most powerful test of size $0.1$ for $H_0:\theta=1$ against $H_1:\theta=3$, and its power.`,
          s: [R`$\frac{f_1(x)}{f_0(x)}=3x^2$ increases in $x$, so reject for $X>c$.`, R`Size: $\P_1(X>c)=1-c=0.1$, so $c=0.9$.`, R`Power: $\P_3(X>0.9)=1-0.9^3=0.271$.`],
          a: R`Reject if $X>0.9$. Power $0.271$`,
          fig: fig.plot({ x: [-0.05, 1.15], y: [-0.2, 3.3], h: 180, step: [0.5, 1], fns: [{ f: () => 1, from: 0, to: 1, c: 1 }, { f: (x) => 3 * x * x, from: 0, to: 1, c: 2 }], area: [{ f: (x) => 3 * x * x, a: 0.9, b: 1, c: 2 }], labels: [[0.2, 1.25, "f_0"], [0.66, 1.9, "f_1"]] }),
        },
        traps: [
          R`The p-value is not the probability that $H_0$ is true. It is computed *assuming* $H_0$.`,
          R`Not rejecting $H_0$ doesn't prove it. The test may just have low power.`,
          R`$-2\ln\Lambda$ is only asymptotically $\chi^2$, and the theorem needs $\theta$ in the interior and a support free of $\theta$.`,
        ],
      },
      qs: [
        (r) => {
          const n = r.pick([16, 25, 36, 64, 100]), q = Math.sqrt(n), s = q * r.int(1, 3), m = r.pick([50, 80, 100, 120]), z = r.pick([1, 1.2, 1.5, 1.8, 2, 2.2, 2.5]), two = r.bool(), x = m + (z * s) / q, p = d4(Phi(z)), A = d4((two ? 2 : 1) * (1 - p));
          return { q: R`Normal data with known $\sigma=${s}$ and $n=${n}$ have $\bar x=${d4(x)}$. Find the test statistic $z$ and the p-value for $H_0:\mu=${m}$ against $H_1:\mu${two ? R`\ne` : ">"}${m}$. Use $\Phi(${z})=${p}$.`, a: [z, A], labels: ["z", R`\text{p-value}`], tol: 0.002, v: Math.abs((two ? 2 : 1) * num.int(bell, ((x - m) * q) / s, 12) - A) < 3e-4, hint: R`$z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}$. ${two ? "Two-sided: count both tails." : "One-sided: only the upper tail counts."}`, whyfig: fig.normal({ shade: two ? [[-4, -z], [z, 4]] : [z, 4] }), why: [R`$z=\frac{${d4(x)}-${m}}{${s}/${q}}=${z}$.`, two ? R`Both tails: $2(1-\Phi(${z}))=2\cdot${d4(1 - p)}=${A}$.` : R`Upper tail: $1-\Phi(${z})=${A}$.`, R`At level $0.05$ this ${A < 0.05 ? "leads to rejection" : "does not lead to rejection"}.`] };
        },
        (r) => {
          const n = r.int(4, 8), k = r.int(n - 2, n - 1), [a, b] = r.pick([[2, 3], [3, 4], [4, 5]]), t = (p, q) => sum(range(k, n).map((j) => C(n, j) * p ** j * (q - p) ** (n - j)));
          return { q: R`To test $H_0:p=\frac12$ against $H_1:p=${F(a, b)}$, a coin is flipped $${n}$ times and $H_0$ is rejected if there are at least $${k}$ heads. Find the size $\alpha$ and the probability $\beta$ of a type II error.`, a: [fr(t(1, 2), 2 ** n), fr(b ** n - t(a, b), b ** n)], labels: [R`\alpha`, R`\beta`], v: (() => { let A = 0, B = 0; for (let s = 0; s < 1 << n; s++) { const c = range(0, n - 1).filter((i) => (s >> i) & 1).length; if (c >= k) A += 1 / 2 ** n; else B += (a / b) ** c * (1 - a / b) ** (n - c); } return [A, B]; })(), hint: R`$\alpha=\P(X\ge${k})$ under $p=\frac12$. $\beta=\P(X<${k})$ under $p=${F(a, b)}$.`, why: [R`$\alpha=\frac{${range(k, n).map((j) => C(n, j)).join("+")}}{2^{${n}}}=${F(t(1, 2), 2 ** n)}$.`, R`Power at $p=${F(a, b)}$: $\P(X\ge${k})=${F(t(a, b), b ** n)}$.`, R`$\beta=1-${F(t(a, b), b ** n)}=${F(b ** n - t(a, b), b ** n)}\approx${d4(1 - t(a, b) / b ** n)}$.`] };
        },
        (r) => {
          const k = r.int(2, 4), al = r.pick([5, 10, 20, 25]), g = al / 100, T = r.pick([
            [R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$`, "1", k, R`X>c`, [1 - g, 1 - (1 - g) ** k], R`\frac{f_1}{f_0}=${k}x^{${k - 1}}\text{ increases in }x`.replace("^{1}", ""), R`1-c=${g}\text{, so }c=${d4(1 - g)}`, R`1-${d4(1 - g)}^{${k}}`, (c) => [1 - c, num.int((x) => k * x ** (k - 1), c, 1)]],
            [R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$`, "2", "1", R`X<c`, [Math.sqrt(g), Math.sqrt(g)], R`\frac{f_1}{f_0}=\frac1{2x}\text{ decreases in }x`, R`c^2=${g}\text{, so }c=\sqrt{${g}}`, R`\sqrt{${g}}`, (c) => [num.int((x) => 2 * x, 0, c), c]],
            [R`$f(x;\theta)=\frac1\theta e^{-x/\theta}$ for $x>0$`, "1", k, R`X>c`, [-Math.log(g), g ** (1 / k)], R`\frac{f_1}{f_0}=\frac1{${k}}e^{x(1-\frac1{${k}})}\text{ increases in }x`, R`e^{-c}=${g}\text{, so }c=-\ln${g}`, R`e^{-c/${k}}=${g}^{1/${k}}`, (c) => [Math.exp(-c), 1 - num.int((x) => Math.exp(-x / k) / k, 0, c)]],
          ]), [c, p] = T[4];
          return { lv: 2, q: R`One observation $X$ has density ${T[0]}. The most powerful test of $H_0:\theta=${T[1]}$ against $H_1:\theta=${T[2]}$ with size $${g}$ rejects when $${T[3]}$. Find $c$ and the power.`, a: [d4(c), d4(p)], labels: ["c", R`\text{power}`], tol: 0.002, v: (() => { const [u, w] = T[8](c); return near(u, g, 1e-5) && near(w, p, 1e-5); })(), hint: R`Find $c$ from the distribution under $H_0$, then compute the same probability under $H_1$.`, why: [R`$${T[5]}$, which explains the form of the region.`, R`Size: $${T[6]}${/ln|sqrt/.test(T[6]) ? R`\approx${d4(c)}` : ""}$.`, R`Power: $${T[7]}\approx${d4(p)}$.`] };
        },
        (r) => {
          const a = r.int(1, 3), b = a + r.int(1, 3), up = r.bool(), [t0, t1] = up ? [a, b] : [b, a], S = [R`\sum X_i`, R`\sum X_i^2`, R`\sum\ln X_i`, R`\max X_i`], T = r.pick([
            [R`Poisson with mean $\theta$`, 0, 1, R`\left(\frac{${t1}}{${t0}}\right)^{\sum x_i}e^{-n(${t1}-${t0})}`],
            [R`exponential with mean $\theta$`, 0, 1, R`\left(\frac{${t0}}{${t1}}\right)^ne^{\left(\frac1{${t0}}-\frac1{${t1}}\right)\sum x_i}`],
            [R`exponential with rate $\theta$`, 0, -1, R`\left(\frac{${t1}}{${t0}}\right)^ne^{-(${t1}-${t0})\sum x_i}`],
            [R`$N(0,\theta)$`, 1, 1, R`\left(\frac{${t0}}{${t1}}\right)^{n/2}e^{\frac12\left(\frac1{${t0}}-\frac1{${t1}}\right)\sum x_i^2}`],
            [R`$N(\theta,1)$`, 0, 1, R`e^{(${t1}-${t0})\sum x_i-n(${t1 * t1}-${t0 * t0})/2}`],
            [R`$f(x;\theta)=\theta x^{\theta-1}$ on $(0,1)$`, 2, 1, R`\left(\frac{${t1}}{${t0}}\right)^ne^{(${t1}-${t0})\sum\ln x_i}`],
          ]), big = (T[2] > 0) === up, o = r.pick([0, 1, 2, 3].filter((i) => i !== T[1]));
          return { lv: 2, q: R`$X_1,\dots,X_n$ ($n\ge2$) are i.i.d. Model: ${T[0]}. What form does the most powerful test of $H_0:\theta=${t0}$ against $H_1:\theta=${t1}$ have?`, mc: [R`Reject if $${S[T[1]]}$ is ${big ? "large" : "small"}`, R`Reject if $${S[T[1]]}$ is ${big ? "small" : "large"}`, R`Reject if $${S[T[1]]}$ is far from its mean under $H_0$ in either direction`, R`Reject if $${S[o]}$ is ${big ? "large" : "small"}`], hint: R`Write $\frac{L(${t1})}{L(${t0})}$ and see which statistic it depends on, and in which direction.`, why: [R`$\frac{L(${t1})}{L(${t0})}=${T[3]}$.`, R`This ${big ? "increases" : "decreases"} in $${S[T[1]]}$, so a large ratio means that $${S[T[1]]}$ is ${big ? "large" : "small"}.`, R`By Neyman-Pearson this is the most powerful form.`] };
        },
        (r) => {
          let p0, p1, o, ok = 0;
          const gen = (n, tot) => { let w; do { w = range(1, n - 1).map(() => r.int(1, Math.floor((tot * 2) / n))); w.push(tot - sum(w)); } while (w[n - 1] < 1); return r.shuffle(w); };
          while (!ok) { p0 = gen(5, 20); p1 = gen(5, 20); const q = p0.map((x, i) => p1[i] / x); o = range(0, 4).sort((i, j) => q[j] - q[i]); ok = new Set(q).size === 5 && p0[o[0]] + p0[o[1]] <= 5; }
          const a = p0[o[0]] + p0[o[1]], A = p1[o[0]] + p1[o[1]], rej = [o[0] + 1, o[1] + 1].sort();
          let best = 0;
          for (let s = 0; s < 32; s++) { const I = range(0, 4).filter((i) => (s >> i) & 1); if (sum(I.map((i) => p0[i])) <= a) best = Math.max(best, sum(I.map((i) => p1[i]))); }
          return { lv: 2, q: R`$X$ has pmf $f_0$ under $H_0$ and $f_1$ under $H_1$:${f.table(["x", 1, 2, 3, 4, 5], [["f_0(x)", ...p0.map((x) => x / 20)], ["f_1(x)", ...p1.map((x) => x / 20)]])}Find the largest possible power of a test with size at most $${a / 20}$.`, a: fr(A, 20), v: best / 20, hint: R`Order the outcomes by $\frac{f_1(x)}{f_0(x)}$ and put the largest ratios into the rejection region first.`, why: [R`Ratios $\frac{f_1}{f_0}$ for $x=1,\dots,5$: $${p0.map((x, i) => F(p1[i], x)).join(",\\ ")}$.`, R`The two largest belong to $x=${o[0] + 1}$ and $x=${o[1] + 1}$. Rejecting for $\{${rej.join(",")}\}$ has size $${p0[o[0]] / 20}+${p0[o[1]] / 20}=${a / 20}$, exactly the allowed size.`, R`By Neyman-Pearson it is optimal. Power: $${p1[o[0]] / 20}+${p1[o[1]] / 20}=${A / 20}$.`] };
        },
        (r) => {
          const n = r.pick([9, 16, 25, 36]), q = Math.sqrt(n), s = r.int(2, 6), za = 1.645, h = r.pick([2, 2.5, 3, 3.5]), d = (h * s) / q, p = h - za, A = d4(Phi(p));
          return { lv: 2, q: R`The test of $H_0:\mu=0$ against $H_1:\mu>0$ with size $0.05$ rejects for $\frac{\bar X}{\sigma/\sqrt n}>1.645$. Here $\sigma=${s}$ and $n=${n}$. Find the power at $\mu=${d4(d)}$. Use $\Phi(${d4(p)})=${A}$.`, a: A, tol: 0.002, v: Math.abs(num.int((x) => bell((x - d) / (s / q)) / (s / q), (za * s) / q, d + (10 * s) / q) - A) < 2e-4, hint: R`Under $\mu=${d4(d)}$ the statistic is normal with variance $1$ and mean $\frac{${d4(d)}}{${s}/${q}}$.`, why: [R`At $\mu=${d4(d)}$ the test statistic is $N\left(\frac{${d4(d)}\cdot${q}}{${s}},1\right)=N(${h},1)$.`, R`Power: $\P(N(${h},1)>1.645)=1-\Phi(1.645-${h})=\Phi(${d4(p)})$.`, R`$=${A}$.`] };
        },
        (r) => {
          const a = r.int(2, 5), n = r.pick([10, 20, 40, 50]), k = r.pick([0.5, 0.8, 1.5, 2]), m = a * k, T = r.pick([
            [R`exponential with mean $\theta$`, R`\bar x=${d4(m)}`, 2 * n * (k - 1 - Math.log(k)), (t) => -n * Math.log(t) - (n * m) / t, [0.01, 40], R`\ell(\theta)=-n\ln\theta-\frac{n\bar x}\theta`, R`\hat\theta=\bar x`, R`2n\left(\frac{\bar x}{${a}}-1-\ln\frac{\bar x}{${a}}\right)=${2 * n}(${k}-1-\ln${k})`],
            [R`Poisson with mean $\theta$`, R`\bar x=${d4(m)}`, 2 * n * (m * Math.log(k) - m + a), (t) => n * m * Math.log(t) - n * t, [0.01, 40], R`\ell(\theta)=n\bar x\ln\theta-n\theta+\text{const}`, R`\hat\theta=\bar x`, R`2n\left(\bar x\ln\frac{\bar x}{${a}}-\bar x+${a}\right)=${2 * n}(${d4(m)}\ln${k}-${d4(m)}+${a})`],
            [R`$N(\theta,1)$`, R`\bar x=${d4(a + (k - 1) / 4)}`, n * ((k - 1) / 4) ** 2, (t) => (-n * (t - a - (k - 1) / 4) ** 2) / 2, [-5, 20], R`\ell(\theta)=-\frac n2(\bar x-\theta)^2+\text{const}`, R`\hat\theta=\bar x`, R`n(\bar x-${a})^2=${n}\cdot${f.par(d4((k - 1) / 4))}^2`],
          ]);
          return { lv: 2, q: R`Model: ${T[0]}. A sample of $${n}$ has $${T[1]}$. Compute $-2\ln\Lambda$ for the likelihood ratio test of $H_0:\theta=${a}$ against $H_1:\theta\neq${a}$.`, a: d4(T[2]), tol: 0.011, v: (() => { const h = maxi(T[3], ...T[4]); return Math.abs(2 * (T[3](h) - T[3](a)) - T[2]) < 1e-4; })(), hint: R`$-2\ln\Lambda=2\left(\ell(\hat\theta)-\ell(${a})\right)$.`, why: [R`$${T[5]}$, maximized at $${T[6]}$.`, R`$-2\ln\Lambda=2(\ell(\hat\theta)-\ell(${a}))=${T[7]}$.`, R`$\approx${d4(T[2])}$. The $5\%$ critical value of $\chi^2_1$ is $3.84$, so $H_0$ is ${T[2] > 3.84 ? "rejected" : "not rejected"} at that level.`] };
        },
        (r) => {
          const k = r.int(3, 6), m = r.int(2, 4), T = r.pick([
            [R`A normal sample with unknown $\mu$ and $\sigma^2$. $H_0:\mu=0$.`, 1, R`Full model: $2$ free parameters. Under $H_0$: $1$ ($\sigma^2$).`],
            [R`$${k}$ independent Poisson samples with means $\lambda_1,\dots,\lambda_{${k}}$. $H_0$: all means are equal.`, k - 1, R`Full model: $${k}$ parameters. Under $H_0$: $1$ common mean.`],
            [R`$${k}$ independent normal samples, each with its own mean and its own variance. $H_0$: all variances are equal.`, k - 1, R`Full model: $${2 * k}$ parameters. Under $H_0$: $${k}$ means and $1$ variance.`],
            [R`$${k}$ independent normal samples, each with its own mean and its own variance. $H_0$: all distributions are the same.`, 2 * k - 2, R`Full model: $${2 * k}$ parameters. Under $H_0$: $2$.`],
            [R`A multinomial sample with $${k}$ categories. $H_0$: all categories have probability $\frac1{${k}}$.`, k - 1, R`Full model: $${k}$ probabilities that add to $1$, so $${k - 1}$ free parameters. Under $H_0$: none.`],
            [R`A contingency table with $${k}$ rows and $${m}$ columns. $H_0$: rows and columns are independent.`, (k - 1) * (m - 1), R`Full model: $${k}\cdot${m}-1=${k * m - 1}$ free cell probabilities. Under $H_0$: $${k - 1}+${m - 1}=${k + m - 2}$ free marginal probabilities.`],
            [R`A linear regression with $${k}$ predictors, an intercept and unknown error variance. $H_0$: the last $${m}$ slopes are $0$.`.replace("last $" + m, "last $" + Math.min(m, k - 1)), Math.min(m, k - 1), R`Full model: $${k + 2}$ parameters. Under $H_0$: $${k + 2 - Math.min(m, k - 1)}$.`],
          ]);
          return { lv: 2, q: R`${T[0]} By Wilks' theorem $-2\ln\Lambda$ is approximately $\chi^2_r$ under $H_0$. Find $r$.`, a: T[1], hint: R`Subtract the number of free parameters under $H_0$ from the number in the full model.`, why: [T[2], R`The difference is $r=${T[1]}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which statements about tests are true?`, hint: R`Keep apart what is computed under $H_0$ and what under $H_1$.`,
          ...some(r, [
            [R`A p-value of $0.03$ means that $H_0$ is true with probability $0.03$`, false, R`A p-value is the probability, assuming $H_0$, of data at least this extreme. It says nothing about $\P(H_0)$.`],
            [R`If the p-value is $0.03$, the test rejects at level $0.05$ and does not reject at level $0.01$`, true, R`A test rejects at level $\alpha$ exactly when the p-value is at most $\alpha$: $0.03\le0.05$ but $0.03>0.01$.`],
            [R`For a simple $H_0$ and a continuous test statistic, the p-value is uniform on $(0,1)$ under $H_0$`, true, R`The p-value is a probability integral transform of the statistic, so it is uniform on $(0,1)$ under $H_0$.`],
            [R`For $N(\mu,1)$ there is a UMP test of $\mu=0$ against $\mu\ne0$`, false, R`The best region against $\mu>0$ is “$\bar x$ large” and against $\mu<0$ it is “$\bar x$ small”. No single test is best for both, so there is no two-sided UMP test.`],
            [R`For $N(\mu,1)$ there is a UMP test of $\mu\le0$ against $\mu>0$`, true, R`$N(\mu,1)$ has monotone likelihood ratio in $\bar x$, so by Karlin-Rubin “reject for large $\bar x$” is UMP.`],
            [R`The power of a most powerful test is at least its size`, true, R`The test that ignores the data and rejects with probability $\alpha$ has power $\alpha$, so the most powerful test has power at least $\alpha$.`],
            [R`Lowering the level $\alpha$ of a test with fixed $n$ lowers the probability of a type II error`, false, R`A smaller $\alpha$ shrinks the rejection region, which raises (or keeps) the probability of a type II error.`],
            [R`If $H_0$ is not rejected, it has been shown to be true`, false, R`Failing to reject may only mean that the sample is too small to see the difference.`],
          ]),
        }),
        (r) => {
          const k = r.int(3, 5), N = r.pick([60, 120, 180]), e = N / k;
          let c; do { c = range(1, k - 1).map(() => e + r.int(-9, 9)); c.push(N - sum(c)); } while (c[k - 1] < 2 || c.every((x) => x === e) || Math.abs(c[k - 1] - e) > 16);
          const S = sum(c.map((x) => (x - e) ** 2)), cr = { 2: 5.991, 3: 7.815, 4: 9.488 }[k - 1];
          return { lv: 2, q: R`$${N}$ customers chose among $${k}$ flavours with counts $${c.join(",\\ ")}$. Compute Pearson's statistic $\sum\frac{(O-E)^2}E$ for $H_0$: all flavours are equally popular. How many degrees of freedom does its limiting $\chi^2$ distribution have?`, a: [fr(S, e), k - 1], labels: [R`\chi^2`, R`\text{df}`], v: [sum(c.map((x) => (x * x) / e)) - N, k - 1], hint: R`Every expected count is $\frac{${N}}{${k}}$.`, why: [R`Expected: $${e}$ each. Differences: $${c.map((x) => x - e).join(",\\ ")}$.`, R`$\frac{${c.map((x) => (x - e) ** 2).join("+")}}{${e}}=${F(S, e)}\approx${d3(S / e)}$.`, R`$${k}$ counts with one constraint (the total): $${k - 1}$ degrees of freedom. The $5\%$ critical value is $${cr}$, so $H_0$ is ${S / e > cr ? "rejected" : "not rejected"} at that level.`] };
        },
        (r) => {
          const n = r.int(4, 7), D = 2 ** n, [an, ad] = r.pick([[1, 10], [1, 20], [1, 5]]), tail = (k) => sum(range(k, n).map((j) => C(n, j)));
          let k = n; while (tail(k) * ad <= an * D) k--;
          /* reject if X>k, randomize at X=k */
          const A = fr(an * D - tail(k + 1) * ad, ad * C(n, k)), hi = tail(k + 1);
          return { lv: 3, q: R`$X$ is the number of heads in $${n}$ flips. A randomized test of $H_0:p=\frac12$ against $H_1:p>\frac12$ rejects if $X>${k}$, and rejects with probability $\gamma$ if $X=${k}$. Which $\gamma$ gives size exactly $${F(an, ad)}$?`, a: A, v: near(range(0, n).reduce((s, j) => s + (C(n, j) / D) * (j > k ? 1 : j === k ? eval2(A) : 0), 0), an / ad, 1e-9), hint: R`Size $=\P(X>${k})+\gamma\,\P(X=${k})$.`, why: [R`Under $H_0$: $\P(X>${k})=${hi ? R`\frac{${hi}}{${D}}` : "0"}$ and $\P(X=${k})=\frac{${C(n, k)}}{${D}}$.`, R`Solve $${hi ? R`\frac{${hi}}{${D}}+` : ""}\gamma\cdot\frac{${C(n, k)}}{${D}}=${F(an, ad)}$.`, R`$\gamma=${tx(A)}$. Without randomization the discrete distribution doesn't allow this size exactly.`] };
        },
        {
          lv: 3, q: R`$\phi$ is the test that rejects iff $f_1(x)>kf_0(x)$ ($k\ge0$), with size $\alpha$. $\phi'$ is another test with size at most $\alpha$. Write $\phi,\phi'\in\{0,1\}$ for “reject” $=1$. Order the proof that $\phi$ has at least the power of $\phi'$.`,
          order: [R`Consider the product $D(x)=(\phi(x)-\phi'(x))(f_1(x)-kf_0(x))$.`, R`If $f_1>kf_0$, then $\phi=1\ge\phi'$. Otherwise $\phi=0\le\phi'$. So $D(x)\ge0$ for every $x$.`, R`Integrating this inequality gives $\int(\phi-\phi')f_1\,dx\ge k\int(\phi-\phi')f_0\,dx$.`, R`The integral on the right is the size of $\phi$ minus the size of $\phi'$, which is $\ge0$. So the whole right side is $\ge0$.`, R`The integral on the left is the power of $\phi$ minus the power of $\phi'$, so this difference is $\ge0$.`],
          hint: R`Everything follows from the sign of one product.`, why: [R`Pointwise, the test $\phi$ is always on the right side of the comparison between $f_1$ and $kf_0$. Integrating turns this into a comparison of powers and sizes.`, R`The size condition is needed exactly once, to bound the right side from below by $0$.`],
        },
        {
          lv: 3, q: R`$X_1,\dots,X_n$ is a sample from $N(\mu,1)$. Use the Neyman-Pearson lemma to prove that the test that rejects for $\bar X>c$, with $\P_0(\bar X>c)=\alpha$, is uniformly most powerful of level $\alpha$ for $H_0:\mu=0$ against $H_1:\mu>0$.`,
          proof: { model: [R`Fix any $\mu_1>0$. The likelihood ratio is $\frac{L(\mu_1)}{L(0)}=\exp\left(-\frac12\sum(x_i-\mu_1)^2+\frac12\sum x_i^2\right)=\exp\left(n\mu_1\bar x-\frac{n\mu_1^2}2\right)$.`, R`Since $\mu_1>0$, this is a strictly increasing function of $\bar x$. So $\bar x>c$ is equivalent to $\frac{L(\mu_1)}{L(0)}>k$ with $k=\exp\left(n\mu_1c-\frac{n\mu_1^2}2\right)$.`, R`By the Neyman-Pearson lemma the test “reject if $\bar X>c$”, which has size $\alpha$, is most powerful among tests of level $\alpha$ for $\mu=0$ against $\mu=\mu_1$.`, R`The constant $c$ is determined by $\P_0(\bar X>c)=\alpha$ alone and doesn't depend on $\mu_1$. So the same test is most powerful against every $\mu_1>0$, which means it is UMP.`], rubric: [R`Fixes one alternative $\mu_1>0$ and simplifies the likelihood ratio`, R`Shows that a large ratio is equivalent to a large $\bar x$, using $\mu_1>0$`, R`Applies Neyman-Pearson to the simple alternative`, R`Points out that the rejection region doesn't depend on $\mu_1$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    linmod: {
      guide: {
        ideas: [
          R`**Model**: $Y_i=\beta_0+\beta_1x_i+\varepsilon_i$ with fixed $x_i$, errors uncorrelated with mean $0$ and variance $\sigma^2$. For exact tests and intervals the errors are also normal.`,
          R`**Least squares**: $\hat\beta_1=\frac{S_{xy}}{S_{xx}}$, $\hat\beta_0=\bar y-\hat\beta_1\bar x$, where $S_{xy}=\sum(x_i-\bar x)(y_i-\bar y)$ and $S_{xx}=\sum(x_i-\bar x)^2$. $\Var(\hat\beta_1)=\frac{\sigma^2}{S_{xx}}$.`,
          R`**Residual variance**: $\hat\sigma^2=\frac{\text{SSE}}{n-2}$ with $\text{SSE}=\sum(y_i-\hat y_i)^2$. $\frac{\hat\beta_1-\beta_1}{\hat\sigma/\sqrt{S_{xx}}}\sim t_{n-2}$. $R^2=1-\frac{\text{SSE}}{S_{yy}}$.`,
          R`**Matrix form**: $Y=X\beta+\varepsilon$, $\hat\beta=(X^TX)^{-1}X^TY$, $\Cov(\hat\beta)=\sigma^2(X^TX)^{-1}$. Fitted values $HY$ with the projection $H=X(X^TX)^{-1}X^T$.`,
          R`**Gauss-Markov**: least squares has the smallest variance among all *linear unbiased* estimators. **Nested models**: $F=\frac{(\text{SSE}_0-\text{SSE}_1)/q}{\text{SSE}_1/(n-p)}\sim F_{q,n-p}$ under $H_0$.`,
        ],
        approach: [
          R`Compute $\bar x,\bar y,S_{xx},S_{xy},S_{yy}$ first. Everything else follows, e.g. $\text{SSE}=S_{yy}-\frac{S_{xy}^2}{S_{xx}}$.`,
          R`Check your fit: the line passes through $(\bar x,\bar y)$, and the residuals add to $0$.`,
          R`Predicting a **new observation** adds its own $\sigma^2$ to the variance of the estimated mean.`,
          R`Look at the residuals before you trust a $t$ statistic.`,
        ],
        ex: {
          q: R`Fit a line to $(0,1),(1,3),(2,4),(3,4)$ and find $R^2$.`,
          s: [R`$\bar x=1.5$, $\bar y=3$. $S_{xx}=5$, $S_{xy}=(-1.5)(-2)+(-0.5)(0)+(0.5)(1)+(1.5)(1)=5$, $S_{yy}=6$.`, R`$\hat\beta_1=\frac55=1$ and $\hat\beta_0=3-1.5=1.5$.`, R`$\text{SSE}=6-\frac{25}5=1$, so $R^2=1-\frac16=\frac56$.`],
          a: R`$\hat y=1.5+x$, $R^2=\frac56$`,
          fig: fig.plot({ x: [-0.5, 3.6], y: [-0.5, 5.4], h: 190, step: [1, 1], fns: [{ f: (x) => 1.5 + x }], segs: [[0, 1, 0, 1.5], [1, 3, 1, 2.5], [2, 4, 2, 3.5], [3, 4, 3, 4.5]], pts: [[0, 1], [1, 3], [2, 4], [3, 4]].map((p) => [...p, ""]) }),
        },
        traps: [
          R`$R^2$ close to $1$ doesn't prove that the relation is linear, let alone causal.`,
          R`Regressing $x$ on $y$ is not the same line as $y$ on $x$.`,
          R`Two fitted coefficients cost two degrees of freedom: divide SSE by $n-2$.`,
        ],
      },
      qs: [
        (r) => {
          let x, y, sx, sxy, b; const n = 4;
          do { x = r.sample(range(0, 7), n).sort((a, c) => a - c); y = x.map((t) => r.int(0, 9)); const mx = mean(x), my = mean(y); sx = sum(x.map((t) => (t - mx) ** 2)); sxy = sum(x.map((t, i) => (t - mx) * (y[i] - my))); b = sxy / sx; } while (sum(x) % 2 || sum(y) % 2 || Math.abs(b) < 0.1 || !Number.isInteger(sxy) || !Number.isInteger(sx) || sx / f.gcd(sxy, sx) > 10);
          const X = sum(x), Y = sum(y), A = fr(sxy, sx), B = fr(Y * sx - sxy * X, n * sx), bb = (Y - b * X) / n;
          return { q: R`Find the least squares line $\hat y=\hat\beta_0+\hat\beta_1x$ for the points $${x.map((t, i) => `(${t},${y[i]})`).join(",\\ ")}$.`, a: [B, A], labels: [R`\hat\beta_0`, R`\hat\beta_1`], v: Math.abs(sum(x.map((t, i) => y[i] - bb - b * t))) < 1e-9 && Math.abs(sum(x.map((t, i) => t * (y[i] - bb - b * t)))) < 1e-9, fig: fig.plot({ x: [-0.6, 7.8], y: [-0.8, 9.8], h: 190, step: [1, 2], pts: x.map((t, i) => [t, y[i], "", { c: 2 }]), alt: "Scatterplot of the points" }), hint: R`Find $\bar x$, $\bar y$, $S_{xx}$ and $S_{xy}$.`, why: [R`$\bar x=${X / n}$, $\bar y=${Y / n}$.`, R`$S_{xx}=${sx}$ and $S_{xy}=${sxy}$, so $\hat\beta_1=\frac{${sxy}}{${sx}}${f.gcd(sxy, sx) > 1 ? "=" + F(sxy, sx) : ""}$.`, R`$\hat\beta_0=\bar y-\hat\beta_1\bar x=${Y / n}-${pT(F(sxy, sx)).replace(/^-.*/, (m) => `(${m})`)}\cdot${X / n}=${tx(B)}$.`] };
        },
        (r) => {
          const n = r.pick([10, 12, 18, 22, 27]), sx = r.pick([10, 20, 25, 40, 50]), b = r.nz(-4, 4), sxy = b * sx, sse = (n - 2) * r.int(1, 6), syy = b * b * sx + sse;
          return { q: R`A regression of $y$ on $x$ with $n=${n}$ has $S_{xx}=${sx}$, $S_{xy}=${sxy}$ and $S_{yy}=${syy}$. Find SSE, the estimate $\hat\sigma^2$ of the error variance, and $R^2$.`, a: [sse, sse / (n - 2), fr(syy - sse, syy)], labels: [R`\text{SSE}`, R`\hat\sigma^2`, "R^2"], v: [syy - 2 * b * sxy + b * b * sx, (syy * (1 - (sxy * sxy) / sx / syy)) / (n - 2), (sxy / Math.sqrt(sx * syy)) ** 2], hint: R`$\text{SSE}=S_{yy}-\frac{S_{xy}^2}{S_{xx}}$.`, why: [R`$\text{SSE}=${syy}-\frac{(${sxy})^2}{${sx}}=${syy}-${b * b * sx}=${sse}$.`, R`$\hat\sigma^2=\frac{${sse}}{${n}-2}=${sse / (n - 2)}$.`, R`$R^2=\frac{${b * b * sx}}{${syy}}${f.gcd(b * b * sx, syy) > 1 ? "=" + F(b * b * sx, syy) : ""}\approx${d4(1 - sse / syy)}$.`] };
        },
        (r) => {
          const df = +r.pick([8, 10, 18, 20]), n = df + 2, se2 = r.int(2, 5), q = r.int(2, 5), sx = q * q, b = r.pick([-1, 1]) * r.int(3, 24) / 10, t = T975[df], se = se2 / q, A = [b / se, b - t * se, b + t * se];
          return { lv: 2, q: R`A simple linear regression with $n=${n}$ gives $\hat\beta_1=${b}$, $\hat\sigma=${se2}$ and $S_{xx}=${sx}$. Find the $t$ statistic for $H_0:\beta_1=0$ and the $95\%$ confidence interval for $\beta_1$. ($t_{${df},0.975}=${t}$)`, a: A.map(d3), labels: ["t", R`\text{lower}`, R`\text{upper}`], tol: 0.011, v: Math.abs(tC(t, df) - 0.975) < 2e-4 && near((A[2] - A[1]) / 2 / t, Math.sqrt((se2 * se2) / sx)), hint: R`The standard error of $\hat\beta_1$ is $\frac{\hat\sigma}{\sqrt{S_{xx}}}$.`, why: [R`Standard error: $\frac{${se2}}{\sqrt{${sx}}}=${d4(se)}$.`, R`$t=\frac{${b}}{${d4(se)}}\approx${d3(A[0])}$ with $${df}$ degrees of freedom.`, R`Interval: $${b}\pm${t}\cdot${d4(se)}$, so $[${d3(A[1])},\ ${d3(A[2])}]$. It ${A[1] < 0 && A[2] > 0 ? "contains $0$: not significant" : "doesn't contain $0$: significant"} at the $5\%$ level.`] };
        },
        (r) => {
          const n = 2 * r.int(2, 5), L = r.int(2, 6), m = (n - 1) / 2, s1 = n * L * L, d = (2 * L) / (n - 1), s2 = sum(range(0, n - 1).map((i) => ((i - m) * d) ** 2));
          const A = fr(3 * (n - 1), n + 1);
          return { lv: 2, q: R`You may take $${n}$ observations with $x$ between $-${L}$ and $${L}$. Design I puts half at $-${L}$ and half at $${L}$. Design II spaces them evenly from $-${L}$ to $${L}$, ends included. Find $\frac{\Var_{\text{II}}(\hat\beta_1)}{\Var_{\text{I}}(\hat\beta_1)}$.`, a: A, v: s1 / s2, hint: R`$\Var(\hat\beta_1)=\frac{\sigma^2}{S_{xx}}$, so compare the values of $S_{xx}$.`, why: [R`Both designs have $\bar x=0$. Design I: $S_{xx}=${n}\cdot${L}^2=${s1}$.`, R`Design II: spacing $${F(2 * L, n - 1)}$, so $S_{xx}=\left(${F(2 * L, n - 1)}\right)^2\cdot\frac{${n}(${n}^2-1)}{12}=${F(L * L * n * (n + 1), 3 * (n - 1))}$.`, R`Ratio: $${tx(A)}$. Design I is best for the slope, but it can't reveal curvature.`] };
        },
        (r) => {
          const n = r.pick([10, 16, 20, 25]), mx = r.int(4, 10), d = r.int(1, 6), sx = r.pick([20, 40, 50, 80, 100]), s2 = r.int(2, 9), V1 = [s2 * (sx + n * d * d), n * sx], V2 = [s2 * (n * sx + sx + n * d * d), n * sx];
          return { lv: 2, q: R`A regression has $n=${n}$, $\bar x=${mx}$, $S_{xx}=${sx}$ and error variance $\sigma^2=${s2}$. At $x_0=${mx + d}$ find the variance of (i) the estimated mean response $\hat\beta_0+\hat\beta_1x_0$ and (ii) the prediction error for a new observation there.`, a: [fr(...V1), fr(...V2)], labels: [R`\text{(i)}`, R`\text{(ii)}`], v: (() => { /* (1,x0) (X'X)^-1 (1,x0)^T */ const x0 = mx + d, Sx = n * mx, Sxx = sx + n * mx * mx, D = n * Sxx - Sx * Sx, h = (Sxx - 2 * x0 * Sx + x0 * x0 * n) / D; return [s2 * h, s2 * (1 + h)]; })(), hint: R`$\hat\beta_0+\hat\beta_1x_0=\bar Y+\hat\beta_1(x_0-\bar x)$, and $\bar Y$ and $\hat\beta_1$ are uncorrelated.`, why: [R`(i) $\sigma^2\left(\frac1n+\frac{(x_0-\bar x)^2}{S_{xx}}\right)=${s2}\left(\frac1{${n}}+\frac{${d * d}}{${sx}}\right)=${F(...V1)}$.`, R`(ii) A new observation has its own independent error with variance $${s2}$: $${s2}+${F(...V1)}=${F(...V2)}$.`, R`Even with infinitely many data the prediction variance can't fall below $\sigma^2=${s2}$.`] };
        },
        (r) => {
          let x, y; do { x = r.sample(range(1, 6), 3); y = range(1, 3).map(() => r.int(1, 14)); } while (f.gcd(sum(x.map((t, i) => t * y[i])), sum(x.map((t) => t * t))) < 2);
          const a = sum(x.map((t, i) => t * y[i])), b = sum(x.map((t) => t * t)), s = r.int(2, 9);
          return { lv: 2, q: R`The model is $Y_i=\beta x_i+\varepsilon_i$ without intercept, with uncorrelated errors of variance $${s}$. The data are $${x.map((t, i) => `(${t},${y[i]})`).join(",\\ ")}$. Find the least squares estimate of $\beta$ and its variance.`, a: [fr(a, b), fr(s, b)], labels: [R`\hat\beta`, R`\Var(\hat\beta)`], v: near(maxi((t) => -sum(x.map((u, i) => (y[i] - t * u) ** 2)), -20, 20), a / b, 1e-5), hint: R`Minimize $\sum(y_i-\beta x_i)^2$ over the single parameter $\beta$.`, why: [R`The derivative $-2\sum x_i(y_i-\beta x_i)=0$ gives $\hat\beta=\frac{\sum x_iy_i}{\sum x_i^2}$. No means are subtracted here.`, R`$\hat\beta=\frac{${a}}{${b}}=${F(a, b)}$.`, R`$\Var(\hat\beta)=\frac{\sum x_i^2\sigma^2}{\left(\sum x_i^2\right)^2}=\frac{\sigma^2}{\sum x_i^2}=\frac{${s}}{${b}}${f.gcd(s, b) > 1 ? "=" + F(s, b) : ""}$.`] };
        },
        (r) => {
          let p, q, c, D; do { p = r.int(2, 9); q = r.int(2, 9); c = r.nz(-4, 4); D = p * q - c * c; } while (D < 2 || D > 40);
          const b1 = r.nz(-4, 4), b2 = r.nz(-4, 4), s = r.int(2, 6), u = p * b1 + c * b2, w = c * b1 + q * b2;
          return { lv: 2, q: R`In $Y=X\beta+\varepsilon$ with error variance $${s}$, $X^TX=\begin{pmatrix}${p}&${c}\\${c}&${q}\end{pmatrix}$ and $X^Ty=\begin{pmatrix}${u}\\${w}\end{pmatrix}$. Find $\hat\beta_1$, $\hat\beta_2$ and $\Cov(\hat\beta_1,\hat\beta_2)$.`, a: [b1, b2, fr(-c * s, D)], labels: [R`\hat\beta_1`, R`\hat\beta_2`, R`\Cov`], v: [(u * q - w * c) / D, (p * w - c * u) / D, (s * -c) / D], hint: R`Solve $X^TX\hat\beta=X^Ty$. The covariance matrix is $\sigma^2(X^TX)^{-1}$.`, why: [R`$\det X^TX=${p}\cdot${q}-${c * c}=${D}$, so $(X^TX)^{-1}=\frac1{${D}}\begin{pmatrix}${q}&${-c}\\${-c}&${p}\end{pmatrix}$.`, R`$\hat\beta_1=\frac{${q}\cdot${f.par(u)}${f.sg(-c)}\cdot${f.par(w)}}{${D}}=${b1}$ and $\hat\beta_2=\frac{${-c}\cdot${f.par(u)}+${p}\cdot${f.par(w)}}{${D}}=${b2}$.`, R`$\Cov(\hat\beta_1,\hat\beta_2)=${s}\cdot\frac{${-c}}{${D}}=${F(-c * s, D)}$.`] };
        },
        (r) => {
          const n = r.int(12, 40), p = r.int(2, 5);
          return {
            lv: 2, q: R`$X$ is an $${n}\times${p}$ matrix of rank $${p}$ with a first column of ones, and $H=X(X^TX)^{-1}X^T$. Which statements are true?`, hint: R`$H$ is the orthogonal projection onto the column space of $X$.`,
            ...some(r, [
              [R`$H^2=H$`, true, R`$H^2=X(X^TX)^{-1}X^TX(X^TX)^{-1}X^T=H$: projecting twice changes nothing.`],
              [R`$\tr H=${p}$`, true, R`$\tr H=\tr\left((X^TX)^{-1}X^TX\right)=\tr I_{${p}}=${p}$.`],
              [R`$H$ is invertible`, false, R`$H$ has rank $${p}<${n}$, so it is not invertible.`],
              [R`The residual vector is $(I-H)y$`, true, R`The fitted values are $\hat y=Hy$, so the residuals are $y-\hat y=(I-H)y$.`],
              [R`$HX=X$`, true, R`$HX=X(X^TX)^{-1}X^TX=X$: the columns of $X$ already lie in the column space.`],
              [R`The residuals are independent with equal variances if the errors are i.i.d. normal`, false, R`The residuals have covariance matrix $\sigma^2(I-H)$, which is singular and in general has unequal diagonal entries and nonzero off-diagonal ones.`],
              [R`The residuals add to $0$`, true, R`The residual vector is orthogonal to every column of $X$, in particular to the column of ones.`],
              [R`$\frac{\text{SSE}}{\sigma^2}\sim\chi^2_{${n}}$ for i.i.d. normal errors`, false, R`$I-H$ has rank $${n}-${p}$, so $\frac{\text{SSE}}{\sigma^2}\sim\chi^2_{${n - p}}$, not $\chi^2_{${n}}$.`],
            ]),
          };
        },
        (r) => {
          const k = r.int(0, 3), N = 34, xs = range(1, N).map((i) => (i / N) * 10), e = () => (r.int(-100, 100) + r.int(-100, 100)) / 100;
          const g = [(x) => 0.14 * (x - 5) ** 2 - 1.3 + 0.45 * e(), (x) => (0.1 + 0.2 * x) * e(), () => 1.1 * e(), (x, i) => (i === 24 ? 2.9 : 0.4 * e() - 0.05)][k], ys = xs.map(g);
          const T = [["The mean of $y$ is not linear in $x$; a quadratic term may help", R`The residuals are positive at both ends and negative in the middle. This leftover curve means that the mean function is misspecified.`], ["The error variance grows with $x$", R`The residuals fan out from left to right: their spread depends on $x$, so the constant-variance assumption fails. Weighted least squares or a transformation of $y$ may help.`], ["Nothing; the plot looks as the model predicts", R`The residuals form a band around $0$ with no trend, curve or change in spread.`], ["One observation is an outlier that the model doesn't explain", R`One residual is many times larger than the others. That observation should be checked.`]];
          return { lv: 1, q: R`The plot shows residuals against $x$ after fitting a straight line. What does it suggest?`, fig: fig.plot({ x: [-0.5, 11], y: [-3.3, 3.3], h: 180, step: [2, 1], nonum: true, pts: xs.map((x, i) => [x, ys[i], "", { c: 1, r: 3 }]), alt: ["Residuals with a U-shaped pattern", "Residuals whose spread increases with x", "Residuals scattered evenly around zero", "Residuals close to zero except for one large value"][k] }), mc: [T[k][0], ...T.filter((_, i) => i !== k).map((t) => t[0])], hint: R`Look for a pattern in the level, then for a pattern in the spread.`, why: [T[k][1], R`Under the model the residuals should look like noise with constant spread around $0$. ${k === 2 ? "They do here." : "They don't here."}`] };
        },
        (r) => {
          const p = r.int(3, 6), q = r.int(1, p - 2), df = r.pick([10, 15, 20, 24, 30]), n = df + p, m1 = r.int(2, 6), s1 = m1 * df, k = r.int(2, 12), s0 = s1 + q * k;
          return { lv: 2, q: R`A model with $${p}$ coefficients (intercept included) fitted to $n=${n}$ observations has $\text{SSE}=${s1}$. After dropping $${q}$ ${q > 1 ? "predictors" : "predictor"} the SSE is $${s0}$. Find the $F$ statistic for the hypothesis that the dropped ${q > 1 ? "coefficients are all" : "coefficient is"} $0$, and the denominator degrees of freedom.`, a: [fr(k, m1), df], labels: ["F", R`\text{df}`], v: [(s0 / s1 - 1) * (df / q), n - p], hint: R`Compare the increase in SSE per dropped coefficient with the error variance of the full model.`, why: [R`Numerator: $\frac{${s0}-${s1}}{${q}}=${k}$.`, R`Denominator: $\frac{${s1}}{${n}-${p}}=\frac{${s1}}{${df}}=${m1}$.`, R`$F=\frac{${k}}{${m1}}${f.gcd(k, m1) > 1 ? "=" + F(k, m1) : ""}$ with $${q}$ and $${df}$ degrees of freedom.`] };
        },
        (r) => ({
          lv: 2, q: R`Which statements about the linear model $Y=X\beta+\varepsilon$ with $\E[\varepsilon]=0$ are true?`, hint: R`Which results use only means, which use the covariance $\sigma^2I$, and which use normality?`,
          ...some(r, [
            [R`$\hat\beta$ is unbiased even if the errors have unequal variances`, true, R`$\E[\hat\beta]=(X^TX)^{-1}X^TX\beta=\beta$ uses only $\E[\varepsilon]=0$, not the variances.`],
            [R`The Gauss-Markov theorem requires normal errors`, false, R`Gauss-Markov needs only mean $0$, equal variances and uncorrelated errors. Normality isn't needed.`],
            [R`With i.i.d. normal errors the least squares estimator is also the MLE of $\beta$`, true, R`The normal log-likelihood is $-\frac1{2\sigma^2}\lVert y-X\beta\rVert^2$ plus terms without $\beta$, so maximizing it is least squares.`],
            [R`By Gauss-Markov no estimator has a smaller mean squared error than least squares`, false, R`Gauss-Markov compares only linear *unbiased* estimators. Biased ones such as ridge regression can have a smaller MSE.`],
            [R`Adding a predictor never increases SSE`, true, R`The larger model minimizes over a larger set, so SSE can't go up (and $R^2$ can't go down), even for a useless predictor.`],
            [R`A higher $R^2$ always means a better model for prediction`, false, R`$R^2$ rises with every added predictor, even pure noise, which hurts prediction on new data.`],
            [R`With i.i.d. normal errors $\hat\beta$ and $\hat\sigma^2$ are independent`, true, R`$\hat\beta$ depends on $HY$ and $\hat\sigma^2$ on $(I-H)Y$. These are uncorrelated and jointly normal, so they are independent.`],
            [R`If two predictors are exact multiples of each other, $\hat\beta$ is still unique`, false, R`If two columns of $X$ are proportional, $X^TX$ is singular and infinitely many $\hat\beta$ give the same fit.`],
          ]),
        }),
        {
          lv: 3, q: R`$Y=X\beta+\varepsilon$ with $\E[\varepsilon]=0$ and $\Cov(\varepsilon)=\sigma^2I$. Order the proof of Gauss-Markov: no linear unbiased estimator $CY$ of $\beta$ has smaller variances than $\hat\beta=(X^TX)^{-1}X^TY$.`,
          order: [R`Let $CY$ be any linear unbiased estimator and write $C=(X^TX)^{-1}X^T+D$.`, R`Unbiasedness means $CX\beta=\beta$ for all $\beta$, so $CX=I$. Since $(X^TX)^{-1}X^TX=I$, this gives $DX=0$.`, R`$\Cov(CY)=\sigma^2CC^T$. When this is expanded, the cross terms contain $DX$ or $(DX)^T$, which we just showed to be $0$.`, R`So the cross terms vanish and $\Cov(CY)=\sigma^2(X^TX)^{-1}+\sigma^2DD^T$.`, R`$DD^T$ has diagonal entries $\ge0$, so every variance is at least that of $\hat\beta$, with equality only for $D=0$.`],
          hint: R`Compare $C$ with the least squares matrix and call the difference $D$.`, why: [R`Unbiasedness forces $DX=0$, and this is exactly what kills the cross terms in the covariance.`, R`What is left is the least squares covariance plus a matrix of the form $DD^T$, whose diagonal entries are sums of squares.`],
        },
        {
          lv: 2, q: R`$Y_i=\beta_0+\beta_1x_i+\varepsilon_i$ with fixed $x_i$ (not all equal) and uncorrelated errors with mean $0$ and variance $\sigma^2$. Prove that $\hat\beta_1=\frac{\sum(x_i-\bar x)(Y_i-\bar Y)}{S_{xx}}$ is unbiased with variance $\frac{\sigma^2}{S_{xx}}$.`,
          proof: { model: [R`Since $\sum(x_i-\bar x)=0$, the term with $\bar Y$ drops out: $\hat\beta_1=\sum c_iY_i$ with $c_i=\frac{x_i-\bar x}{S_{xx}}$.`, R`The weights satisfy $\sum c_i=0$ and $\sum c_ix_i=\frac{\sum(x_i-\bar x)x_i}{S_{xx}}=\frac{\sum(x_i-\bar x)^2}{S_{xx}}=1$.`, R`Hence $\E[\hat\beta_1]=\sum c_i(\beta_0+\beta_1x_i)=\beta_0\cdot0+\beta_1\cdot1=\beta_1$.`, R`The $Y_i$ are uncorrelated with variance $\sigma^2$, so $\Var(\hat\beta_1)=\sigma^2\sum c_i^2=\sigma^2\frac{S_{xx}}{S_{xx}^2}=\frac{\sigma^2}{S_{xx}}$.`], rubric: [R`Writes $\hat\beta_1$ as a linear combination of the $Y_i$ with fixed weights`, R`Shows $\sum c_i=0$ and $\sum c_ix_i=1$ and concludes unbiasedness`, R`Uses uncorrelated errors to get $\sigma^2\sum c_i^2$ and simplifies it`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    bayes: {
      guide: {
        ideas: [
          R`**Posterior** $\propto$ **likelihood** $\times$ **prior**: $\pi(\theta\mid x)=\frac{f(x\mid\theta)\pi(\theta)}{\int f(x\mid t)\pi(t)\,dt}$. Today's posterior is tomorrow's prior.`,
          R`**Conjugate pairs**: Beta$(a,b)$ with $k$ successes and $l$ failures $\to$ Beta$(a+k,b+l)$. Gamma (shape $a$, rate $b$) with $n$ Poisson counts of sum $s$ $\to$ Gamma$(a+s,b+n)$.`,
          R`**Normal-normal**: data $N(\theta,\sigma^2)$, prior $N(m,\tau^2)$. Precisions add: $\frac1{v}=\frac1{\tau^2}+\frac n{\sigma^2}$, and the posterior mean is $v\left(\frac m{\tau^2}+\frac{n\bar x}{\sigma^2}\right)$.`,
          R`**Bayes estimators**: squared error loss $\to$ posterior mean; absolute error $\to$ posterior median; $0$-$1$ loss $\to$ posterior mode (MAP).`,
          R`**Credible interval**: a set with posterior probability $1-\alpha$. **Jeffreys prior**: $\pi(\theta)\propto\sqrt{I(\theta)}$, unaffected by reparametrization.`,
        ],
        approach: [
          R`Keep only factors that contain $\theta$, then recognize the kernel: $\theta^{a-1}(1-\theta)^{b-1}$ is Beta, $\theta^{a-1}e^{-b\theta}$ is Gamma, $e^{-\text{quadratic}}$ is normal.`,
          R`Means: Beta $\frac a{a+b}$, Gamma $\frac ab$. Modes: $\frac{a-1}{a+b-2}$ and $\frac{a-1}b$ when $a,b>1$.`,
          R`Prediction: average $\P(\text{new data}\mid\theta)$ over the posterior.`,
          R`Check: the posterior mean lies between the prior mean and the data estimate.`,
        ],
        ex: {
          q: R`Prior for a success probability: uniform on $(0,1)$. Data: $7$ successes, $3$ failures. Find the posterior and its mean.`,
          s: [R`Uniform is Beta$(1,1)$.`, R`Posterior $\propto\theta^7(1-\theta)^3$, which is Beta$(8,4)$.`, R`Mean $\frac8{12}=\frac23$, between the prior mean $\frac12$ and the MLE $0.7$.`],
          a: R`Beta$(8,4)$, mean $\frac23$`,
        },
        traps: [
          R`Beta$(a,b)$ has exponents $a-1$ and $b-1$. Off-by-one errors are the classic mistake.`,
          R`“$95\%$ probability that $\theta$ is in here” is right for a credible interval, given the prior, but not for a confidence interval.`,
          R`If the prior gives a region probability $0$, no amount of data can bring it back.`,
        ],
        fig: fig.plot({ x: [0, 1], y: [-0.2, 3.5], h: 190, step: [0.2, 1], fns: [{ f: (p) => 30 * p ** 2 * (1 - p) ** 2, dash: true, label: "prior", at: 0.3 }, { f: (p) => (f.fact(15) / f.fact(9) / f.fact(5)) * p ** 9 * (1 - p) ** 5, label: "posterior", at: 0.78 }] }),
        figcap: R`Prior Beta$(3,3)$ and posterior Beta$(10,6)$ after $7$ successes in $10$ trials. The data move the curve to the right and make it narrower.`,
      },
      qs: [
        (r) => {
          const [A, B] = r.pick([[[1, 2], [3, 4]], [[1, 3], [2, 3]], [[1, 2], [4, 5]], [[1, 4], [1, 2]]]), w = r.int(1, 4), n = r.int(3, 5), k = r.int(1, n), L = ([a, b]) => [a ** k * (b - a) ** (n - k), b ** n], la = L(A), lb = L(B), x = w * la[0] * lb[1], y = lb[0] * la[1];
          return { q: R`A coin has $\P(\text{heads})$ equal to $${F(...A)}$ (prior probability $${F(w, w + 1)}$) or $${F(...B)}$ (prior probability $\frac1{${w + 1}}$). It shows $${k}$ ${k > 1 ? "heads" : "head"} in $${n}$ flips. Find the posterior probability that $\P(\text{heads})=${F(...B)}$.`, a: fr(y, x + y), v: pmfBin(n, B[0] / B[1], k) / (pmfBin(n, B[0] / B[1], k) + w * pmfBin(n, A[0] / A[1], k)), hint: R`Multiply each prior by its likelihood, then normalize.`, why: [R`Likelihoods (without the common factor $\binom{${n}}{${k}}$): $${F(...la)}$ and $${F(...lb)}$.`, R`Prior times likelihood, in the ratio $${w}\cdot${F(...la)}:${F(...lb)}=${x / f.gcd(x, y)}:${y / f.gcd(x, y)}$.`, R`Normalize: $\frac{${y / f.gcd(x, y)}}{${(x + y) / f.gcd(x, y)}}=${F(y, x + y)}$.`.replace(/\$\\frac\{(\d+)\}\{(\d+)\}=\\frac\{\1\}\{\2\}\$/, R`$\frac{$1}{$2}$`)] };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), n = r.int(6, 20), k = r.int(1, n - 1), N = a + b + n, g = (p) => p ** (a + k - 1) * (1 - p) ** (b + n - k - 1);
          return { q: R`The prior for a success probability $\theta$ is Beta$(${a},${b})$. The data are $${k}$ ${k > 1 ? 'successes' : 'success'} in $${n}$ trials. Find the posterior mean and the posterior mode.`, a: [fr(a + k, N), fr(a + k - 1, N - 2)], labels: [R`\text{mean}`, R`\text{mode}`], v: near(num.int((p) => p * g(p), 0, 1) / num.int(g, 0, 1), (a + k) / N, 1e-6) && near(maxi((p) => (a + k - 1) * Math.log(p) + (b + n - k - 1) * Math.log(1 - p), 1e-7, 1 - 1e-7), (a + k - 1) / (N - 2), 1e-4), hint: R`Successes are added to the first parameter, failures to the second.`, why: [R`Posterior $\propto\theta^{${a - 1}+${k}}(1-\theta)^{${b - 1}+${n - k}}$: Beta$(${a + k},${b + n - k})$.`, R`Mean: $\frac{${a + k}}{${N}}${f.gcd(a + k, N) > 1 ? "=" + F(a + k, N) : ""}$.`, R`Mode: $\frac{${a + k}-1}{${N}-2}=${F(a + k - 1, N - 2)}$. (The MLE is $${F(k, n)}$.)`] };
        },
        (r) => {
          const s2 = r.pick([4, 8, 9, 12, 16]), t2 = r.pick([1, 2, 3, 4]), n = r.int(2, 12), m = r.int(0, 10), x = m + r.nz(-6, 6), V = [s2 * t2, s2 + n * t2], M = [m * s2 + n * x * t2, s2 + n * t2], g = (t) => Math.exp((-((t - m) ** 2)) / 2 / t2 - (n * (x - t) ** 2) / 2 / s2 + ((x - m) ** 2) / 2 / (t2 + s2 / n));
          return { lv: 2, q: R`$X_1,\dots,X_{${n}}$ are i.i.d. $N(\theta,${s2})$ with $\bar x=${x}$. The prior for $\theta$ is $N(${m},${t2})$. Find the posterior mean and variance.`, a: [fr(...M), fr(...V)], labels: [R`\text{mean}`, R`\text{variance}`], v: (() => { const a = Math.min(m, x) - 12 * Math.sqrt(t2), b = Math.max(m, x) + 12 * Math.sqrt(t2), T = num.int(g, a, b), e = num.int((t) => t * g(t), a, b) / T; return [e, num.int((t) => (t - e) ** 2 * g(t), a, b) / T]; })(), hint: R`Add the precisions $\frac1{${t2}}$ and $\frac{${n}}{${s2}}$.`, why: [R`Precision: $${F(1, t2)}+${F(n, s2)}=${F(s2 + n * t2, s2 * t2)}$, so the variance is $${F(...V)}$.`, R`Mean: $${F(...V)}\left(${F(m, t2)}+${F(n * x, s2)}\right)=${F(...M)}$.`.replace("+-", "-"), R`This is a weighted average of $${m}$ and $${x}$ with weight $${F(n * t2, s2 + n * t2)}$ on the data.`] };
        },
        (r) => {
          const a = r.int(2, 6), b = r.int(1, 4), n = r.int(3, 8), s = r.int(3, 30), ex = r.bool(), A = ex ? a + n : a + s, B = ex ? b + s : b + n, g = (t) => Math.exp((A - 1) * Math.log(t) - B * t - ((A - 1) * Math.log((A - 1) / B) - (A - 1)));
          return { lv: 2, q: R`The prior for $\lambda$ is Gamma with shape $${a}$ and rate $${b}$, so $\pi(\lambda)\propto\lambda${a > 2 ? `^{${a - 1}}` : ''}\,e^{-${f.co(b)}\lambda}$. The data are $${n}$ ${ex ? "exponential waiting times with rate" : "Poisson counts with mean"} $\lambda$, with sum $${s}$. Find the posterior mean of $\lambda$ and its posterior mode.`, a: [fr(A, B), fr(A - 1, B)], labels: [R`\text{mean}`, R`\text{mode}`], v: (() => { const hi = (A + 14 * Math.sqrt(A) + 20) / B, T = num.int(g, 0, hi, 4000); return near(num.int((t) => t * g(t), 0, hi, 4000) / T, A / B, 1e-5) && near(maxi((t) => (A - 1) * Math.log(t) - B * t, 1e-6, hi), (A - 1) / B, 1e-4); })(), hint: R`The likelihood is $${ex ? R`\lambda^n e^{-\lambda s}` : R`\propto\lambda^s e^{-n\lambda}`}$.`, why: [R`Likelihood: $${ex ? R`\lambda^{${n}}e^{-${s}\lambda}` : R`\propto\lambda^{${s}}e^{-${n}\lambda}`}$. ${ex ? "Here the number of observations goes into the shape and the sum into the rate." : "The sum goes into the shape and the number of observations into the rate."}`, R`Posterior $\propto\lambda^{${A - 1}}e^{-${B}\lambda}$: Gamma with shape $${A}$ and rate $${B}$.`, R`Mean $${F(A, B)}$, mode $\frac{${A}-1}{${B}}=${F(A - 1, B)}$.`] };
        },
        (r) => {
          const p = r.int(2, 6), c = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== p)), T = r.pick([
            [R`\theta^{${p}}(1-\theta)^{${c}}\ (0<\theta<1)`, R`Beta$(${p + 1},${c + 1})$`, [R`Beta$(${p},${c})$`, R`Beta$(${c + 1},${p + 1})$`, R`Binomial$(${p + c},\theta)$`], R`The Beta$(a,b)$ kernel is $\theta^{a-1}(1-\theta)^{b-1}$, so $a=${p + 1}$ and $b=${c + 1}$.`],
            [R`\theta^{${p}}e^{-${c}\theta}\ (\theta>0)`, R`Gamma with shape $${p + 1}$ and rate $${c}$`, [R`Gamma with shape $${p}$ and rate $${c}$`, R`Gamma with shape $${c + 1}$ and rate $${p}$`, R`Poisson with mean $${c}$`], R`The Gamma kernel is $\theta^{a-1}e^{-b\theta}$, so $a=${p + 1}$ and $b=${c}$.`],
            [R`e^{-${c}\theta^2+${2 * c * p}\theta}\ (\theta\in\R)`, R`$N\left(${p},\frac1{${2 * c}}\right)$`, [R`$N\left(${p},\frac1{${c}}\right)$`, R`$N\left(${2 * c * p},${c}\right)$`, R`$N\left(${2 * p},\frac1{${2 * c}}\right)$`], R`Complete the square: $-${c}(\theta-${p})^2+\text{const}$. Compare with $-\frac{(\theta-m)^2}{2v}$: $m=${p}$, $v=\frac1{${2 * c}}$.`],
            [R`\theta^{-${p + 1}}\ (\theta>${c})`, R`The density $${p}\cdot${c}^{${p}}\,\theta^{-${p + 1}}$ for $\theta>${c}$ (Pareto)`, [R`The density $${p + 1}\,\theta^{-${p + 1}}$ for $\theta>${c}$`, R`Gamma with shape $${p}$ and rate $${c}$`, R`Uniform on $(0,${c})$`], R`$\int_{${c}}^\infty\theta^{-${p + 1}}d\theta=\frac{${c}^{-${p}}}{${p}}$, so the normalizing constant is $${p}\cdot${c}^{${p}}$.`],
          ]);
          return { lv: 1, q: R`A posterior density is proportional to $${T[0]}$. Which distribution is it?`, mc: [T[1], ...T[2]], hint: R`Match the kernel, and watch the exponents.`, why: [T[3], R`So the posterior is: ${T[1]}.`] };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), k = r.int(0, 2), N = a + b, g = (p) => p ** (a - 1) * (1 - p) ** (b - 1), T = [["the next two trials are both successes", [a * (a + 1), N * (N + 1)], (p) => p * p, R`\E[\theta^2]=\frac{${a}\cdot${a + 1}}{${N}\cdot${N + 1}}`], ["the next two trials give exactly one success", [2 * a * b, N * (N + 1)], (p) => 2 * p * (1 - p), R`2\E[\theta(1-\theta)]=\frac{2\cdot${a}\cdot${b}}{${N}\cdot${N + 1}}`], ["the next two trials are both failures", [b * (b + 1), N * (N + 1)], (p) => (1 - p) ** 2, R`\E[(1-\theta)^2]=\frac{${b}\cdot${b + 1}}{${N}\cdot${N + 1}}`]][k];
          return { lv: 2, q: R`The posterior for a success probability $\theta$ is Beta$(${a},${b})$. What is the posterior predictive probability that ${T[0]}?`, a: fr(...T[1]), v: num.int((p) => T[2](p) * g(p), 0, 1) / num.int(g, 0, 1), hint: R`Average over the posterior. The trials are independent only *given* $\theta$.`, why: [R`Given $\theta$ the probability is a polynomial in $\theta$. Average it over Beta$(${a},${b})$.`, R`$${T[3]}$.`, R`$=${F(...T[1])}$. (Plugging in the posterior mean $${F(a, N)}$ would ignore the uncertainty about $\theta$.)`] };
        },
        (r) => {
          const k = r.int(2, 5), c = r.int(1, 3), T = r.pick([
            [R`${k}\theta^{${k - 1}}\ \text{on }[0,1]`.replace("^{1}", ""), [fr(k, k + 1), `(1/2)^(1/${k})`, 1], (t) => k * t ** (k - 1), 1, R`\int_0^1${k}\theta^{${k}}d\theta=${F(k, k + 1)}`, R`m^{${k}}=\frac12\text{, so }m=2^{-1/${k}}`, R`the density increases, so its maximum is at $\theta=1$`],
            [R`${k}e^{-${k}\theta}\ \text{on }[0,\infty)`, [fr(1, k), `ln(2)/${k}`, 0], (t) => k * Math.exp(-k * t), 40 / k, R`\frac1{${k}}`, R`e^{-${k}m}=\frac12\text{, so }m=\frac{\ln2}{${k}}`, R`the density decreases, so its maximum is at $\theta=0$`],
            [R`${k}(1-\theta)^{${k - 1}}\ \text{on }[0,1]`.replace("^{1}", ""), [fr(1, k + 1), `1-(1/2)^(1/${k})`, 0], (t) => k * (1 - t) ** (k - 1), 1, R`\int_0^1${k}\theta(1-\theta)^{${k - 1}}d\theta=${F(1, k + 1)}`.replace("^{1}d", "d"), R`(1-m)^{${k}}=\frac12\text{, so }m=1-2^{-1/${k}}`, R`the density decreases, so its maximum is at $\theta=0$`],
          ]);
          return { lv: 2, q: R`The posterior density of $\theta$ is $${T[0]}$. Find the Bayes estimates under squared error loss, absolute error loss, and $0$-$1$ loss (the MAP estimate).`, a: T[1], labels: [R`\text{squared}`, R`\text{absolute}`, R`\text{MAP}`], form: "any", v: near(num.int((t) => t * T[2](t), 0, T[3]), MQ.val(T[1][0], {}), 1e-5) && near(num.int(T[2], 0, MQ.val(T[1][1], {})), 0.5, 1e-6), hint: R`Mean, median, mode.`, why: [R`Squared error: posterior mean, $${T[4]}$.`, R`Absolute error: posterior median, $${T[5]}$.`, R`MAP: ${T[6]}.`] };
        },
        (r) => {
          const k = r.int(2, 9), T = r.pick([
            [R`Binomial with $${k}$ trials and success probability $\theta$`, R`\theta^{-1/2}(1-\theta)^{-1/2}`, [R`1`, R`\theta^{-1}(1-\theta)^{-1}`, R`\theta^{1/2}(1-\theta)^{1/2}`], R`\frac{${k}}{\theta(1-\theta)}`],
            [R`Poisson with mean $\theta$ ($${k}$ observations)`, R`\theta^{-1/2}`, [R`\theta^{-1}`, R`1`, R`e^{-\theta}`], R`\frac{${k}}\theta`],
            [R`Exponential with rate $\theta$ ($${k}$ observations)`, R`\theta^{-1}`, [R`\theta^{-1/2}`, R`\theta^{-2}`, R`1`], R`\frac{${k}}{\theta^2}`],
            [R`$N(\theta,${k})$`, R`1`, [R`\theta^{-1}`, R`e^{-\theta^2/${2 * k}}`, R`|\theta|^{-1/2}`], R`\frac1{${k}}`],
            [R`$N(${k},\theta)$ with unknown variance $\theta$`, R`\theta^{-1}`, [R`\theta^{-1/2}`, R`\theta^{-2}`, R`1`], R`\frac1{2\theta^2}`],
          ]);
          return { lv: 2, q: R`Model: ${T[0]}. To what is the Jeffreys prior for $\theta$ proportional?`, mc: [T[1], ...T[2]].map((x) => `$${x}$`), hint: R`Take the square root of the Fisher information.`, why: [R`Fisher information: $I(\theta)=${T[3]}$.`, R`$\sqrt{I(\theta)}\propto ${T[1]}$. Constant factors don't matter.`] };
        },
        (r) => {
          const n = r.int(2, 6), a = r.int(1, 4), M = r.int(3, 12), th = r.int(1, M - 1), [c, k] = r.pick([[95, 20], [90, 10], [99, 100]]), p = n + a;
          return { lv: 3, q: R`$${n}$ observations from the uniform distribution on $(0,\theta)$ have maximum $${M}$. The prior is $\pi(\theta)\propto\theta^{-${a + 1}}$ for $\theta>${th}$. Find the $u$ for which $[${M},u]$ has posterior probability $${c / 100}$.`, a: `${M}*${k}^(1/${p})`, form: "any", v: (() => { const u = M * k ** (1 / p), g = (t) => Math.exp(-p * t); /* theta = M e^t */ return Math.abs(num.int(g, 0, Math.log(u / M)) / num.int(g, 0, 40 / p, 4000) - c / 100) < 1e-5; })(), hint: R`The likelihood is $\theta^{-${n}}$ for $\theta\ge${M}$ and $0$ otherwise.`, why: [R`Posterior $\propto\theta^{-${n}}\cdot\theta^{-${a + 1}}=\theta^{-${p + 1}}$ for $\theta\ge${M}$. The data cut off everything below $${M}$.`, R`$\P(\theta>u\mid x)=\left(\frac{${M}}u\right)^{${p}}$. Set this equal to $${1 / k}$.`, R`$u=${M}\cdot${k}^{1/${p}}\approx${d3(M * k ** (1 / p))}$. Since the density decreases, this is also the shortest such interval.`] };
        },
        (r) => {
          const n = r.int(5, 10), k = r.int(0, n), A = [C(n, k) * (n + 1), 2 ** n];
          return { lv: 3, q: R`$H_0:\theta=\frac12$. Under $H_1$, $\theta$ is uniform on $(0,1)$. The data are $${k}$ ${k === 1 ? 'success' : 'successes'} in $${n}$ trials. Find the Bayes factor $\frac{\P(\text{data}\mid H_0)}{\P(\text{data}\mid H_1)}$, and $\P(H_0\mid\text{data})$ if both hypotheses have prior probability $\frac12$.`, a: [fr(...A), fr(A[0], A[0] + A[1])], labels: [R`\text{Bayes factor}`, R`\P(H_0\mid\text{data})`], v: (() => { const b = pmfBin(n, 0.5, k) / num.int((p) => pmfBin(n, p, k), 0, 1); return [b, b / (1 + b)]; })(), hint: R`Under $H_1$ integrate the binomial probability over $\theta$. The result is the same for every number of successes.`, why: [R`$\P(\text{data}\mid H_0)=\frac{\binom{${n}}{${k}}}{2^{${n}}}=\frac{${C(n, k)}}{${2 ** n}}$.`, R`$\P(\text{data}\mid H_1)=\int_0^1\binom{${n}}{${k}}\theta^{${k}}(1-\theta)^{${n - k}}d\theta=\frac1{${n + 1}}$.`, R`Bayes factor $B=${F(...A)}$, and $\P(H_0\mid\text{data})=\frac B{1+B}=${F(A[0], A[0] + A[1])}$.`] };
        },
        (r) => {
          const q = r.int(2, 7), n = q * q, k = 2 * (q + 1), ty = r.bool();
          if (ty) return { lv: 3, q: R`$X\sim$ Binomial$(${n},\theta)$ and $\theta$ has the prior Beta$\left(${F(q, 2)},${F(q, 2)}\right)$. Show that the Bayes estimator under squared error loss has the same mean squared error for every $\theta$. What is this MSE?`, a: fr(1, k * k), v: (() => { const g = (p) => num.sum((x) => ((x + q / 2) / (n + q) - p) ** 2 * pmfBin(n, p, x), 0, n), u = g(0.2), w = g(0.7); return Math.abs(u - w) < 1e-9 ? u : -1; })(), hint: R`The estimator is $\frac{X+${F(q, 2)}}{${n + q}}$. Compute variance plus squared bias.`, why: [R`Posterior mean: $\frac{X+${F(q, 2)}}{${n}+${q}}$. Variance: $\frac{${n}\theta(1-\theta)}{${n + q}^2}$. Bias: $\frac{${q}(\frac12-\theta)}{${n + q}}$.`, R`$\text{MSE}=\frac{${n}\theta(1-\theta)+${n}(\frac12-\theta)^2}{${n + q}^2}=\frac{${n}\cdot\frac14}{${n + q}^2}$, because $\theta(1-\theta)+(\frac12-\theta)^2=\frac14$.`, R`$=${F(1, k * k)}$. A Bayes estimator with constant risk is minimax.`] };
          const a = r.int(1, 4), b = r.int(1, 4), N = r.int(5, 12), [u, w] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3]]), mse = N * u * (w - u) + (a * (w - u) - b * u) ** 2, D = w * w * (N + a + b) ** 2;
          return { lv: 3, q: R`$X\sim$ Binomial$(${N},\theta)$ with prior Beta$(${a},${b})$. Find the mean squared error of the posterior mean, as an estimator of $\theta$, when the true value is $\theta=${F(u, w)}$.`, a: fr(mse, D), v: num.sum((x) => ((x + a) / (N + a + b) - u / w) ** 2 * pmfBin(N, u / w, x), 0, N), hint: R`The estimator is $\frac{X+${a}}{${N + a + b}}$. Use variance plus squared bias.`, why: [R`Variance: $\frac{${N}\cdot${F(u, w)}\cdot${F(w - u, w)}}{${N + a + b}^2}=${F(N * u * (w - u), D)}$.`, R`Bias: $\frac{${N}\cdot${F(u, w)}+${a}}{${N + a + b}}-${F(u, w)}=${F(a * (w - u) - b * u, w * (N + a + b))}$.`, R`$\text{MSE}=${F(mse, D)}\approx${d4(mse / D)}$, compared with $${F(u * (w - u), w * w * N)}\approx${d4((u * (w - u)) / (w * w * N))}$ for the MLE $\frac X{${N}}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which statements about Bayesian inference are true?`, hint: R`What does the posterior depend on?`,
          ...some(r, [
            [R`The posterior depends on the data only through a sufficient statistic`, true, R`In $\pi(\theta)g(T(x),\theta)h(x)$ the factor $h(x)$ cancels on normalizing, so only $T(x)$ matters.`],
            [R`Updating on the first half of independent data and then on the second half gives the same posterior as using all data at once`, true, R`The likelihood of independent data is a product, so updating in stages multiplies the same factors.`],
            [R`With a uniform prior on $(0,1)$ for a proportion, the posterior mean equals the MLE`, false, R`With a uniform prior the posterior *mode* is the MLE $\frac kn$. The mean is $\frac{k+1}{n+2}$.`],
            [R`A uniform prior for $\theta$ is also uniform for $\theta^2$`, false, R`If $\theta$ is uniform on $(0,1)$, $\theta^2$ has density $\frac1{2\sqrt y}$: flat priors depend on the parametrization.`],
            [R`As $n\to\infty$, two different positive continuous priors lead to nearly the same posterior in regular models`, true, R`The log-likelihood grows like $n$ while the log-prior stays fixed, so the likelihood dominates.`],
            [R`An improper prior always gives a proper posterior`, false, R`The prior $\frac1{\theta(1-\theta)}$ with $0$ successes in $n$ trials gives $\theta^{-1}(1-\theta)^{n-1}$, which has infinite integral.`],
            [R`If the prior puts probability $0$ on $\theta>1$, enough data can still make the posterior put positive probability there`, false, R`The posterior is prior times likelihood, so it stays $0$ wherever the prior is $0$.`],
            [R`The posterior mean minimizes the posterior expected squared error`, true, R`$\E[(\theta-a)^2\mid x]=\Var(\theta\mid x)+(\E[\theta\mid x]-a)^2$ is smallest at $a=\E[\theta\mid x]$.`],
          ]),
        }),
        {
          lv: 3, q: R`$\bar X\mid\theta\sim N\left(\theta,\frac{\sigma^2}n\right)$ with $\sigma^2$ known, and $\theta\sim N(m,\tau^2)$. Order the derivation of the posterior.`,
          order: [R`Posterior $\propto$ likelihood $\times$ prior $\propto\exp\left(-\frac{n(\bar x-\theta)^2}{2\sigma^2}-\frac{(\theta-m)^2}{2\tau^2}\right)$.`, R`Expand this exponent in powers of $\theta$ and drop terms without $\theta$: $-\frac12\left(\frac n{\sigma^2}+\frac1{\tau^2}\right)\theta^2+\left(\frac{n\bar x}{\sigma^2}+\frac m{\tau^2}\right)\theta$.`, R`Name the coefficients $\frac1v=\frac n{\sigma^2}+\frac1{\tau^2}$ and $\frac\mu v=\frac{n\bar x}{\sigma^2}+\frac m{\tau^2}$. The exponent becomes $-\frac{\theta^2}{2v}+\frac{\mu\theta}v$.`, R`Complete the square: $-\frac{(\theta-\mu)^2}{2v}$ plus a constant.`, R`This is the kernel of $N(\mu,v)$, so $\theta\mid\bar x\sim N(\mu,v)$.`],
          hint: R`Multiply, expand, collect, complete the square, recognize.`, why: [R`Constants in $\theta$ may be dropped at every step, because the posterior is normalized at the end.`, R`The result shows that precisions add, and that the mean is a precision-weighted average of $\bar x$ and $m$.`],
        },
        {
          lv: 2, q: R`$X\mid\theta\sim$ Binomial$(n,\theta)$ and $\theta\sim$ Beta$(a,b)$ with $a,b>0$. Prove that $\theta\mid X=k$ is Beta$(a+k,\,b+n-k)$, and that its mean is a weighted average of the prior mean and $\frac kn$.`,
          proof: { model: [R`For $0<\theta<1$, $\pi(\theta\mid k)\propto\binom nk\theta^k(1-\theta)^{n-k}\cdot\theta^{a-1}(1-\theta)^{b-1}\propto\theta^{a+k-1}(1-\theta)^{b+n-k-1}$. Factors without $\theta$ were dropped.`, R`This is the kernel of Beta$(a+k,b+n-k)$, with both parameters positive. Two densities that are proportional are equal, since both integrate to $1$. So this is the posterior.`, R`Its mean is $\frac{a+k}{a+b+n}$.`, R`Write this as $\frac{a+b}{a+b+n}\cdot\frac a{a+b}+\frac n{a+b+n}\cdot\frac kn$. The weights are positive and add to $1$, so it is a weighted average of the prior mean $\frac a{a+b}$ and the observed proportion $\frac kn$.`], rubric: [R`Multiplies likelihood and prior and keeps only factors with $\theta$`, R`Identifies the Beta kernel and argues that the normalizing constant is determined`, R`Splits the posterior mean with weights $\frac{a+b}{a+b+n}$ and $\frac n{a+b+n}$`] },
        },
      ],
    },
  });

  function eval2(s) { const [a, b] = String(s).split("/").map(Number); return b ? a / b : a; }
})();
