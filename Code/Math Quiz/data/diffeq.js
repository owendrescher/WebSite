/* Differential Equations */
(function () {
  const { f, fig, num } = MQ, R = String.raw, T = MQ.tex, V = MQ.val;
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const st = (c, v) => (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
  const s0 = (c, v) => (c ? st(c, v) : "");
  const pw = (n, v = "x") => (n === 0 ? "1" : n === 1 ? v : `${v}^{${n}}`);
  /* typed e^(k v) and typed sums c1*e1+c2*e2 that drop zero terms */
  const E = (k, v = "x") => (k === 0 ? "" : `e^(${k === 1 ? "" : k === -1 ? "-" : k + "*"}${v})`);
  const S = (...t) => t.filter((q) => V(String(q[0])) !== 0).map((q) => (q[1] ? (String(q[0]) === "1" ? q[1] : String(q[0]) === "-1" ? `-${q[1]}` : `${String(q[0]).includes("/") || q[0] < 0 ? `(${q[0]})` : q[0]}*${q[1]}`) : `(${q[0]})`)).join("+").replace(/\+-/g, "-") || "0";
  const te = (k, v = "x") => (k === 0 ? "1" : `e^{${f.co(k)}${v}}`);
  const d2 = (g, x, h = 1e-2) => (-g(x + 2 * h) + 16 * g(x + h) - 30 * g(x) + 16 * g(x - h) - g(x - 2 * h)) / (12 * h * h);
  /* does the typed solution satisfy F(x,y,y',y'') = 0 ? */
  const sol = (an, F, xs = [0.3, 0.7, 1.1], v = "x") => xs.every((x) => { const g = (u) => V(an, { [v]: u }), a = g(x), b = num.d(g, x), c = d2(g, x); return Math.abs(F(x, a, b, c)) < 1e-4 * (1 + Math.abs(a) + Math.abs(b) + Math.abs(c)); });
  const at = (an, x, y, yp, v = "x") => { const g = (u) => V(an, { [v]: u }); return near(g(x), y, 1e-6) && (yp === undefined || near(num.d(g, x), yp, 1e-4)); };
  const lhs = (a, b) => `y''${s0(a, "y'")}${s0(b, "y")}`;
  const chr = (a, b) => f.poly([1, a, b], "r");
  const lin2 = (p) => `(${f.poly([1, -p], "r")})`;

  const sm = (a) => (a === 0 ? "s" : `(s${a > 0 ? "-" + a : "+" + -a})`);
  const lap = (g, s, n = 1000) => num.int((t) => Math.exp(-s * t) * g(t), 0, 14, n);
  /* trajectory of a 2D system as a parametric curve; stops when it leaves the box |x|,|y| <= B */
  const orbit = (F, p, B, h, n, c, pos) => {
    const P = [[...p]], g = (dir) => { let [x, y] = p; const out = []; for (let i = 0; i < n; i++) { const H = h * dir, k1 = F(x, y), k2 = F(x + (H / 2) * k1[0], y + (H / 2) * k1[1]), k3 = F(x + (H / 2) * k2[0], y + (H / 2) * k2[1]), k4 = F(x + H * k3[0], y + H * k3[1]); x += (H / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += (H / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); if (Math.abs(x) > B || Math.abs(y) > B) break; out.push([x, y]); } return out; };
    const A = [...(pos ? [] : g(-1).reverse()), ...P, ...g(1)], q = (t) => A[Math.min(A.length - 1, Math.round(t * (A.length - 1)))];
    return { x: (t) => q(t)[0], y: (t) => q(t)[1], t: [0, 1], c };
  };
  const kind = (A) => { const t = A[0][0] + A[1][1], d = f.det(A), D = t * t - 4 * d; return d < 0 ? "saddle" : d === 0 || D === 0 ? "degenerate" : D > 0 ? (t < 0 ? "stable node" : "unstable node") : t === 0 ? "center" : t < 0 ? "stable spiral" : "unstable spiral"; };
  const phase = (A, start) => {
    const F = (x, y) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y], L = start ? Math.max(3, 1.6 * Math.hypot(...start)) : 3, sp = Math.hypot(...A.flat());
    const S0 = start ? [start] : [[1.5, 0.4], [-1.5, -0.4], [0.4, -1.5], [-0.4, 1.5]];
    const ar = S0.map(([x, y]) => { const v = F(x, y), n = Math.hypot(...v) / (L * 0.13); return [x, y, x + v[0] / n, y + v[1] / n, { c: 2, arrow: true, w: 2.4 }]; });
    return fig.field({ x: [-L, L], y: [-L, L], v: F, n: 13, w: 270, h: 270, par: S0.map((p) => orbit(F, p, L * 1.3, 0.03 / sp, 1200, 2, !!start)), segs: ar, pts: start ? [[...start, ""]] : [] });
  };

  MQ.add("diffeq", {
    separable: {
      guide: {
        ideas: [
          R`**Separable:** $y'=g(x)h(y)$. Write $\dfrac{dy}{h(y)}=g(x)\,dx$, integrate both sides, then use the initial condition.`,
          R`**First-order linear:** $y'+p(x)y=q(x)$. Multiply by the integrating factor $\mu=e^{\int p\,dx}$, and the left side becomes $(\mu y)'$.`,
          R`Zeros of $h(y)$ give constant solutions, which are lost when you divide by $h(y)$.`,
          R`A linear equation has a solution as long as $p$ and $q$ are continuous. A nonlinear one can blow up at a finite $x$ that you can't see in the equation.`,
        ],
        approach: [
          R`Try to separate. If you can't, check whether it's linear in $y$.`,
          R`Linear: put it in standard form first (coefficient of $y'$ equal to $1$), then find $\mu$.`,
          R`Add $C$ at the moment you integrate, and find it before you simplify.`,
          R`**Bernoulli** $y'+py=qy^n$: put $u=y^{1-n}$ to make it linear.`,
        ],
        ex: [
          { q: R`Solve $y'=2xy^2$, $\;y(0)=1$.`, s: [R`$\int y^{-2}dy=\int2x\,dx$, so $-\frac1y=x^2+C$.`, R`$y(0)=1$ gives $C=-1$.`], a: R`$y=\dfrac1{1-x^2}$, valid for $-1<x<1$` },
          { q: R`Solve $xy'+2y=4x^2$, $\;y(1)=3$, $x>0$.`, s: [R`Standard form $y'+\frac2xy=4x$, so $\mu=e^{2\ln x}=x^2$.`, R`$(x^2y)'=4x^3$, so $x^2y=x^4+C$ and $C=2$.`], a: R`$y=x^2+\dfrac2{x^2}$` },
        ],
        traps: [
          R`Adding $C$ at the end: $y=e^x+C$ doesn't solve $y'=y$. It should be $y=Ce^x$.`,
          R`Computing $\mu$ before dividing by the coefficient of $y'$.`,
          R`Forgetting to multiply the right side by $\mu$.`,
        ],
        fig: fig.plot({ x: [-0.3, 3], y: [-2.5, 3.5], fns: [-2, -1, 0, 1, 2].map((C) => ({ f: (x) => 1 + C * Math.exp(-x), c: C === 2 ? 2 : 1, w: C === 2 ? 2.8 : 1.6 })), pts: [[0, 3, ""]] }),
        figcap: R`Solutions $y=1+Ce^{-x}$ of $y'+y=1$. An initial condition such as $y(0)=3$ picks one of them.`,
      },
      qs: [
        (r) => {
          const k = r.nz(-4, 4), n = r.int(1, 3), A = r.pick([2, 3, 4, 5, -2, -3]), c = f.fr(k, n + 1), an = `${A}*e^((${c})*x^${n + 1})`;
          return {
            q: R`Solve $y'=${f.co(k)}${pw(n)}y$, $\;y(0)=${A}$.`, a: an, show: R`$y=${A}e^{${T(`(${c})*x^${n + 1}`)}}$`, v: sol(an, (x, y, p) => p - k * x ** n * y) && at(an, 0, A),
            hint: R`Divide by $y$ and integrate both sides.`,
            why: [R`$\int\frac{dy}y=\int ${f.co(k)}${pw(n)}\,dx$, so $\ln|y|=${T(`(${c})*x^${n + 1}`)}+C$.`, R`$y=Ae^{${T(`(${c})*x^${n + 1}`)}}$.`, R`$y(0)=A=${A}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 6), a = r.int(1, 6), s = r.pick([1, -1]), n = r.pick([1, 3]), c = f.fr(2 * k, n + 1), an = `${s === 1 ? "" : "-"}sqrt((${c})*x^${n + 1}+${a * a})`;
          return {
            q: R`Solve $y'=\dfrac{${f.co(k)}${pw(n)}}{y}$, $\;y(0)=${s * a}$.`, a: an, v: sol(an, (x, y, p) => p - (k * x ** n) / y) && at(an, 0, s * a),
            hint: R`$y\,dy=${f.co(k)}${pw(n)}\,dx$. The initial value decides the sign of the root.`,
            why: [R`$\frac{y^2}2=${T(`(${f.fr(k, n + 1)})*x^${n + 1}`)}+C$.`, R`$y(0)=${s * a}$ gives $C=\frac{${a * a}}2$, so $y^2=${T(`(${c})*x^${n + 1}+${a * a}`)}$.`, R`$y(0)$ is ${s > 0 ? "positive" : "negative"}, so take the ${s > 0 ? "positive" : "negative"} root: $y=${T(an)}$.`],
          };
        },
        (r) => {
          const C = r.pick([1, 2, 3, 4, 5].map((k) => [k, 0]).concat([[1, 1], [2, 1], [3, 1]])), [k, n] = C, b = r.int(1, 5), nn = n + 1;
          /* y' = k x^n y^2, y(0)=1/b : 1/y = b - k x^nn/nn */
          const an = `1/(${b}-(${f.fr(k, nn)})*x^${nn})`, bl = n ? `sqrt(${f.fr(2 * b, k)})` : f.fr(b, k), B = V(bl);
          return {
            lv: 2, q: R`Solve $y'=${f.co(k)}${n ? "x" : ""}y^2$, $\;y(0)=${f.frac(1, b)}$. For which $x>0$ does the solution blow up?`, a: [an, bl], labels: ["y", R`x_{\infty}`], v: sol(an, (x, y, p) => p - k * x ** n * y * y, [0.05, 0.1, -0.2]) && at(an, 0, 1 / b) && V(an, { x: B * 0.9999 }) > 500,
            whyfig: fig.plot({ x: [-B * 0.6, B * 1.4], y: [-1, 12 / b], h: 200, fns: [{ f: (x) => (x < B * 0.995 ? 1 / (b - (k * x ** nn) / nn) : NaN) }], segs: [[B, -1, B, 12 / b, { dash: true }]] }),
            hint: R`$\int y^{-2}dy=-\frac1y$. Then look for a zero of the denominator.`,
            why: [R`$-\frac1y=${T(`(${f.fr(k, nn)})*x^${nn}`)}+C$ with $C=-${b}$.`, R`$y=${T(an)}$.`, R`The denominator is $0$ at $x=${T(bl)}$, and $y\to\infty$ there, even though the equation itself looks harmless at that $x$.`],
          };
        },
        (r) => {
          const P = [
            ((k) => [R`y'+${f.co(k)}y=x`, `e^(${k}*x)`, `${k}`, R`${f.co(k)}x`, (x) => k])(r.int(2, 6)),
            ((k) => [R`y'-${f.co(k)}y=\sin x`, `e^(-${k}*x)`, `-${k}`, R`-${f.co(k)}x`, (x) => -k])(r.int(2, 6)),
            ((k) => [R`xy'+${f.co(k)}y=\cos x,\;x>0`, `x^${k}`, R`\frac{${k}}x`, R`${k}\ln x`, (x) => k / x])(r.int(2, 6)),
            ((k) => [R`y'+${f.co(2 * k)}xy=x^3`, `e^(${k}*x^2)`, `${2 * k}x`, R`${f.co(k)}x^2`, (x) => 2 * k * x])(r.int(1, 4)),
            ((k) => [R`(x^2+1)y'+${f.co(2 * k)}xy=1`, `(x^2+1)^${k}`, R`\frac{${2 * k}x}{x^2+1}`, R`${k === 1 ? "" : k}\ln(x^2+1)`, (x) => (2 * k * x) / (x * x + 1)])(r.int(1, 3)),
            ((k) => [R`y'\cos x+${f.co(k)}y\sin x=1,\;|x|<\tfrac\pi2`, `1/cos(x)^${k}`, R`${f.co(k)}\tan x`, R`-${k === 1 ? "" : k}\ln(\cos x)`, (x) => k * Math.tan(x)])(r.int(1, 3)),
          ], x = r.pick(P);
          const g = (u) => V(x[1], { x: u });
          return {
            q: R`Find an integrating factor $\mu(x)$ for $${x[0]}$. Take the constant of integration to be $0$.`, a: x[1], dom: "unit", v: [0.3, 0.7, 0.9].every((u) => near(num.d(g, u) / g(u), x[4](u), 1e-5)),
            hint: R`Divide so that $y'$ has coefficient $1$. Then $\mu=e^{\int p\,dx}$.`,
            why: [R`In standard form $p(x)=${x[2]}$.`, R`$\int p\,dx=${x[3]}$.`, R`$\mu=e^{${x[3]}}${/ln/.test(x[3]) ? `=${T(x[1])}` : ""}$.`],
          };
        },
        (r) => {
          let a, c, b, y0, k;
          do { a = r.nz(-4, 4); c = r.nz(-4, 4); k = r.nz(-4, 4); b = k * (a + c); y0 = r.int(-4, 6); } while (a + c === 0 || y0 === k);
          const an = S([k, E(c)], [y0 - k, E(-a)]);
          return {
            q: R`Solve $y'${st(a, "y")}=${f.co(b)}${te(c)}$, $\;y(0)=${y0}$.`, a: an, v: sol(an, (x, y, p) => p + a * y - b * Math.exp(c * x)) && at(an, 0, y0),
            hint: R`The integrating factor is $${te(a)}$.`,
            why: [R`$(${te(a)}y)'=${f.co(b)}${te(a + c)}$, so $${te(a)}y=${f.co(k)}${te(a + c)}+C$.`, R`$y=${T(S([k, E(c)]))}+C${te(-a)}$.`, R`$y(0)=${k}+C=${y0}$, so $C=${y0 - k}$ and $y=${T(an)}$.`],
          };
        },
        (r) => {
          let n, m, k, b, y0;
          do { n = r.int(1, 4); m = r.int(1, 4); k = r.nz(-3, 3); b = k * (n + m); y0 = r.int(-3, 6); } while (y0 === k);
          const an = S([k, m === 1 ? "x" : `x^${m}`], [y0 - k, `x^(-${n})`]);
          return {
            q: R`Solve $xy'+${f.co(n)}y=${f.co(b)}${pw(m)}$ for $x>0$, with $y(1)=${y0}$.`, a: an, dom: "pos", v: sol(an, (x, y, p) => x * p + n * y - b * x ** m, [0.6, 1.1, 1.8]) && at(an, 1, y0),
            hint: R`Divide by $x$ first. The integrating factor is a power of $x$.`,
            why: [R`$y'+\frac{${n}}xy=${f.co(b)}${m === 1 ? "" : pw(m - 1)}$, so $\mu=e^{${f.co(n)}\ln x}=${pw(n)}$.`, R`$(${n === 1 ? "x" : pw(n)}y)'=${f.co(b)}${pw(n + m - 1)}$, so $${pw(n)}y=${f.co(k)}${pw(n + m)}+C$.`, R`$x=1$: $${y0}=${k}+C$, so $C=${y0 - k}$. Dividing by $${pw(n)}$: $y=${T(an)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), k = r.int(1, 4), b = a * k, d = r.pick([1, 2, 3].filter((x) => x !== k).concat(k + 1)), an = `1/(${S([k, ""], [d - k, E(a)])})`;
          return {
            lv: 3, q: R`Solve the Bernoulli equation $y'+${f.co(a)}y=${f.co(b)}y^2$, $\;y(0)=${f.frac(1, d)}$.`, a: an, v: sol(an, (x, y, p) => p + a * y - b * y * y, d > k ? [0.1, 0.4, 0.8] : [0.01, 0.03, -0.1]) && at(an, 0, 1 / d),
            hint: R`Put $u=1/y$. Then $u'=-y'/y^2$.`,
            why: [R`Divide by $-y^2$: with $u=\frac1y$, $\;u'-${f.co(a)}u=-${b}$.`, R`This linear equation has solution $u=${k}+C${te(a)}$.`, R`$u(0)=${d}$ gives $C=${d - k}$, so $y=${T(an)}$.`],
          };
        },
        (r) => {
          const Q = [[R`y'=xy+x`, 1, 1], [R`y'=x+y`, 0, 1], [R`y'=e^{x+y}`, 1, 0], [R`y'=x^2y^2`, 1, 0], [R`y'=x^2+y^2`, 0, 0], [R`xy'=y+x^2e^x`, 0, 1], [R`y'=\sin(x)\,y`, 1, 1], [R`y'=\cos(xy)`, 0, 0], [R`y'=\frac{1+y^2}{x}`, 1, 0], [R`y'=y-xy^3`, 0, 0]];
          const nm = ["neither separable nor linear", "linear but not separable", "separable but not linear", "both separable and linear"], cat = r.int(0, 3), is = (q) => q[1] * 2 + q[2], good = r.pick(Q.filter((q) => is(q) === cat)), bad = r.sample(Q.filter((q) => is(q) !== cat), 3);
          return {
            lv: 2, q: R`Which equation is **${nm[cat]}**?`, mc: [good, ...bad].map((q) => `$${q[0]}$`), hint: R`Separable: the right side factors as (function of $x$) times (function of $y$). Linear: $y$ and $y'$ appear only to the first power.`,
            why: [R`$${good[0]}$ is ${nm[cat]}.`, ...bad.map((q) => R`$${q[0]}$ is ${nm[is(q)]}.`)],
          };
        },
        {
          lv: 2, q: R`Where is the first mistake in solving $y'=y$, $y(0)=3$?`, keep: true, ans: 2,
          mc: [R`$\frac{dy}y=dx$ for $y\ne0$`, R`$\ln|y|=x+C$`, R`$y=e^x+C$`, R`$y(0)=1+C=3$, so $C=2$ and $y=e^x+2$`],
          hint: R`Exponentiate $x+C$ carefully.`,
          why: [R`$e^{x+C}=e^C\cdot e^x$, so the constant multiplies: $y=Ae^x$.`, R`With $y(0)=3$, $y=3e^x$.`, R`Check the claimed answer: $(e^x+2)'=e^x\ne e^x+2$.`],
        },
      ],
    },

    exact: {
      guide: {
        ideas: [
          R`$M\,dx+N\,dy=0$ is **exact** if it's $dF=0$ for some $F$. On a region without holes this happens exactly when $M_y=N_x$. The solutions are the level curves $F(x,y)=C$.`,
          R`If it isn't exact, an integrating factor may fix it. If $\dfrac{M_y-N_x}N$ depends only on $x$, then $\mu=e^{\int\frac{M_y-N_x}Ndx}$ works.`,
          R`A **slope field** draws the slope $f(x,y)$ of $y'=f(x,y)$ at many points. Solution curves follow it.`,
          R`**Existence and uniqueness:** if $f$ and $f_y$ are continuous near $(x_0,y_0)$, there is exactly one solution through that point. Then solution curves can't cross.`,
          R`**Euler's method:** $y_{k+1}=y_k+h\,f(x_k,y_k)$.`,
        ],
        approach: [
          R`Exact: integrate $M$ in $x$, add an unknown $g(y)$, then match $F_y=N$ to find $g$.`,
          R`Matching fields: look at where slopes are zero, whether they depend only on $x$ or only on $y$, and the sign in one quadrant.`,
          R`Autonomous $y'=f(y)$: the zeros are equilibria. $f>0$ just below and $f<0$ just above means stable.`,
          R`Differentiate the equation itself to get $y''$ and concavity without solving.`,
        ],
        ex: {
          q: R`Solve $(2xy+3)\,dx+(x^2-4y)\,dy=0$.`,
          s: [R`$M_y=2x=N_x$: exact.`, R`$F=\int(2xy+3)\,dx=x^2y+3x+g(y)$.`, R`$F_y=x^2+g'(y)=x^2-4y$, so $g=-2y^2$.`],
          a: R`$x^2y+3x-2y^2=C$`,
        },
        traps: [
          R`Writing $F=\int M\,dx+\int N\,dy$ counts shared terms twice.`,
          R`Check $M_y=N_x$, not $M_x=N_y$.`,
          R`$f$ continuous alone gives existence but not uniqueness: $y'=3y^{2/3}$, $y(0)=0$ has solutions $y=0$ and $y=x^3$.`,
        ],
        fig: fig.field({ x: [-3, 3], y: [-2.5, 2.5], f: (x, y) => x - y, n: 13, h: 250, curves: [{ f: (x) => x - 1 + 2 * Math.exp(-x), c: 2 }, { f: (x) => x - 1 - 0.5 * Math.exp(-x), c: 1 }] }),
        figcap: R`Slope field of $y'=x-y$ with two solutions. Both approach the line $y=x-1$.`,
      },
      qs: [
        (r) => {
          const x0 = r.int(0, 2), y0 = r.int(-2, 3), h = r.pick([[1, 2], [1, 5], [1, 10], [1, 4]]), H = h[0] / h[1], a = r.nz(-2, 2), b = r.nz(-3, 3), F = (x, y) => a * x + b * y, N = h[1], y1 = y0 + H * F(x0, y0), x1 = x0 + H, y2 = y1 + H * F(x1, y1), n1 = y0 * N + a * x0 + b * y0;
          const n2 = n1 * N + a * (x0 * N + 1) + b * n1;
          return {
            q: R`Use two steps of Euler's method with $h=${f.num(H)}$ to estimate $y(${f.num(x0 + 2 * H)})$ for $y'=${f.lc([a, b], ["x", "y"])}$, $y(${x0})=${y0}$.`, a: f.fr(n2, N * N), v: y2,
            hint: R`$y_{k+1}=y_k+h\,f(x_k,y_k)$.`,
            why: [R`At $(${x0},${y0})$ the slope is $${F(x0, y0)}$, so $y_1=${y0}+${f.num(H)}\cdot${f.par(F(x0, y0))}=${f.num(y1)}$.`, R`At $(${f.num(x1)},${f.num(y1)})$ the slope is $${f.num(F(x1, y1))}$.`, R`$y_2=${f.num(y1)}+${f.num(H)}\cdot${f.par(f.num(F(x1, y1)))}=${f.num(y2)}$.`],
          };
        },
        (r) => {
          const b = r.nz(-4, 4), c = r.nz(-4, 4), n = r.int(2, 4), m = r.int(1, 3);
          const p = n, q = m + 1, K = [b * p, q];
          return {
            q: R`For which $k$ is $\left(kx^{${p - 1 === 1 ? "" : p - 1}}y^{${q}}${f.sg(c)}\right)dx+\left(${f.co(b)}x^{${p}}${q - 1 === 1 ? "y" : `y^{${q - 1}}`}+\cos y\right)dy=0$ exact?`.replace("x^{}", "x"), a: f.fr(K[0], K[1]), v: (() => { const kk = K[0] / K[1], x = 1.3, y = 0.7; return near(num.d((t) => kk * x ** (p - 1) * t ** q + c, y), num.d((s) => b * s ** p * y ** (q - 1) + Math.cos(y), x), 1e-5); })(),
            hint: R`Set $M_y=N_x$.`,
            why: [R`$M_y=${q}k\,${pw(p - 1)}${pw(q - 1, "y")}$.`, R`$N_x=${b * p}${pw(p - 1)}${pw(q - 1, "y")}$. The constant and $\cos y$ disappear.`, R`$${q}k=${b * p}$, so $k=${f.frac(K[0], K[1])}$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.nz(-4, 4), x0 = r.pick([1, 2, -1]), y0 = r.pick([1, 2, -1, -2]), z = r.int(0, 2);
          const C = [
            [`${f.par(a)}*x^2*y+${f.par(b)}*x+${f.par(c)}*y^2`, [[2 * a, "xy"], [b, ""]], [[a, "x^2"], [2 * c, "y"]], `(${a})*x^2*y+(${b})*x`, `${f.co(a)}x^2`, `${f.co(2 * c)}y`, `${f.co(c)}y^2`],
            [`${f.par(a)}*x*y^2+${f.par(b)}*x^3+${f.par(c)}*y`, [[a, "y^2"], [3 * b, "x^2"]], [[2 * a, "xy"], [c, ""]], `(${a})*x*y^2+(${b})*x^3`, `${f.co(2 * a)}xy`, `${c}`, `${f.co(c)}y`],
            [`${f.par(a)}*x^2*y^2+${f.par(b)}*x^2+${f.par(c)}*y`, [[2 * a, "xy^2"], [2 * b, "x"]], [[2 * a, "x^2y"], [c, ""]], `(${a})*x^2*y^2+(${b})*x^2`, `${f.co(2 * a)}x^2y`, `${c}`, `${f.co(c)}y`],
          ][z], lt = (t) => f.lc(t.map((q) => q[0]), t.map((q) => q[1]));
          const FF = (x, y) => V(C[0], { x, y }), K = Math.round(FF(x0, y0));
          return {
            lv: 2, q: R`The solution of $(${lt(C[1])})\,dx+(${lt(C[2])})\,dy=0$ through $(${x0},${y0})$ is $F(x,y)=C$, where $F(0,0)=0$. Find $F$ and $C$.`, a: [C[0], K], labels: ["F", "C"], show: R`$F=${T(C[0])}$, $\;C=${K}$`,
            v: [[0.7, 1.2], [1.4, -0.6]].every(([x, y]) => { const mon = { xy: x * y, "": 1, "x^2": x * x, y, "y^2": y * y, x, "xy^2": x * y * y, "x^2y": x * x * y }, e = (t) => t.reduce((s, [k, m]) => s + k * mon[m], 0); return near(num.d((t) => FF(t, y), x), e(C[1]), 1e-5) && near(num.d((t) => FF(x, t), y), e(C[2]), 1e-5); }),
            hint: R`Integrate the $dx$ part in $x$, then compare with the $dy$ part.`,
            why: [R`$\int M\,dx=${T(C[3])}+g(y)$.`, R`Its $y$-derivative is $${C[4]}+g'(y)$, and it must equal $N$, so $g'(y)=${C[5]}$ and $g=${C[6]}$.`, R`$F=${T(C[0])}$, and $C=F(${x0},${y0})=${K}$.`],
          };
        },
        (r) => {
          const P = [[R`y'=x`, (x, y) => x, R`depends only on $x$ and is $0$ on the $y$-axis`], [R`y'=y`, (x, y) => y, R`depends only on $y$ and is $0$ on the $x$-axis`], [R`y'=x+y`, (x, y) => x + y, R`is $0$ on the line $y=-x$`], [R`y'=x-y`, (x, y) => x - y, R`is $0$ on the line $y=x$`], [R`y'=xy`, (x, y) => x * y, R`is $0$ on both axes and positive in the first quadrant`], [R`y'=-\frac xy`, (x, y) => -x / y, R`is $0$ on the $y$-axis and steep near the $x$-axis`], [R`y'=1-y^2`, (x, y) => 1 - y * y, R`depends only on $y$ and is $0$ on $y=\pm1$`], [R`y'=x^2-1`, (x, y) => x * x - 1, R`depends only on $x$ and is $0$ on $x=\pm1$`], [R`y'=-xy`, (x, y) => -x * y, R`is $0$ on both axes and negative in the first quadrant`]], s = r.sample(P, 4);
          return {
            q: R`Which equation has this slope field?`, mc: s.map((x) => `$${x[0]}$`), fig: fig.field({ x: [-2.5, 2.5], y: [-2.5, 2.5], f: s[0][1], n: 13, w: 270, h: 270 }),
            hint: R`Where are the slopes $0$? Do they change as you move left-right, or up-down?`, why: s.map((x, i) => R`${i ? "For" : "The picture is"} $${x[0]}$${i ? " the" : ". The"} slope ${x[2]}.`),
          };
        },
        (r) => {
          const p = r.sample([-3, -2, -1, 0, 1, 2, 3], 3).sort((x, y) => x - y), s = r.pick([1, -1]), F = (y) => s * (y - p[0]) * (y - p[1]) * (y - p[2]), st0 = s > 0 ? [p[1]] : [p[0], p[2]], fa = (c) => (c === 0 ? "y" : `(y${f.sg(-c)})`), z = [p[0], p[1], p[2]], y0 = r.bool() ? p[1] + (p[2] - p[1]) / 2 : p[0] + (p[1] - p[0]) / 2, lim = s > 0 ? p[1] : y0 > p[1] ? p[2] : p[0];
          const G = (() => { const pts = [[0, y0]]; let y = y0; for (let i = 0; i < 400; i++) { y += 0.01 * F(y); pts.push([(i + 1) * 0.01, y]); } return (x) => (x < 0 || x > 4 ? NaN : pts[Math.round(x * 100)][1]); })();
          return {
            lv: 2, q: R`$y'=${s < 0 ? "-" : ""}${[...p].sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : 0)).map(fa).join("")}$ and $y(0)=${f.num(y0)}$. Find $\lim_{t\to\infty}y(t)$ and the number of stable equilibria.`, a: [lim, st0.length], labels: [R`\lim`, R`\text{stable}`], v: [(() => { let y = y0; for (let i = 0; i < 60000; i++) y += 0.001 * F(y); return Math.round(y * 1e4) / 1e4; })(), z.filter((c) => F(c - 0.01) > 0 && F(c + 0.01) < 0).length],
            whyfig: fig.field({ x: [0, 4], y: [p[0] - 1, p[2] + 1], f: (x, y) => F(y), n: 13, h: 220, curves: [{ f: G, c: 2 }, ...p.map((c) => ({ f: () => c, c: st0.includes(c) ? 3 : 1, dash: !st0.includes(c), w: 1.6 }))] }),
            hint: R`Find the sign of $y'$ between the equilibria.`,
            why: [R`Equilibria: $y=${p.join(",")}$. The sign of $y'$ from top to bottom is ${s > 0 ? "$+,-,+,-$" : "$-,+,-,+$"}.`, R`At $y=${f.num(y0)}$, $y'${F(y0) > 0 ? ">0" : "<0"}$, so $y$ moves ${F(y0) > 0 ? "up" : "down"} to $${lim}$ and can't cross it.`, R`Stable: $y=${st0.join(",\\;")}$ (nearby solutions move towards it).`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.nz(-3, 3), x0 = r.nz(-2, 2), y0 = r.nz(-3, 3), z = r.int(0, 2);
          const C = [[`${f.co(a)}x^2${st(b, "y")}`, (x, y) => a * x * x + b * y, (x, y, p) => 2 * a * x + b * p, R`${f.co(2 * a)}x${st(b, "y'")}`], [`${f.co(a)}xy${f.sg(b)}`, (x, y) => a * x * y + b, (x, y, p) => a * y + a * x * p, R`${f.co(a)}y${st(a, "xy'")}`], [`${f.co(a)}x${st(b, "y^2")}`, (x, y) => a * x + b * y * y, (x, y, p) => a + 2 * b * y * p, R`${a}${st(2 * b, "yy'")}`]][z], p = C[1](x0, y0), q = C[2](x0, y0, p);
          return {
            lv: 2, q: R`A solution of $y'=${C[0]}$ passes through $(${x0},${y0})$. Find $y'$ and $y''$ there.`, a: [p, q], labels: ["y'", "y''"], v: (() => { const rk = (h) => { const F = C[1]; let x = x0, y = y0; for (let i = 0; i < 10; i++) { const k1 = F(x, y), k2 = F(x + h / 2, y + (h / 2) * k1), k3 = F(x + h / 2, y + (h / 2) * k2), k4 = F(x + h, y + h * k3); y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); x += h; } return y; }, u = rk(1e-4), w = rk(-1e-4); return near((u - w) / 2e-3, p, 1e-2) && Math.abs((u + w - 2 * y0) / 1e-6 - q) < 0.05 * (1 + Math.abs(q)); })(),
            hint: R`Differentiate both sides with respect to $x$, remembering that $y$ depends on $x$.`,
            why: [R`$y'=${p}$ from the equation.`, R`$y''=${C[3]}$.`, R`At the point: $y''=${q}$, so the solution is ${q > 0 ? "concave up" : q < 0 ? "concave down" : "flat to second order"} there.`],
          };
        },
        (r) => {
          const n = r.int(1, 4), a = r.nz(-4, 4), b = r.int(1, 4);
          const K = b * (n + 1);
          return {
            lv: 3, q: R`$(${f.co(K)}y${st(a, "x")})\,dx+${f.co(b)}x\,dy=0$ isn't exact, but becomes exact after multiplying by $x^n$. Find $n$.`, a: n, v: (() => { const x = 1.4, y = 0.8; return near(num.d((t) => x ** n * (K * t + a * x), y), num.d((s) => s ** n * b * s, x), 1e-5); })(),
            hint: R`Multiply by $x^n$ and set $M_y=N_x$, or use $\dfrac{M_y-N_x}N$.`,
            why: [R`$M_y=${K}$ and $N_x=${b}$, so it isn't exact. $\frac{M_y-N_x}N${b === 1 ? "" : R`=\frac{${K - b}}{${b}x}`}=\frac{${n}}x$, which depends only on $x$.`, R`$\mu=e^{\int\frac{${n}}xdx}=${pw(n)}$, so $n=${n}$.`, R`The solutions are then $${f.co(b)}${pw(n + 1)}y${a * 1 < 0 ? "-" : "+"}${f.frac(Math.abs(a), n + 2) === "1" ? "" : f.frac(Math.abs(a), n + 2)}${pw(n + 2)}=C$.`],
          };
        },
        {
          lv: 3, q: R`Consider solutions of $y'=f(x,y)$ on $\R^2$. Which statements are true?`,
          multi: [[R`If $f$ and $f_y$ are continuous, two different solution curves never cross`, true], [R`If $f$ is continuous, the solution through each point is unique`, false], [R`If $f$ is smooth, every solution exists for all $x$`, false], [R`For $y'=y(1-y)$ with $0<y(0)<1$, the solution stays between $0$ and $1$`, true], [R`If $y'=g(y)$ and $y(x)$ is a solution, so is $y(x-3)$`, true]],
          hint: R`Think of $y'=3y^{2/3}$, $y'=y^2$ and $y'=y(1-y)$.`,
          why: [R`At a crossing point there would be two solutions with the same initial value, against uniqueness.`, R`$y'=3y^{2/3}$ has both $y=0$ and $y=x^3$ through the origin. $y'=y^2$ has the solution $\frac1{1-x}$, which blows up at $x=1$.`, R`$y=0$ and $y=1$ are solutions, so others can't cross them.`, R`If $g$ doesn't depend on $x$, shifting a solution sideways gives another solution.`],
        },
      ],
    },

    models: {
      guide: {
        ideas: [
          R`Translate "rate of change" into a derivative and say what each rate depends on. Check units on both sides.`,
          R`**Growth and decay:** $y'=ky$ gives $y=y_0e^{kt}$. Doubling time or half-life is $\dfrac{\ln2}{|k|}$.`,
          R`**Cooling:** $T'=-k(T-T_s)$, so the difference $T-T_s$ decays exponentially.`,
          R`**Mixing:** (amount)$'$ = (rate in)(concentration in) $-$ (rate out)$\dfrac{\text{amount}}{\text{volume}}$.`,
          R`**Logistic:** $P'=kP\left(1-\frac PM\right)$ has solution $P=\dfrac M{1+Ae^{-kt}}$, $A=\dfrac{M-P_0}{P_0}$. It grows fastest at $P=\frac M2$.`,
        ],
        approach: [
          R`Name the unknown, write the equation, write the initial condition, then solve.`,
          R`Find equilibria first. They tell you the long-run value and catch mistakes.`,
          R`For cooling, track ratios: equal times multiply the difference by equal factors.`,
          R`In mixing problems check whether the volume changes. If it does, put $V(t)$ in the equation.`,
        ],
        ex: {
          q: R`A $100$ L tank holds pure water. Brine with $2$ g/L enters at $5$ L/min, and the mixture leaves at the same rate. Find the salt $A(t)$.`,
          s: [R`$A'=10-\frac{5A}{100}=10-\frac A{20}$, $\;A(0)=0$.`, R`Equilibrium $200$. The difference from it decays like $e^{-t/20}$.`],
          a: R`$A=200\left(1-e^{-t/20}\right)$ grams`,
        },
        traps: [
          R`Using the incoming concentration for the outflow. What leaves has the concentration **in the tank**.`,
          R`In cooling, applying the exponential to $T$ instead of $T-T_s$.`,
          R`"Grows at $5\%$ per year, continuously" is $y'=0.05y$, which gives slightly more than $5\%$ after a year.`,
        ],
        fig: fig.field({ x: [0, 6], y: [0, 1.5], f: (x, y) => y * (1 - y) * 1.2, n: 13, h: 230, curves: [{ f: (t) => 1 / (1 + 9 * Math.exp(-1.2 * t)), c: 2 }, { f: (t) => 1 / (1 - 0.3 * Math.exp(-1.2 * t)), c: 1 }, { f: () => 1, c: 3, dash: true, w: 1.6 }] }),
        figcap: R`Logistic growth (populations as a fraction of $M$). Every positive start tends to the carrying capacity.`,
      },
      qs: [
        (r) => {
          const b = r.int(2, 9), c = r.pick([2, 3, 4, 5, 6, 8, 10].filter((x) => x !== b)), t = r.int(2, 9), d = r.bool();
          const an = `${t}*ln(${c})/ln(${b})`;
          return {
            q: d ? R`A radioactive sample falls to $\frac1{${b}}$ of its size in $${t}$ years. How many years does it take to fall to $\frac1{${c}}$ of its size?` : R`A population growing at a rate proportional to its size becomes $${b}$ times as large in $${t}$ years. How many years does it take to become $${c}$ times as large?`,
            a: an, v: (() => { const k = Math.log(b) / t; let lo = 0, hi = 200; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; Math.exp(k * m) < c ? (lo = m) : (hi = m); } return lo; })(),
            hint: R`Find $k$ from the first fact, then solve for the time.`,
            why: [R`$y=y_0e^{${d ? "-" : ""}kt}$ with $e^{${t}k}=${b}$, so $k=\frac{\ln${b}}{${t}}$.`, R`$e^{kt}=${c}$ gives $t=\frac{\ln${c}}k$.`, R`$t=\frac{${t}\ln${c}}{\ln${b}}\approx${f.num(V(an), 2)}$ years.`],
          };
        },
        (r) => {
          const s = r.pick([15, 18, 20, 22, 25]), q = r.pick([[1, 2], [2, 3], [3, 4], [1, 3], [3, 5]]), D = q[1] ** 3 * r.int(1, 2) * (q[1] < 4 ? r.pick([1, 2, 3]) : 1), t = r.pick([5, 10, 15, 20]), n = r.int(2, 3), T1 = s + (D * q[0]) / q[1], an = s + D * (q[0] / q[1]) ** n;
          const A = f.fr(s * q[1] ** n + D * q[0] ** n, q[1] ** n);
          return {
            q: R`An object at $${s + D}^\circ$C is left in a room at $${s}^\circ$C and cools by Newton's law. After $${t}$ minutes it's at $${T1}^\circ$C. What is its temperature after $${n * t}$ minutes?`, a: A, v: s + D * Math.exp((-n * t) * (-Math.log((T1 - s) / D) / t)),
            hint: R`Look at the difference from room temperature. It's multiplied by the same factor every $${t}$ minutes.`,
            why: [R`The difference goes from $${D}$ to $${(D * q[0]) / q[1]}$: a factor $\frac{${q[0]}}{${q[1]}}$ every $${t}$ minutes.`, R`After $${n}$ such periods it is $${D}\cdot\left(\frac{${q[0]}}{${q[1]}}\right)^${n}=${f.num(D * (q[0] / q[1]) ** n)}$.`, R`Add the room temperature: $${f.num(an)}^\circ$C.`],
          };
        },
        (r) => {
          const rt = r.int(2, 6), m = r.pick([10, 20, 25, 40, 50]), Vv = rt * m, c = r.int(1, 5), A0 = r.pick([0, 10, 20, 50, 100].filter((x) => x !== c * Vv)), L = c * Vv, an = S([L, ""], [A0 - L, `e^(-t/${m})`]);
          return {
            q: R`A tank holds $${Vv}$ L of water with $${A0}$ g of salt. Brine with $${c}$ g/L flows in at $${rt}$ L/min, and the well-mixed solution flows out at the same rate. Find the amount of salt $A(t)$ in grams.`, a: an, v: sol(an, (t, y, p) => p - (rt * c - (rt * y) / Vv), [1, 5, 20], "t") && at(an, 0, A0, undefined, "t"),
            hint: R`$A'=(\text{in})-(\text{out})$, where what leaves has concentration $\frac A{${Vv}}$.`,
            why: [R`$A'=${rt * c}-\frac{${rt}A}{${Vv}}=${rt * c}-\frac A{${m}}$.`, R`The equilibrium is $${L}$ g, so $A=${L}+Ce^{-t/${m}}$.`, R`$A(0)=${A0}$ gives $C=${A0 - L}$: $A=${T(an)}$.`],
          };
        },
        (r) => {
          const n = r.int(1, 3), ro = n, ri = n + 1, V0 = r.pick([10, 20, 50, 100]), c = r.int(1, 4), t1 = V0, A1 = 2 * V0 * c - c * V0 / 2 ** n;
          return {
            lv: 3, q: R`A large tank holds $${V0}$ L of pure water. Brine with $${c}$ g/L flows in at $${ri}$ L/min, and the mixture flows out at $${ro}$ L/min. How much salt (g) is in the tank when it holds $${2 * V0}$ L?`, a: f.fr(c * V0 * (2 ** (n + 1) - 1), 2 ** n), v: (() => { let y = 0, t = 0; const N = 4000, h = t1 / N, F = (t, y) => c * ri - (ro * y) / (V0 + t); for (let i = 0; i < N; i++) { const k1 = F(t, y), k2 = F(t + h / 2, y + (h / 2) * k1), k3 = F(t + h / 2, y + (h / 2) * k2), k4 = F(t + h, y + h * k3); y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += h; } return y; })(),
            hint: R`The volume is $${V0}+t$. The equation is linear with an integrating factor that is a power of $${V0}+t$.`,
            why: [R`$A'+\frac{${ro}}{${V0}+t}A=${c * ri}$, with $\mu=${n === 1 ? `(${V0}+t)` : `(${V0}+t)^${n}`}$.`, R`$\mu A=${f.co(c)}(${V0}+t)^{${n + 1}}+C$, and $A(0)=0$ gives $C=-${c}\cdot${V0}^{${n + 1}}$.`, R`The volume is $${2 * V0}$ at $t=${V0}$: $A=${c}\cdot${2 * V0}-\frac{${c}\cdot${V0}^{${n + 1}}}{${2 * V0}^{${n}}}=${f.num(A1)}$ g.`],
          };
        },
        (r) => {
          const q = r.int(2, 9), w = r.int(1, 4), P0 = 10 * r.int(1, 9), M = P0 * (q + 1), k = r.pick([[1, 2], [1, 5], [1, 10], [1, 4], [1, 1]]), pr = r.pick([[1, 2], [2, 3], [3, 4], [4, 5]].filter((p) => p[0] * q > p[1] - p[0])), rt = (q * pr[0]) / (pr[1] - pr[0]);
          const an = `${k[1]}*ln(${rt})`, P = (M * pr[0]) / pr[1];
          return {
            lv: 2, q: R`$P'=${k[1] === 1 ? "" : f.num(1 / k[1])}P\left(1-\frac P{${M}}\right)$ with $P(0)=${P0}$ and $t$ in years. When does $P$ reach $\frac{${pr[0]}}{${pr[1]}}$ of the carrying capacity?`, a: an, v: num.int((x) => k[1] / (x * (1 - x / M)), P0, P, 4000),
            whyfig: fig.plot({ x: [0, V(an) * 2], y: [0, M * 1.1], h: 200, fns: [(t) => M / (1 + q * Math.exp(-t / k[1])), { f: () => M, c: 3, dash: true }].map((x) => (typeof x === "function" ? { f: x } : x)), pts: [[V(an), P, ""]] }),
            hint: R`Use $P=\dfrac{M}{1+Ae^{-kt}}$ with $A=\dfrac{M-P_0}{P_0}$.`,
            why: [R`$M=${M}$ and $A=\frac{${M - P0}}{${P0}}=${q}$, so $P=\frac{${M}}{1+${q}e^{-t/${k[1]}}}$.`.replace("-t/1}", "-t}"), R`$1+${q}e^{-kt}=\frac{${pr[1]}}{${pr[0]}}$, so $e^{kt}=${rt}$.`, R`$t=${T(an)}\approx${f.num(V(an), 2)}$ years.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = a + r.int(1, 5), M = 100 * (a + b), k = r.pick([[1, 10], [1, 5], [1, 2], [2, 5]]), K = k[0] / k[1], h = (K * 100 * a * 100 * b) / M, hm = (K * M) / 4;
          if (!Number.isInteger(h * 100)) return { lv: 3, q: R`Fish follow $P'=${f.num(K)}P\left(1-\frac P{${M}}\right)-h$, where $h$ is a constant harvest per year. What is the largest $h$ for which the population can survive?`, a: f.fr(k[0] * M, 4 * k[1]), v: Math.max(...Array.from({ length: 2001 }, (_, i) => K * ((i * M) / 2000) * (1 - i / 2000))), hint: R`The population survives only if $P'\ge0$ for some $P$.`, why: [R`$${f.num(K)}P\left(1-\frac P{${M}}\right)$ is largest at $P=\frac{${M}}2=${M / 2}$.`, R`The largest value is $${f.num(K)}\cdot${M / 2}\cdot\frac12=${f.num(hm)}$.`, R`For larger $h$, $P'<0$ always and the fish die out in finite time.`] };
          return {
            lv: 3, q: R`Fish follow $P'=${f.num(K)}P\left(1-\frac P{${M}}\right)-${f.num(h)}$, where $${f.num(h)}$ fish are caught per year. Find the smallest starting population that doesn't die out, and the stable population.`, a: [100 * a, 100 * b], labels: [R`P_{\min}`, R`P_{\text{stable}}`], v: [100 * a, 100 * b].every((P) => near(K * P * (1 - P / M), h)),
            whyfig: fig.plot({ x: [0, M], y: [-h * 1.2, (hm - h) * 1.4 + h * 0.3], h: 190, fns: [{ f: (P) => K * P * (1 - P / M) - h }], pts: [[100 * a, 0, "", { open: true }], [100 * b, 0, ""]] }),
            hint: R`Set $P'=0$ and solve the quadratic. Then check the signs of $P'$.`,
            why: [R`$P'=0$ becomes $P^2-${M}P+${1e4 * a * b}=0$, with roots $${100 * a}$ and $${100 * b}$.`, R`$P'>0$ between the roots and $P'<0$ outside.`, R`Below $${100 * a}$ the population falls to $0$. Above it, it tends to $${100 * b}$.`],
          };
        },
        (r) => {
          const v0 = r.pick([10, 20, 30, 40, 50]), k = r.pick([[1, 5], [1, 2], [1, 4], [1, 1]]), g = v0 / k[1], an = `${v0}*(1-e^(-t/${k[1]}))`.replace("t/1)", "t)");
          return {
            lv: 2, q: R`A falling object starts from rest and satisfies $v'=${f.num(g)}-${k[1] === 1 ? "" : f.num(1 / k[1])}v$. Find $v(t)$ and the terminal velocity.`, a: [an, v0], labels: ["v", R`v_\infty`], v: sol(an, (t, y, p) => p - g + y / k[1], [0.5, 1, 3], "t") && at(an, 0, 0, undefined, "t"),
            hint: R`The terminal velocity makes $v'=0$.`,
            why: [R`$v'=0$ at $v=${f.num(g)}\cdot${k[1]}=${v0}$.`, R`The difference $v-${v0}$ satisfies $u'=-${k[1] === 1 ? "" : f.num(1 / k[1])}u$, so $v=${v0}+Ce^{-t/${k[1]}}$.`.replace("-t/1}", "-t}"), R`$v(0)=0$ gives $C=-${v0}$: $v=${T(an)}$.`],
          };
        },
        (r) => {
          const H = r.int(2, 9), t = r.int(1, 9), s = r.int(1, H - 1), an = f.fr(H * t, s);
          return {
            lv: 2, q: R`Water drains from a tank so that its depth satisfies $h'=-k\sqrt h$ (Torricelli). The depth falls from $${H * H}$ cm to $${(H - s) ** 2}$ cm in the first $${t}$ minutes. After how many minutes in total is the tank empty?`, a: an, v: (() => { const k = num.int((h) => 1 / Math.sqrt(h), (H - s) ** 2, H * H) / t; return (2 * Math.sqrt(H * H)) / k; })(),
            hint: R`Separate. What does $\sqrt h$ do as a function of time?`,
            why: [R`$\frac{dh}{\sqrt h}=-k\,dt$ gives $2\sqrt h=2\cdot${H}-kt$: $\sqrt h$ falls at a constant rate.`, R`In $${t}$ minutes $\sqrt h$ falls from $${H}$ to $${H - s}$, so the rate is $\frac{${s}}{${t}}$ per minute.`, R`It reaches $0$ after $${H}\cdot\frac{${t}}{${s}}=${f.frac(H * t, s)}$ minutes.`],
          };
        },
        (r) => {
          const c = r.int(2, 9), k = r.int(2, 5), P = [
            [R`A rumor spreads in a town of $${c}000$ people at a rate proportional to the product of the number $y$ who have heard it and the number who haven't.`, [R`$y'=ky(${c}000-y)$`, R`$y'=k(${c}000-y)$`, R`$y'=ky$`, R`$y'=ky\left(y-${c}000\right)$ with $k>0$`]],
            [R`A bank account grows at $${k}\%$ per year, continuously, while $${c}00$ dollars per year are withdrawn continuously.`, [R`$y'=${f.num(k / 100)}y-${c}00$`, R`$y'=${f.num(k / 100)}(y-${c}00)$`, R`$y'=${f.num(k / 100)}y-${c}00t$`, R`$y'=${f.num(1 + k / 100)}y-${c}00$`]],
            [R`A spherical snowball melts at a rate (volume per time) proportional to its surface area. Let $r$ be its radius and $k>0$ a constant.`, [R`$r'=-k$`, R`$r'=-kr^2$`, R`$r'=-kr$`, R`$r'=-\frac kr$`]],
            [R`A tank with $${c}00$ L of brine gets $${k}$ L/min of pure water, and the mixture drains at $${k + 1}$ L/min. Let $A$ be the grams of salt.`, [R`$A'=-\dfrac{${k + 1}A}{${c}00-t}$`, R`$A'=-\dfrac{${k + 1}A}{${c}00}$`, R`$A'=${k}-\dfrac{${k + 1}A}{${c}00-t}$`, R`$A'=-\dfrac{${k + 1}A}{${c}00+t}$`]],
          ], w = [[R`The product is $y(${c}000-y)$, and the number grows, so the sign is positive for $0<y<${c}000$.`, R`This is the logistic equation.`], [R`Interest adds $${f.num(k / 100)}y$ per year. The withdrawals subtract a constant rate of $${c}00$ per year.`, R`$${c}00t$ would be the total withdrawn, not a rate.`], [R`$V=\frac43\pi r^3$, so $V'=4\pi r^2r'$.`, R`$V'=-k\cdot4\pi r^2$ gives $r'=-k$: the radius shrinks steadily.`], [R`Pure water brings no salt. The volume changes by $${k}-${k + 1}=-1$ L/min, so it is $${c}00-t$.`, R`Salt leaves at $${k + 1}$ L/min times the concentration $\frac A{${c}00-t}$.`]], i = r.int(0, 3);
          return { q: R`${P[i][0]} Which equation describes this?`, mc: P[i][1], hint: R`Write (rate of change) = (what comes in) - (what goes out), and check units.`, why: w[i] };
        },
      ],
    },

    second: {
      guide: {
        ideas: [
          R`For $ay''+by'+cy=0$ try $y=e^{rx}$. This gives the characteristic equation $ar^2+br+c=0$.`,
          R`Real roots $r_1\ne r_2$: $\;y=C_1e^{r_1x}+C_2e^{r_2x}$. $\;$ Double root $r$: $\;y=(C_1+C_2x)e^{rx}$.`,
          R`Complex roots $\alpha\pm\beta i$: $\;y=e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$.`,
          R`The solutions form a $2$-dimensional space. Two solutions are a basis exactly when their **Wronskian** $y_1y_2'-y_1'y_2$ is nonzero. For $y''+py'+qy=0$, $W=Ce^{-\int p\,dx}$.`,
          R`Spring: $my''+cy'+ky=0$ is underdamped (oscillates), critically damped or overdamped as $c^2-4mk$ is negative, zero or positive.`,
        ],
        approach: [
          R`Solve the characteristic equation, write the general solution, then use $y(0)$ and $y'(0)$ for two linear equations.`,
          R`Long-run behaviour depends on the real parts of the roots. All negative means $y\to0$.`,
          R`**Cauchy-Euler** $x^2y''+axy'+by=0$: try $y=x^m$, giving $m(m-1)+am+b=0$.`,
          R`If one solution $y_1$ is known, put $y=u\,y_1$ to find another.`,
        ],
        ex: {
          q: R`Solve $y''+2y'+5y=0$, $\;y(0)=1$, $y'(0)=3$.`,
          s: [R`$r^2+2r+5=0$ gives $r=-1\pm2i$.`, R`$y=e^{-x}(C_1\cos2x+C_2\sin2x)$ and $C_1=1$.`, R`$y'(0)=-C_1+2C_2=3$, so $C_2=2$.`],
          a: R`$y=e^{-x}(\cos2x+2\sin2x)$`,
        },
        traps: [
          R`When using $y'(0)$ in the complex or repeated case, differentiate the product. $y'(0)=\alpha C_1+\beta C_2$.`,
          R`A double root needs the extra factor $x$. $C_1e^{rx}+C_2e^{rx}$ is only one solution.`,
          R`Two-point boundary problems can have no solution or infinitely many, unlike initial value problems.`,
        ],
        fig: fig.plot({ x: [0, 8], y: [-0.7, 1.15], h: 220, fns: [{ f: (t) => Math.exp(-0.3 * t) * (Math.cos(2 * t) + 0.15 * Math.sin(2 * t)), c: 1 }, { f: (t) => (1 + 2 * t) * Math.exp(-2 * t), c: 2 }, { f: (t) => (Math.exp(-0.4 * t) * 10 - Math.exp(-4 * t)) / 9, c: 3 }], labels: [[6.7, 0.42, "underdamped", { c: 1, size: 12 }], [2.2, 0.2, "critical", { c: 2, size: 12 }], [3.1, 0.62, "overdamped", { c: 3, size: 12 }]] }),
        figcap: R`Three springs released from rest. Only the underdamped one oscillates.`,
      },
      qs: [
        (r) => {
          let p, q, A, B;
          do { p = r.int(-4, 4); q = r.int(-4, 4); A = r.nz(-4, 4); B = r.nz(-4, 4); } while (p <= q);
          const a = -(p + q), b = p * q, an = S([A, E(p)], [B, E(q)]), y0 = A + B, y1 = A * p + B * q;
          return {
            q: R`Solve $${lhs(a, b)}=0$, $\;y(0)=${y0}$, $\;y'(0)=${y1}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y) && at(an, 0, y0, y1),
            hint: R`Factor the characteristic equation.`,
            why: [R`$${chr(a, b)}=0$ gives $r=${p}$ and $r=${q}$.`, R`$y=${p === 0 ? "C_1" : `C_1${te(p)}`}+${q === 0 ? "C_2" : `C_2${te(q)}`}$, with $C_1+C_2=${y0}$ and $${f.lc([p, q], ["C_1", "C_2"])}=${y1}$.`, R`$C_1=${A}$, $C_2=${B}$: $\;y=${T(an)}$.`],
          };
        },
        (r) => {
          const p = r.nz(-4, 4), A = r.nz(-4, 4), B = r.nz(-4, 4), a = -2 * p, b = p * p, an = `(${S([A, ""], [B, "x"])})*${E(p)}`, y1 = B + p * A;
          return {
            q: R`Solve $${lhs(a, b)}=0$, $\;y(0)=${A}$, $\;y'(0)=${y1}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y) && at(an, 0, A, y1),
            hint: R`The characteristic equation is a perfect square.`,
            why: [R`$${chr(a, b)}=${lin2(p)}^2$: double root $r=${p}$.`, R`$y=(C_1+C_2x)${te(p)}$ with $C_1=y(0)=${A}$.`, R`$y'(0)=C_2${st(p, "C_1")}=${y1}$, so $C_2=${B}$: $\;y=${T(an)}$.`],
          };
        },
        (r) => {
          const al = r.int(-3, 2), be = r.int(1, 4), A = r.int(-3, 4), B = r.nz(-3, 3), a = -2 * al, b = al * al + be * be, tr0 = (g) => `${g}(${be === 1 ? "" : be + "*"}x)`, inn = S([A, tr0("cos")], [B, tr0("sin")]), an = al ? `${E(al)}*(${inn})` : inn, y1 = al * A + be * B;
          return {
            q: R`Solve $${lhs(a, b)}=0$, $\;y(0)=${A}$, $\;y'(0)=${y1}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y) && at(an, 0, A, y1),
            hint: R`The roots are complex: $\alpha\pm\beta i$ gives $e^{\alpha x}\cos\beta x$ and $e^{\alpha x}\sin\beta x$.`,
            why: [R`$${chr(a, b)}=0$ gives $r=${al ? al : ""}\pm ${be === 1 ? "" : be}i$.`, R`$y=${al ? te(al) : ""}(C_1\cos${f.co(be)}x+C_2\sin${f.co(be)}x)$ with $C_1=${A}$.`.replace(/\\(cos|sin)x/g, "\\$1 x"), R`$y'(0)=${al ? f.lc([al, be], ["C_1", "C_2"]) : `${f.co(be)}C_2`}=${y1}$, so $C_2=${B}$: $\;y=${T(an)}$.`],
          };
        },
        (r) => {
          const z = r.int(0, 2), k = r.int(1, 5), m = r.int(-4, 4), n = r.pick([-3, -2, -1, 1, 2, 3].filter((x) => x !== m));
          const c = [[`${m === 0 ? "1" : te(m)}`, te(n), -(m + n), m * n, R`The roots are $${m}$ and $${n}$: $(${f.poly([1, -m], "r")})(${f.poly([1, -n], "r")})$.`], [te(n), `x${te(n)}`, -2 * n, n * n, R`$${n}$ is a double root: $${lin2(n)}^2$.`], [R`${m === 0 ? "" : te(m)}\cos${k === 1 ? " " : k}x`, R`${m === 0 ? "" : te(m)}\sin${k === 1 ? " " : k}x`, -2 * m, m * m + k * k, R`The roots are $${m ? m : ""}\pm ${f.co(k)}i$, with sum $${2 * m}$ and product $${m * m + k * k}$.`]][z];
          const Y = [[(x) => Math.exp(m * x), (x) => Math.exp(n * x)], [(x) => Math.exp(n * x), (x) => x * Math.exp(n * x)], [(x) => Math.exp(m * x) * Math.cos(k * x), (x) => Math.exp(m * x) * Math.sin(k * x)]][z];
          return {
            q: R`$${c[0]}$ and $${c[1]}$ both solve $y''+by'+cy=0$. Find $b$ and $c$.`, a: [c[2], c[3]], labels: ["b", "c"], v: Y.every((g) => [0.2, 0.6].every((x) => Math.abs(d2(g, x) + c[2] * num.d(g, x) + c[3] * g(x)) < 1e-3 * (1 + Math.abs(g(x)) + Math.abs(d2(g, x))))),
            hint: R`Which roots of $r^2+br+c$ produce these solutions?`, why: [c[4], R`$b=-(\text{sum})=${c[2]}$ and $c=\text{product}=${c[3]}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 4), n = r.int(1, 4), c = 2 * p * n, z = r.int(0, 1), C = [c - r.int(1, Math.max(1, c - 1) > 3 ? 3 : 1), c, c + r.int(1, 4)], i = r.int(0, 2), cc = C[i], D = cc * cc - 4 * p * p * n * n, nm = ["Underdamped", "Critically damped", "Overdamped"], m = p * p, k = n * n;
          if (z) return { q: R`$${f.co(m)}y''+cy'+${f.co(k)}y=0$ with $c\ge0$ describes a damped spring. For which values of $c$ does it oscillate?`, iv: `[0,${c})`, v: c * c === 4 * m * k, hint: R`It oscillates when the characteristic roots are not real.`, why: [R`The roots of $${f.co(m)}r^2+cr+${k}$ are non-real when $c^2-4\cdot${m}\cdot${k}<0$.`, R`$c^2<${4 * m * k}$, so $c<${c}$.`, R`$c=${c}$ is critical damping. For $c=0$ it oscillates without damping.`] };
          return { q: R`Describe the spring $${f.co(m)}y''+${f.co(cc)}y'+${f.co(k)}y=0$.`, keep: true, ans: i, mc: nm, hint: R`Look at the sign of $c^2-4mk$.`, why: [R`$${cc}^2-4\cdot${m}\cdot${k}=${D}$.`, [R`Negative: complex roots with negative real part, so it oscillates while dying out.`, R`Zero: a double root, so it returns without oscillating, as fast as possible.`, R`Positive: two negative real roots, so it returns without oscillating.`][i]] };
        },
        (r) => {
          const a = r.int(1, 4), b = -r.int(1, 4), y0 = r.nz(-5, 5), A = -(a + b), B = a * b;
          return {
            lv: 2, q: R`$${lhs(A, B)}=0$ and $y(0)=${y0}$. Which value of $y'(0)$ makes $y\to0$ as $x\to\infty$?`, a: b * y0, v: (() => { let y = y0, p = b * y0; const h = 1e-3; for (let i = 0; i < 2000; i++) { const k1 = [p, -A * p - B * y], q = [y + (h / 2) * k1[0], p + (h / 2) * k1[1]], k2 = [q[1], -A * q[1] - B * q[0]]; y += h * k2[0]; p += h * k2[1]; } return Math.abs(y - y0 * Math.exp(2 * b)) < 5e-2; })(),
            hint: R`The growing exponential must have coefficient $0$.`,
            why: [R`$r=${a}$ and $r=${b}$, so $y=C_1${te(a)}+C_2${te(b)}$.`, R`$y\to0$ only if $C_1=0$. Then $C_2=${y0}$.`, R`$y=${f.co(y0)}${te(b)}$, so $y'(0)=${b}\cdot${f.par(y0)}=${b * y0}$. Any other slope makes the solution grow without bound.`],
          };
        },
        (r) => {
          const z = r.int(0, 2), k = r.nz(-4, 4), w = r.nz(-5, 5), n = r.int(1, 4), C = [[R`y''${st(k, "y'")}+x^2y=0`, "0", `${w}*${E(-k)}`, `${-k}`, (x) => k, 0], [R`x^2y''+${f.co(n)}xy'+(x^2-1)y=0\;(x>0)`, "1", `${w}/x^${n}`, R`-\frac{${n}}x`, (x) => n / x, 1], [R`y''${st(2 * k, "xy'")}+y=0`, "0", `${w}*e^(${-k}*x^2)`, R`${-2 * k}x`, (x) => 2 * k * x, 0]][z], g = (x) => V(C[2], { x });
          return {
            lv: 2, q: R`$y_1,y_2$ solve $${C[0]}$, and their Wronskian at $x=${C[1]}$ is $${w}$. Find $W(x)$.`, a: C[2], dom: "pos", v: near(g(C[5]), w) && [0.5, 1.3].every((x) => near(num.d(g, x), -C[4](x) * g(x), 1e-4)),
            hint: R`Abel: in standard form $y''+py'+qy=0$, the Wronskian satisfies $W'=-pW$.`,
            why: [R`$W'=y_1y_2''-y_1''y_2=-p(x)W$. The $q$ terms cancel.`, R`Here $-p(x)=${C[3]}$.`, R`Solving with $W(${C[1]})=${w}$: $W=${T(C[2])}$.`],
          };
        },
        (r) => {
          let m, n, A, B;
          do { m = r.int(-3, 4); n = r.int(-3, 4); A = r.nz(-4, 4); B = r.nz(-4, 4); } while (m <= n || (m === 1 && n === 0));
          const a = 1 - m - n, b = m * n, P = (k) => (k === 0 ? "" : k === 1 ? "x" : `x^(${k})`), an = S([A, P(m)], [B, P(n)]), y0 = A + B, y1 = A * m + B * n;
          return {
            lv: 3, q: R`Solve $x^2y''${s0(a, "xy'")}${s0(b, "y")}=0$ for $x>0$, with $y(1)=${y0}$, $y'(1)=${y1}$.`, a: an, dom: "pos", v: sol(an, (x, y, u, w) => x * x * w + a * x * u + b * y, [0.8, 1.3, 2]) && at(an, 1, y0, y1),
            hint: R`Try $y=x^m$.`,
            why: [R`$m(m-1)${s0(a, "m")}${b ? f.sg(b) : ""}=${f.poly([1, a - 1, b], "m")}=0$, so $m=${m}$ or $m=${n}$.`, R`$y=${m === 0 ? "C_1" : `C_1${pw(m)}`}+${n === 0 ? "C_2" : `C_2${pw(n)}`}$, with $C_1+C_2=${y0}$ and $${f.lc([m, n], ["C_1", "C_2"])}=${y1}$.`, R`$C_1=${A}$, $C_2=${B}$: $\;y=${T(an)}$.`],
          };
        },
        (r) => {
          const L = r.pick([["\\pi", 1, 1], ["2\\pi", 2, 1], ["\\frac\\pi2", 1, 2], ["\\frac\\pi3", 1, 3]]), n = r.int(1, 3), w = [n * L[2], L[1]], an = f.fr(w[0] * w[0], w[1] * w[1]), l = w[0] / w[1], len = (Math.PI * L[1]) / L[2];
          return {
            lv: 3, q: R`$y''+\lambda y=0$, $\;y(0)=y(${L[0]})=0$ has nonzero solutions only for special $\lambda$. What is the ${["smallest", "second smallest", "third smallest"][n - 1]} one?`, a: an, v: near(Math.sin(l * len), 0, 1e-9) && Array.from({ length: 300 }, (_, i) => ((i + 1) * l) / 301).map((u) => Math.sin(u * len)).filter((s, i, a) => i && s * a[i - 1] < 0).length === n - 1,
            hint: R`For $\lambda=\omega^2>0$ and $y(0)=0$, $y=C\sin\omega x$. When is it $0$ at the other end?`,
            why: [R`For $\lambda\le0$ the only solution is $y=0$ (exponentials or lines can't vanish twice).`, R`For $\lambda=\omega^2$: $\sin\left(\omega\cdot${L[0]}\right)=0$, so $\omega\cdot${L[0]}=n\pi$.`, R`With $n=${n}$: $\omega=${f.frac(w[0], w[1])}$ and $\lambda=${f.frac(w[0] * w[0], w[1] * w[1])}$.`],
          };
        },
        {
          lv: 3, q: R`$y_1$ and $y_2$ solve $y''+p(x)y'+q(x)y=0$ on $\R$, with $p,q$ continuous. Which statements are always true?`,
          multi: [[R`If $W(y_1,y_2)$ is $0$ at one point, then it's $0$ everywhere`, true], [R`If $y_1(0)=y_2(0)=0$, then $y_1$ and $y_2$ are linearly dependent`, true], [R`If $y_1(0)=0$ and $y_1'(0)=0$, then $y_1=0$ everywhere`, true], [R`$y_1y_2$ is also a solution`, false], [R`$y_1=x^2$ is possible`, false]],
          hint: R`Use uniqueness for initial value problems, and Abel's formula $W=Ce^{-\int p}$.`,
          why: [R`By Abel, $W=Ce^{-\int p\,dx}$, which is zero everywhere or nowhere. If $y_1(0)=y_2(0)=0$, then $W(0)=0$.`, R`$y_1(0)=y_1'(0)=0$ is also satisfied by $y=0$, so uniqueness gives $y_1=0$. That rules out $x^2$ too.`, R`Sums and multiples of solutions are solutions, products are usually not: $e^x\cdot e^x$ doesn't solve $y''=y$.`],
        },
      ],
    },

    forced: {
      guide: {
        ideas: [
          R`General solution of $y''+ay'+by=g(x)$: any one **particular** solution $y_p$ plus all solutions $y_h$ of the homogeneous equation.`,
          R`**Undetermined coefficients:** guess the same type as $g$. $e^{rx}\to Ae^{rx}$, polynomial $\to$ full polynomial of the same degree, $\cos\omega x$ or $\sin\omega x\to A\cos\omega x+B\sin\omega x$.`,
          R`If any term of the guess solves the homogeneous equation, multiply the guess by $x$ (by $x^2$ for a double root).`,
          R`**Resonance:** forcing an undamped oscillator at its own frequency gives $t\sin\omega_0t$ or $t\cos\omega_0t$, which grows without bound.`,
          R`**Variation of parameters** works for any $g$: $y_p=-y_1\int\frac{y_2g}W+y_2\int\frac{y_1g}W$.`,
        ],
        approach: [
          R`Find $y_h$ first. You need it to check the guess.`,
          R`Substitute the guess, match coefficients, then solve for $A,B,\dots$`,
          R`Apply initial conditions **last**, to $y_h+y_p$.`,
          R`With damping, $y_h$ dies out and $y_p$ is the steady state. For $y''+cy'+ky=F\cos\omega t$ its amplitude is $\dfrac F{\sqrt{(k-\omega^2)^2+c^2\omega^2}}$.`,
        ],
        ex: {
          q: R`Solve $y''-3y'+2y=e^x$, $\;y(0)=0$, $y'(0)=0$.`,
          s: [R`$y_h=C_1e^x+C_2e^{2x}$. The guess $Ae^x$ is in $y_h$, so use $Axe^x$.`, R`Substituting: $A(2-3)e^x=e^x$, so $A=-1$.`, R`$y=C_1e^x+C_2e^{2x}-xe^x$ with $C_1+C_2=0$, $C_1+2C_2-1=0$.`],
          a: R`$y=e^{2x}-e^x-xe^x$`,
        },
        traps: [
          R`For $g=\cos\omega x$, guessing only $A\cos\omega x$. A $y'$ term produces sines too.`,
          R`For $g=x^2$, guessing only $Ax^2$ instead of $Ax^2+Bx+C$.`,
          R`Using $y(0)$ and $y'(0)$ on $y_h$ alone.`,
        ],
        fig: fig.plot({ x: [0, 20], y: [-5.5, 5.5], h: 220, fns: [{ f: (t) => (t / 4) * Math.sin(2 * t), c: 1 }, { f: (t) => t / 4, c: 2, dash: true, w: 1.6 }, { f: (t) => -t / 4, c: 2, dash: true, w: 1.6 }] }),
        figcap: R`Resonance: $y''+4y=\cos2t$ from rest gives $y=\frac t4\sin2t$, with steadily growing amplitude.`,
      },
      qs: [
        (r) => {
          let a, b, k, A, D;
          do { a = r.int(-4, 4); b = r.int(-5, 5); k = r.nz(-3, 3); A = r.nz(-4, 4); D = k * k + a * k + b; } while (D === 0 || (a === 0 && b === 0) || a * a - 4 * b < 0);
          const an = S([A, E(k)]);
          return {
            q: R`Find the solution of $${lhs(a, b)}=${f.co(A * D)}${te(k)}$ that is a multiple of $${te(k)}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y - A * D * Math.exp(k * x)),
            hint: R`Substitute $y=A${te(k)}$.`,
            why: [R`With $y=A${te(k)}$: $y'=${f.co(k)}A${te(k)}$ and $y''=${f.co(k * k)}A${te(k)}$.`, R`The left side becomes $A(${k * k}${a ? f.sg(a * k) : ""}${b ? f.sg(b) : ""})${te(k)}=${f.co(D)}A${te(k)}$.`, R`$${f.co(D)}A=${A * D}$, so $A=${A}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), A = r.nz(-3, 3), B = r.nz(-4, 4), C = r.int(-4, 4), g = [b * A, 2 * a * A + b * B, 2 * A + a * B + b * C], an = f.polyA([A, B, C]);
          return {
            lv: 2, q: R`Find the polynomial solution of $${lhs(a, b)}=${f.poly(g, "x")}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y - f.polyV(g, x)),
            hint: R`Try $Ax^2+Bx+C$, with all three terms.`,
            why: [R`$y''=2A$ and $y'=2Ax+B$, so the left side is $${f.co(b)}Ax^2+(${f.lc([2 * a, b], ["A", "B"])})x+(${f.lc([2, a, b], ["A", "B", "C"])})$.`, R`Matching $x^2$: $A=${A}$. Matching $x$: $${f.co(b)}B=${g[1]}${f.sg(-2 * a * A)}$, so $B=${B}$.`, R`Constants: $${f.co(b)}C=${g[2]}${f.sg(-2 * A)}${f.sg(-a * B)}$, so $C=${C}$.`],
          };
        },
        (r) => {
          let a, b, w, A, B, p, q;
          do { a = r.int(-3, 3); b = r.int(-3, 6); w = r.int(1, 3); A = r.int(-3, 3); B = r.int(-3, 3); p = (b - w * w) * A + a * w * B; q = (b - w * w) * B - a * w * A; } while ((a === 0 && b === w * w) || (a === 0 && b === 0) || (A === 0 && B === 0) || Math.abs(p) + Math.abs(q) > 25);
          const W = w === 1 ? "" : w, an = S([A, `cos(${w === 1 ? "" : w + "*"}x)`], [B, `sin(${w === 1 ? "" : w + "*"}x)`]), c = R`\cos ${W}x`, s = R`\sin ${W}x`;
          return {
            lv: 2, q: R`Find the solution of $${lhs(a, b)}=${f.lc([p, q], [c, s])}$ of the form $A${c}+B${s}$.`, a: an, v: sol(an, (x, y, u, v) => v + a * u + b * y - p * Math.cos(w * x) - q * Math.sin(w * x)),
            hint: R`Substitute, then match the coefficients of cosine and sine.`,
            why: [R`$y''=-${W === "" ? "" : w * w}y$, so the left side is $${a ? f.co(a) + "y'" : ""}${a ? s0(b - w * w, "y") : f.co(b - w * w) + "y"}$.`, R`Cosine: $${f.lc([b - w * w, a * w], ["A", "B"])}=${p}$. Sine: $${f.lc([-a * w, b - w * w], ["A", "B"])}=${q}$.`, R`$A=${A}$, $B=${B}$.`],
          };
        },
        (r) => {
          const p = r.nz(-3, 3), q = r.pick([-3, -2, -1, 1, 2, 3].filter((x) => x !== p)), w = r.int(1, 4), z = r.int(0, 4), W = w === 1 ? " " : w, e = te(p);
          const C = [
            [lhs(-(p + q), p * q), `3${e}`, [`Ax${e}`, `A${e}`, `Ax^2${e}`, `(Ax^2+B)${e}`], R`$${p}$ is a simple root of the characteristic equation (the roots are $${p}$ and $${q}$).`, R`$A${e}$ would give $0$ on the left, so multiply by $x$ once.`],
            [lhs(-2 * p, p * p), `3${e}`, [`Ax^2${e}`, `Ax${e}`, `A${e}`, `(Ax+B)${e}`], R`$${p}$ is a **double** root, so $${e}$ and $x${e}$ both solve the homogeneous equation.`, R`Multiply by $x^2$.`],
            [lhs(0, w * w), R`\sin${W}x`, [R`x(A\cos${W}x+B\sin${W}x)`, R`A\cos${W}x+B\sin${W}x`, R`Ax\sin${W}x`, R`x^2(A\cos${W}x+B\sin${W}x)`], R`The homogeneous solutions are $\cos${W}x$ and $\sin${W}x$, the same frequency as the forcing.`, R`Multiply the usual guess by $x$. Both terms are needed: for a sine forcing the cosine term is the one that survives.`],
            [lhs(-(p + q), p * q), `x${e}`, [`(Ax^2+Bx)${e}`, `(Ax+B)${e}`, `Ax${e}`, `Ax^2${e}`], R`The usual guess is $(Ax+B)${e}$, but $B${e}$ solves the homogeneous equation ($${p}$ is a simple root).`, R`Multiply the whole guess by $x$.`],
            [lhs(-p, 0), `x`, [`Ax^2+Bx`, `Ax+B`, `Ax`, `Ax^3+Bx^2`], R`Constants solve the homogeneous equation, since $0$ is a root.`, R`Multiply the usual guess $Ax+B$ by $x$.`],
          ][z];
          return { lv: 2, q: R`Which is the right guess for a particular solution of $${C[0]}=${C[1]}$?`, mc: C[2].map((x) => `$${x}$`), hint: R`Solve the homogeneous equation first.`, why: [C[3], C[4]] };
        },
        (r) => {
          let p, q, A, c1, c2;
          do { p = r.int(-3, 3); q = r.int(-3, 3); A = r.nz(-3, 3); c1 = r.int(-3, 3); c2 = r.nz(-3, 3); } while (p === q || p === 0);
          const a = -(p + q), b = p * q, g = A * (p - q), an = S([c1, E(p)], [c2, E(q)], [A, `x*${E(p)}`]), y0 = c1 + c2, y1 = c1 * p + c2 * q + A;
          return {
            lv: 3, q: R`Solve $${lhs(a, b)}=${f.co(g)}${te(p)}$, $\;y(0)=${y0}$, $\;y'(0)=${y1}$.`, a: an, v: sol(an, (x, y, u, w) => w + a * u + b * y - g * Math.exp(p * x)) && at(an, 0, y0, y1),
            hint: R`$${te(p)}$ solves the homogeneous equation, so try $Ax${te(p)}$.`,
            why: [R`Roots $${p}$ and $${q}$: $y_h=C_1${te(p)}+${q === 0 ? "C_2" : `C_2${te(q)}`}$.`, R`$y_p=Ax${te(p)}$ gives $A(2\cdot${f.par(p)}${a ? f.sg(a) : ""})=${f.co(p - q)}A=${g}$, so $A=${A}$.`, R`$C_1+C_2=${y0}$ and $${f.lc([p, q], ["C_1", "C_2"])}${f.sg(A)}=${y1}$, so $C_1=${c1}$, $C_2=${c2}$.`, R`$y=${T(an)}$.`],
          };
        },
        (r) => {
          const w = r.int(1, 5), F0 = r.int(1, 8), z = r.bool(), W = w === 1 ? "" : w, A = f.fr(F0, 2 * w), wt = w === 1 ? "t" : `${w}*t`, an = z ? `(${A})*t*sin(${wt})` : `(${f.fr(F0, 2 * w * w)})*sin(${wt})-(${A})*t*cos(${wt})`, g = (t) => V(an, { t });
          return {
            lv: 3, q: R`An undamped spring starts at rest at $0$: $y''+${W === "" ? "" : w * w}y=${f.co(F0)}${z ? R`\cos` : R`\sin`} ${W}t$, $\;y(0)=y'(0)=0$. Find $y(t)$.`, a: an, v: sol(an, (t, y, u, q) => q + w * w * y - F0 * (z ? Math.cos(w * t) : Math.sin(w * t)), undefined, "t") && at(an, 0, 0, 0, "t"),
            whyfig: fig.plot({ x: [0, (8 * Math.PI) / w], y: (() => { const M = ((F0 / (2 * w)) * 8 * Math.PI) / w; return [-M * 1.1, M * 1.1]; })(), h: 200, fns: [{ f: g }, { f: (t) => (F0 / (2 * w)) * t, c: 2, dash: true, w: 1.4 }, { f: (t) => (-F0 / (2 * w)) * t, c: 2, dash: true, w: 1.4 }] }),
            hint: R`The forcing has the natural frequency. Try $t(A\cos ${W}t+B\sin ${W}t)$.`,
            why: [R`For $y_p=t(A\cos ${W}t+B\sin ${W}t)$ the left side is $${2 * w}(B\cos ${W}t-A\sin ${W}t)$.`, z ? R`So $B=\frac{${F0}}{${2 * w}}$, $A=0$.` : R`So $A=-\frac{${F0}}{${2 * w}}$, $B=0$.`, z ? R`$y_p(0)=y_p'(0)=0$ already, so nothing from $y_h$ is needed.` : R`$y_p'(0)=-\frac{${F0}}{${2 * w}}$ must be cancelled by a term $C\sin ${W}t$ with $${f.co(w)}C=\frac{${F0}}{${2 * w}}$.`, R`$y=${T(an)}$. The amplitude grows like $${f.frac(F0, 2 * w) === "1" ? "" : f.frac(F0, 2 * w)}t$.`],
          };
        },
        (r) => {
          let k, w, c, F0, D, N;
          do { k = r.int(1, 30); w = r.int(1, 5); c = r.int(1, 6); D = (k - w * w) ** 2 + c * c * w * w; N = Math.round(Math.sqrt(D)); F0 = r.int(1, 12); } while (N * N !== D || k === w * w);
          return {
            lv: 2, q: R`Find the amplitude of the steady-state motion of $y''+${f.co(c)}y'+${f.co(k)}y=${f.co(F0)}\cos ${w === 1 ? "" : w}t$.`, a: f.fr(F0, N), v: (() => { const p = k - w * w, q = c * w, A = (F0 * p) / D, B = (F0 * q) / D, g = (t) => A * Math.cos(w * t) + B * Math.sin(w * t), t = 0.4; return Math.abs(d2(g, t) + c * num.d(g, t) + k * g(t) - F0 * Math.cos(w * t)) < 1e-3 ? Math.max(...Array.from({ length: 20000 }, (_, i) => g((i * 2 * Math.PI) / w / 20000))) : NaN; })(),
            hint: R`The homogeneous part dies out. Amplitude: $\dfrac F{\sqrt{(k-\omega^2)^2+c^2\omega^2}}$.`,
            why: [R`$k-\omega^2=${k}-${w * w}=${k - w * w}$ and $c\,\omega=${c * w}$.`, R`$\sqrt{${f.par(k - w * w)}^2+${c * w}^2}=${N}$.`, R`Amplitude $=\frac{${F0}}{${N}}${f.gcd(F0, N) > 1 ? `=${f.frac(F0, N)}` : ""}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 5), w2 = r.int(1, 20), k2 = 2 * w2 + c * c, k = f.fr(k2, 2), an = `sqrt(${w2})`, K = k2 / 2, G = (w) => 1 / Math.sqrt((K - w * w) ** 2 + c * c * w * w), w0 = Math.sqrt(w2);
          return {
            lv: 3, q: R`For $y''+${f.co(c)}y'+${f.frac(k2, 2)}y=\cos\omega t$, which forcing frequency $\omega>0$ gives the largest steady-state amplitude?`, a: an, v: G(w0) > G(w0 * 1.01) && G(w0) > G(w0 * 0.99),
            whyfig: fig.plot({ x: [0, w0 * 2.5], y: [0, G(w0) * 1.2], h: 190, fns: [{ f: G }], pts: [[w0, G(w0), ""]] }),
            hint: R`Minimize $(k-\omega^2)^2+c^2\omega^2$. Use $s=\omega^2$.`,
            why: [R`Let $s=\omega^2$ and minimize $\left(${f.frac(k2, 2)}-s\right)^2+${c * c === 1 ? "" : c * c}s$.`, R`Derivative: $-2\left(${f.frac(k2, 2)}-s\right)+${c * c}=0$, so $s=${f.frac(k2, 2)}-\frac{${c * c}}2=${w2}$.`, R`$\omega=${f.root(w2)}$, a bit below the undamped frequency $\sqrt{${f.frac(k2, 2)}}$.`],
          };
        },
        (r) => {
          const p = r.nz(-3, 3), k = r.nz(-4, 4), z = r.bool(), in0 = z ? "x-1-ln(x)" : "x*ln(x)-x+1", an = `${k === 1 ? "" : k === -1 ? "-" : k + "*"}${E(p)}*(${in0})`;
          return {
            lv: 3, q: R`Solve $${lhs(-2 * p, p * p)}=\dfrac{${f.co(k)}${te(p)}}{${z ? "x^2" : "x"}}$ for $x>0$, with $y(1)=y'(1)=0$.`, a: an, dom: "pos", v: sol(an, (x, y, u, w) => w - 2 * p * u + p * p * y - (k * Math.exp(p * x)) / (z ? x * x : x), [0.7, 1.4, 2]) && at(an, 1, 0, 0),
            hint: R`Put $y=${te(p)}u(x)$. What is the equation for $u$?`,
            why: [R`$${p}$ is a double root. With $y=${te(p)}u$ the left side is $${te(p)}u''$, so $u''=\frac{${k}}{${z ? "x^2" : "x"}}$.`, z ? R`$u'=${-k === 1 ? "" : -k === -1 ? "-" : -k}\frac1x+C$ and $u'(1)=0$ gives $C=${k}$.` : R`$u'=${f.co(k)}\ln x+C$ and $u'(1)=0$ gives $C=0$.`, R`Integrating with $u(1)=0$: $u=${f.co(k)}(${T(in0)})$.`, R`$y=${T(an)}$.`],
          };
        },
      ],
    },

    laplace: {
      guide: {
        ideas: [
          R`$\mathcal L\{f\}=F(s)=\int_0^\infty e^{-st}f(t)\,dt$. It's linear, and it turns differentiation into algebra.`,
          R`$\mathcal L\{e^{at}\}=\dfrac1{s-a}$, $\;\mathcal L\{t^n\}=\dfrac{n!}{s^{n+1}}$, $\;\mathcal L\{\cos bt\}=\dfrac s{s^2+b^2}$, $\;\mathcal L\{\sin bt\}=\dfrac b{s^2+b^2}$.`,
          R`$\mathcal L\{y'\}=sY-y(0)$, $\;\mathcal L\{y''\}=s^2Y-sy(0)-y'(0)$.`,
          R`Shifts: $\mathcal L\{e^{at}f(t)\}=F(s-a)$, and $\mathcal L\{u_c(t)f(t-c)\}=e^{-cs}F(s)$, where $u_c$ is $0$ before $c$ and $1$ after.`,
          R`$\mathcal L\{tf\}=-F'(s)$, $\;\mathcal L\{\delta(t-c)\}=e^{-cs}$, $\;\mathcal L\{f*g\}=FG$ with $(f*g)(t)=\int_0^tf(\tau)g(t-\tau)\,d\tau$.`,
        ],
        approach: [
          R`Transform both sides, put in the initial values, and solve for $Y(s)$.`,
          R`Partial fractions for real roots. For $s^2+ps+q$ with complex roots, complete the square.`,
          R`Before using the $e^{-cs}$ rule, write the function in terms of $t-c$.`,
          R`Check with $\lim_{s\to\infty}sF(s)=f(0)$.`,
        ],
        ex: {
          q: R`Solve $y''+4y=8$, $\;y(0)=0$, $y'(0)=2$.`,
          s: [R`$s^2Y-2+4Y=\frac8s$, so $Y=\frac8{s(s^2+4)}+\frac2{s^2+4}$.`, R`$\frac8{s(s^2+4)}=\frac2s-\frac{2s}{s^2+4}$.`],
          a: R`$y=2-2\cos2t+\sin2t$`,
        },
        traps: [
          R`$\mathcal L\{fg\}\ne FG$. The product $FG$ belongs to the convolution.`,
          R`Missing a factor: $\mathcal L^{-1}\left\{\frac1{s^2+9}\right\}=\frac13\sin3t$.`,
          R`With $(s-a)^2+b^2$ below, the numerator must also be written with $s-a$.`,
        ],
        fig: fig.plot({ x: [0, 6], y: [-0.2, 2.3], h: 210, fns: [{ f: (t) => (t < 2 ? 0 : (t - 2) ** 2 / 4), c: 2 }, { f: (t) => (t * t) / 4, c: 1, dash: true }], labels: [[1.9, 1.5, "f(t)", { c: 1 }], [5.2, 1.6, "shifted", { c: 2 }]] }),
        figcap: R`$u_2(t)f(t-2)$ is $f$ started $2$ later and zero before that. Its transform is $e^{-2s}F(s)$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-4, 4), n = r.int(1, 4), p = r.nz(-5, 5), q = r.nz(-5, 5), b = r.int(1, 5), z = r.bool(), bt = b === 1 ? " t" : `${b}t`;
          const an = z ? `${p}/${sm(a)}+${f.par(q * f.fact(n))}/s^${n + 1}` : `${p}/${sm(a)}+${f.par(q)}*s/(s^2+${b * b})`, g = (t) => p * Math.exp(a * t) + q * (z ? t ** n : Math.cos(b * t));
          return {
            q: R`Find the Laplace transform of $${f.lc([p, q], [te(a, "t"), z ? pw(n, "t") : R`\cos${bt}`])}$.`, a: an, v: (s) => lap(g, s), at: [6, 7, 9], in: "s",
            hint: R`Transform each term.`,
            why: [R`$\mathcal L\{${te(a, "t")}\}=${T(`1/${sm(a)}`)}$.`, z ? R`$\mathcal L\{${pw(n, "t")}\}=\frac{${n}!}{s^{${n + 1}}}=\frac{${f.fact(n)}}{s^{${n + 1}}}$.` : R`$\mathcal L\{\cos${bt}\}=\frac s{s^2+${b * b}}$.`, R`Together: $${T(an)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.int(1, 5), n = r.int(1, 3), z = r.int(0, 2), bt = b === 1 ? " t" : `${b}t`, D = `(${sm(a)}^2+${b * b})`;
          const C = [[R`${te(a, "t")}\sin${bt}`, `${b}/${D}`, (t) => Math.exp(a * t) * Math.sin(b * t), R`\frac{${b}}{s^2+${b * b}}`], [R`${te(a, "t")}\cos${bt}`, `${sm(a)}/${D}`, (t) => Math.exp(a * t) * Math.cos(b * t), R`\frac s{s^2+${b * b}}`], [`${pw(n, "t")}${te(a, "t")}`, `${f.fact(n)}/${sm(a)}^${n + 1}`, (t) => t ** n * Math.exp(a * t), R`\frac{${f.fact(n)}}{s^{${n + 1}}}`]][z];
          return {
            q: R`Find the Laplace transform of $${C[0]}$.`, a: C[1], v: (s) => lap(C[2], s), at: [6, 7, 9], in: "s",
            hint: R`Multiplying by $${te(a, "t")}$ replaces $s$ by $s${f.sg(-a)}$.`,
            why: [R`Without the exponential the transform is $${C[3]}$.`, R`Replace every $s$ by $s${f.sg(-a)}$: $${T(C[1])}$.`],
          };
        },
        (r) => {
          let a, b, A, B;
          do { a = r.int(-4, 4); b = r.int(-4, 4); A = r.nz(-5, 5); B = r.nz(-5, 5); } while (a <= b);
          const p = A + B, q = -A * b - B * a, an = S([A, E(a, "t")], [B, E(b, "t")]);
          return {
            q: R`Find the inverse Laplace transform of $\dfrac{${f.poly([p, q], "s")}}{${f.poly([1, -(a + b), a * b], "s")}}$.`, a: an, v: [6, 8].every((s) => near(lap((t) => V(an, { t }), s, 250), (p * s + q) / ((s - a) * (s - b)), 1e-5)),
            hint: R`Factor the denominator and use partial fractions.`,
            why: [R`$${f.poly([1, -(a + b), a * b], "s")}=${a === 0 ? "s" : `(${f.poly([1, -a], "s")})`}${b === 0 ? "s" : `(${f.poly([1, -b], "s")})`}$, so write it as $\frac A{${f.poly([1, -a], "s")}}+\frac B{${f.poly([1, -b], "s")}}$.`, R`Cover-up at $s=${a}$: $A=\frac{${p * a + q}}{${a - b}}=${A}$. At $s=${b}$: $B=\frac{${p * b + q}}{${b - a}}=${B}$.`, R`$${T(an)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 3), b = r.int(1, 5), A = r.nz(-4, 4), B = r.int(-4, 4), bt = b === 1 ? "t" : `${b}*t`, btx = b === 1 ? " t" : `${b}t`, q = -A * a + B * b, an = `${E(a, "t")}*(${S([A, `cos(${bt})`], [B, `sin(${bt})`])})`;
          return {
            lv: 2, q: R`Find the inverse Laplace transform of $\dfrac{${f.poly([A, q], "s")}}{${f.poly([1, -2 * a, a * a + b * b], "s")}}$.`, a: an, v: [6, 8].every((s) => near(lap((t) => V(an, { t }), s, 250), (A * s + q) / ((s - a) ** 2 + b * b), 1e-5)),
            hint: R`The denominator has no real roots. Complete the square.`,
            why: [R`$${f.poly([1, -2 * a, a * a + b * b], "s")}=(s${f.sg(-a)})^2+${b * b}$.`, R`Numerator: $${f.poly([A, q], "s")}=${f.co(A)}(s${f.sg(-a)})${B ? f.sg(B * b) : ""}$.`, R`This gives $${te(a, "t")}$ times $${f.co(A)}\cos${btx}${B ? ` ${B < 0 ? "-" : "+"} ${b === 1 ? (Math.abs(B) === 1 ? "" : Math.abs(B)) : `\\frac{${Math.abs(B * b)}}{${b}}`}\\sin${btx}` : ""}$: $\;${T(an)}$.`],
          };
        },
        (r) => {
          let p, q, k, y0, y1, g;
          do { p = r.int(-4, 3); q = r.int(-4, 3); k = r.int(-4, 4); g = r.nz(-5, 5); y0 = r.int(-3, 3); y1 = r.int(-3, 3); } while (p <= q || k === p || k === q);
          const a = -(p + q), b = p * q, den = `(s^2+${f.par(a)}*s+${f.par(b)})`, N = [y0, y1 + a * y0], an = `((${f.polyA(N, "s")})+${f.par(g)}/${sm(k)})/${den}`;
          const A = g / (k * k + a * k + b), c2 = (y1 - A * k - p * (y0 - A)) / (q - p), c1 = y0 - A - c2;
          return {
            lv: 2, q: R`Let $Y=\mathcal L\{y\}$, where $${lhs(a, b)}=${k === 0 ? g : f.co(g) + te(k, "t")}$, $\;y(0)=${y0}$, $\;y'(0)=${y1}$. Find $Y(s)$. (Don't invert.)`, a: an, v: (s) => A / (s - k) + c1 / (s - p) + c2 / (s - q), at: [5, 6.5, 8], in: "s",
            show: R`$Y=\dfrac{${N.some((x) => x) ? f.poly(N, "s") + (g < 0 ? " - " : " + ") : g < 0 ? "-" : ""}\frac{${Math.abs(g)}}{${f.poly([1, -k], "s")}}}{${f.poly([1, a, b], "s")}}$`,
            hint: R`$\mathcal L\{y''\}=s^2Y-sy(0)-y'(0)$ and $\mathcal L\{y'\}=sY-y(0)$.`,
            why: [R`Left side: $(${f.poly([1, a, b], "s")})Y${N.some((x) => x) ? `-(${f.poly(N, "s")})` : ""}$, where the last part collects the initial values.`.replace(N.some((x) => x) ? "" : ", where the last part collects the initial values", N.some((x) => x) ? "" : " since both initial values are $0$"), R`Right side: $\frac{${g}}{${f.poly([1, -k], "s")}}$.`, R`Move the initial values to the right and divide by $${f.poly([1, a, b], "s")}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 4), k = r.int(1, 5), z = r.int(0, 2), kk = k === 1 ? "" : k, e = c === 1 ? "e^(-s)" : `e^(-${c}*s)`, et = c === 1 ? "e^{-s}" : `e^{-${c}s}`;
          const C = [
            [R`f(t)=${k}$ for $0\le t<${c}$ and $f(t)=0$ for $t\ge${c}`, `${k}*(1-${e})/s`, (t) => (t < c ? k : 0), [R`$f=${k}-${kk}u_{${c}}(t)$.`, R`$\mathcal L\{u_{${c}}\}=\frac{${et}}s$.`], (t) => (t < c ? k : 0)],
            [R`f(t)=0$ for $0\le t<${c}$ and $f(t)=${kk}(t-${c})$ for $t\ge${c}`, `${k}*${e}/s^2`, (t) => (t < c ? 0 : k * (t - c)), [R`$f=u_{${c}}(t)\,g(t-${c})$ with $g(t)=${kk}t$.`, R`$\mathcal L\{g\}=\frac{${k}}{s^2}$, and the shift multiplies by $${et}$.`]],
            [R`f(t)=0$ for $0\le t<${c}$ and $f(t)=${kk}t$ for $t\ge${c}`, `${k}*${e}*(1/s^2+${c}/s)`, (t) => (t < c ? 0 : k * t), [R`Write $t=(t-${c})+${c}$, so $f=u_{${c}}(t)\,g(t-${c})$ with $g(t)=${kk}t+${k * c}$.`, R`$\mathcal L\{g\}=\frac{${k}}{s^2}+\frac{${k * c}}s$, and the shift multiplies by $${et}$.`]],
          ][z];
          return {
            lv: 2, q: R`Find the Laplace transform of the function with $${C[0]}$.`, a: C[1], v: (s) => num.int((t) => Math.exp(-s * t) * C[2](t), 0, c, 400) + num.int((t) => Math.exp(-s * t) * (z === 0 ? 0 : C[2](t)), c, c + 40 / s, 1500), at: [0.8, 1.3, 2], in: "s",
            fig: fig.plot({ x: [0, c + 3], y: [-0.5, Math.max(k + 1, z ? k * (z === 2 ? c + 3 : 3) : 0)], h: 180, fns: [{ f: (t) => (t < c ? C[2](t) : NaN), c: 1 }, { f: (t) => (t >= c ? C[2](t) : NaN), c: 1 }] }),
            hint: R`Use the step function $u_{${c}}$, and write what follows it in terms of $t-${c}$.`, why: [...C[3], R`$F(s)=${T(C[1])}$.`],
          };
        },
        (r) => {
          const w = r.int(1, 4), c = r.int(1, 3), q = r.pick([[1, 6, "1/2"], [1, 2, "1"], [5, 6, "1/2"], [3, 2, "-1"], [7, 6, "-1/2"], [1, 1, "0"], [1, 4, "sqrt(2)/2"]]), k = r.int(1, 6), tt = `${c}+${f.frac(q[0], q[1] * w).replace(/^1$/, "")}\\pi`.replace(/\\frac\{(\d+)\}\{(\d+)\}\\pi/, (_, a, b) => `\\frac{${a === "1" ? "" : a}\\pi}{${b}}`), an = `(${k})*(${q[2]})/${w}`, v = (k / w) * Math.sin((Math.PI * q[0]) / q[1]);
          return {
            lv: 3, q: R`A spring at rest is struck at $t=${c}$: $y''+${f.co(w * w)}y=${f.co(k)}\delta(t-${c})$, $\;y(0)=y'(0)=0$. Find $y\left(${tt}\right)$.`, a: q[2] === "0" ? 0 : T(an) && an.includes("sqrt") ? `${f.fr(k, 2 * w).includes("/") ? `(${f.fr(k, 2 * w)})` : f.fr(k, 2 * w)}*sqrt(2)` : f.fr(k * Math.round(2 * V(q[2])), 2 * w), v,
            whyfig: fig.plot({ x: [0, c + 7], y: [(-k / w) * 1.3, (k / w) * 1.3], h: 180, fns: [{ f: (t) => (t < c ? 0 : (k / w) * Math.sin(w * (t - c))) }], pts: [[c + (Math.PI * q[0]) / q[1] / w, v, ""]] }),
            hint: R`$\mathcal L\{\delta(t-${c})\}=e^{-${c === 1 ? "" : c}s}$.`,
            why: [R`$(s^2+${w * w})Y=${f.co(k)}e^{-${c === 1 ? "" : c}s}$, so $Y=e^{-${c === 1 ? "" : c}s}\cdot\frac{${k}}{s^2+${w * w}}$.`, R`$y=${f.frac(k, w) === "1" ? "" : f.frac(k, w)}\,u_{${c}}(t)\sin(${w === 1 ? `t-${c}` : `${w}(t-${c})`})$: nothing happens before the blow.`, R`At the given time $${w === 1 ? `t-${c}` : `${w}(t-${c})`}=${T(`${q[0]}*pi/${q[1]}`)}$, with sine $${T(q[2])}$. So $y=${T(String(q[2] === "0" ? 0 : an.includes("sqrt") ? `(${f.fr(k, 2 * w)})*sqrt(2)` : f.fr(k * Math.round(2 * V(q[2])), 2 * w)))}$.`],
          };
        },
        (r) => {
          const z = r.int(0, 2), [b, hi] = r.sample([-3, -2, -1, 1, 2, 3], 2).sort((x, y) => x - y), a = z === 1 ? hi : r.nz(-3, 3), C = [
            [`t`, te(a, "t"), `(${E(a, "t")}-1-${f.par(a)}*t)/${a * a}`, (u) => u, (u) => Math.exp(a * u), R`\frac1{s^2(s${f.sg(-a)})}`],
            [te(a, "t"), te(b, "t"), a - b === 1 ? `${E(a, "t")}-${E(b, "t")}` : `(${E(a, "t")}-${E(b, "t")})/${a - b}`, (u) => Math.exp(a * u), (u) => Math.exp(b * u), R`\frac1{(s${f.sg(-a)})(s${f.sg(-b)})}`],
            [`1`, R`\sin ${Math.abs(a) === 1 ? "" : Math.abs(a)}t`, `(1-cos(${Math.abs(a)}*t))/${Math.abs(a)}`, () => 1, (u) => Math.sin(Math.abs(a) * u), R`\frac{${Math.abs(a)}}{s(s^2+${a * a})}`],
          ][z];
          return {
            lv: 3, q: R`Compute the convolution $(f*g)(t)=\int_0^tf(\tau)g(t-\tau)\,d\tau$ for $f(t)=${C[0]}$ and $g(t)=${C[1]}$.`, a: C[2], v: (t) => num.int((u) => C[3](u) * C[4](t - u), 0, t, 200), in: "t",
            hint: R`Integrate directly, or invert the product of the transforms.`,
            why: [R`$\mathcal L\{f*g\}=FG=${C[5]}$.`, [R`Partial fractions: $\frac1{${a * a}}\left(\frac1{s${f.sg(-a)}}-\frac1s${a < 0 ? "+" : "-"}\frac{${Math.abs(a)}}{s^2}\right)$.`, R`Partial fractions: $${a - b === 1 ? '' : `\\frac1{${a - b}}`}\left(\frac1{s${f.sg(-a)}}-\frac1{s${f.sg(-b)}}\right)$.`, R`Directly: since $f=1$, it's $\int_0^t\sin(${Math.abs(a) === 1 ? "" : Math.abs(a)}u)\,du$.`][z], R`$(f*g)(t)=${T(C[2])}$.`],
          };
        },
        {
          lv: 3, q: R`$F=\mathcal L\{f\}$ and $G=\mathcal L\{g\}$, with $f,g$ continuous and of exponential order. Which are always true?`,
          multi: [[R`$\mathcal L\{f*g\}=F(s)G(s)$`, true], [R`$\mathcal L\{f\cdot g\}=F(s)G(s)$`, false], [R`$\mathcal L\left\{\int_0^tf(\tau)\,d\tau\right\}=\frac{F(s)}s$`, true], [R`$\mathcal L\{t\,f(t)\}=-F'(s)$`, true], [R`$\mathcal L\{f(t-2)\}=e^{-2s}F(s)$ even without a step function`, false], [R`$F(s)\to0$ as $s\to\infty$`, true]],
          hint: R`Test with $f=g=1$.`,
          why: [R`With $f=g=1$: $\mathcal L\{1\cdot1\}=\frac1s$, but $FG=\frac1{s^2}=\mathcal L\{t\}$ and $1*1=t$.`, R`$\int_0^tf=1*f$, whose transform is $\frac1sF$.`, R`Differentiating $\int_0^\infty e^{-st}f\,dt$ in $s$ brings down $-t$.`, R`For $f(t)=t$, $\mathcal L\{t-2\}=\frac1{s^2}-\frac2s$, not $\frac{e^{-2s}}{s^2}$.`],
        },
      ],
    },

    systemsde: {
      guide: {
        ideas: [
          R`$\mathbf x'=A\mathbf x$: if $A\mathbf v=\lambda\mathbf v$, then $e^{\lambda t}\mathbf v$ is a solution. With two independent eigenvectors, $\mathbf x=C_1e^{\lambda_1t}\mathbf v_1+C_2e^{\lambda_2t}\mathbf v_2$.`,
          R`Complex $\lambda=\alpha\pm\beta i$: take real and imaginary parts of $e^{\lambda t}\mathbf v$. Solutions rotate, growing or shrinking like $e^{\alpha t}$.`,
          R`**Types at the origin:** real $\lambda$ of opposite sign: saddle. Same sign: node. Complex: spiral ($\alpha\ne0$) or center ($\alpha=0$).`,
          R`Both real parts negative (trace $<0$ and $\det>0$): everything tends to $\mathbf0$.`,
          R`$e^{tA}=I+tA+\frac{t^2}2A^2+\cdots$ and $\mathbf x(t)=e^{tA}\mathbf x(0)$. For $A=\lambda I+N$ with $N^2=0$, $e^{tA}=e^{\lambda t}(I+tN)$.`,
        ],
        approach: [
          R`Find trace and determinant first. They already give the type.`,
          R`Solve for the constants by writing $\mathbf x(0)$ in the eigenvectors.`,
          R`For the direction of a spiral, compute $A\begin{pmatrix}1\\0\end{pmatrix}$: second entry positive means counterclockwise.`,
          R`Nonlinear systems: find equilibria, then use the Jacobian matrix at each one.`,
        ],
        ex: {
          q: R`Solve $x'=x+2y$, $y'=2x+y$, $\;x(0)=3$, $y(0)=1$.`,
          s: [R`Trace $2$, determinant $-3$: $\lambda=3,-1$, a saddle.`, R`Eigenvectors $(1,1)$ and $(1,-1)$, and $(3,1)=2(1,1)+1(1,-1)$.`],
          a: R`$x=2e^{3t}+e^{-t}$, $\;y=2e^{3t}-e^{-t}$`,
        },
        traps: [
          R`A center of the Jacobian says nothing definite about the nonlinear system. The other types carry over.`,
          R`$e^{tA}$ is not the matrix of exponentials of the entries, unless $A$ is diagonal.`,
          R`$e^{A+B}=e^Ae^B$ needs $AB=BA$.`,
        ],
        fig: phase([[1, 2], [2, 1]]),
        figcap: R`Saddle for $A=\begin{pmatrix}1&2\\2&1\end{pmatrix}$. Solutions come in along $(1,-1)$ and leave along $(1,1)$.`,
      },
      qs: [
        (r) => {
          const m = r.int(1, 4), c = r.int(-6, 6), k = r.nz(-9, 9), A = [["0", "1"], [f.fr(-k, m), f.fr(-c, m)]];
          return {
            q: R`Write $${f.co(m)}y''${s0(c, "y'")}${s0(k, "y")}=0$ as $\mathbf x'=A\mathbf x$ with $\mathbf x=\begin{pmatrix}y\\y'\end{pmatrix}$. Find $A$.`, mat: A, v: (() => { const t = -V(A[1][1]), d = -V(A[1][0]); return near(m * t, c) && near(m * d, k) ? [0, 1, -k / m, -c / m] : false; })(),
            hint: R`The first row says $y'=y'$. Solve the equation for $y''$ to get the second.`,
            why: [R`$x_1=y$ and $x_2=y'$, so $x_1'=x_2$: first row $(0,\,1)$.`, R`$x_2'=y''=${m > 1 ? `\\frac{${f.lc([-k, -c], ["y", "y'"])}}{${m}}` : f.lc([-k, -c], ["y", "y'"])}$.`, R`$A=${f.mat(A.map((q) => q.map((x) => T(x))))}$.`],
          };
        },
        (r) => {
          const n = r.pick(["saddle", "stable node", "unstable node", "stable spiral", "unstable spiral", "center"]);
          let A;
          do { A = [[r.int(-5, 5), r.nz(-5, 5)], [r.nz(-5, 5), r.int(-5, 5)]]; } while (kind(A) !== n);
          const t = A[0][0] + A[1][1], d = f.det(A), D = t * t - 4 * d, all = ["saddle", "stable node", "unstable node", "stable spiral", "unstable spiral", "center"];
          return {
            q: R`What type of equilibrium is the origin for $\mathbf x'=${f.mat(A)}\mathbf x$?`, mc: [n, ...r.sample(all.filter((x) => x !== n), 3)].map((x) => x[0].toUpperCase() + x.slice(1)), whyfig: phase(A),
            hint: R`Compute the trace, the determinant, and $(\operatorname{tr})^2-4\det$.`,
            why: [R`Trace $${t}$, determinant $${d}$, discriminant $${D}$.`, { saddle: R`$\det<0$: real eigenvalues of opposite sign.`, "stable node": R`$\det>0$ and discriminant $>0$: real eigenvalues of the same sign. Trace $<0$: both negative.`, "unstable node": R`$\det>0$ and discriminant $>0$: real eigenvalues of the same sign. Trace $>0$: both positive.`, "stable spiral": R`Discriminant $<0$: complex eigenvalues. Their real part $${f.frac(t, 2)}$ is negative, so solutions spiral in.`, "unstable spiral": R`Discriminant $<0$: complex eigenvalues. Their real part $${f.frac(t, 2)}$ is positive, so solutions spiral out.`, center: R`Trace $0$ and $\det>0$: purely imaginary eigenvalues, so the orbits are closed ellipses.` }[n]],
          };
        },
        (r) => {
          const P = [[[[-1, 0], [0, -2]], R`Everything moves straight in, without turning around the origin: both eigenvalues are negative.`], [[[1, 0], [0, 2]], R`Everything moves out, without turning around the origin: both eigenvalues are positive.`], [[[1, 0], [0, -1]], R`Out along the $x$-axis and in along the $y$-axis: eigenvalue $1$ for $(1,0)$, $-1$ for $(0,1)$.`], [[[0, 1], [1, 0]], R`Out along $y=x$ and in along $y=-x$: eigenvalue $1$ for $(1,1)$, $-1$ for $(1,-1)$.`], [[[0, -1], [1, 0]], R`Closed circles. At $(1,0)$ the velocity is $(0,1)$: counterclockwise.`], [[[0, 1], [-1, 0]], R`Closed circles. At $(1,0)$ the velocity is $(0,-1)$: clockwise.`], [[[-1, -2], [2, -1]], R`Spirals in: eigenvalues $-1\pm2i$.`], [[[1, -2], [2, 1]], R`Spirals out: eigenvalues $1\pm2i$.`]], s = r.sample(P, 4);
          return { q: R`Which matrix $A$ gives this phase portrait of $\mathbf x'=A\mathbf x$?`, mc: s.map((x) => `$${f.mat(x[0])}$`), fig: phase(s[0][0]), hint: R`Do solutions go in or out, and do they turn? Test the velocity $A\mathbf x$ at $(1,0)$ and $(0,1)$.`, why: [s[0][1], R`The other matrices: ${s.slice(1).map((x) => `$${f.mat(x[0])}$ is ${kind(x[0])[0] === "u" ? "an" : "a"} ${kind(x[0])}`).join(", ")}.`] };
        },
        (r) => {
          let P, p, q, A, c1, c2;
          do { p = r.int(-4, 4); q = r.int(-4, 4); P = [[r.nz(-2, 2), r.nz(-2, 2)], [r.nz(-3, 3), r.nz(-3, 3)]]; c1 = r.nz(-2, 2); c2 = r.nz(-2, 2); } while (p === q || Math.abs(f.det(P)) !== 1);
          const D = f.det(P); A = f.mmul(f.mmul(P, [[p, 0], [0, q]]), [[P[1][1] * D, -P[0][1] * D], [-P[1][0] * D, P[0][0] * D]]);
          const x0 = [0, 1].map((i) => c1 * P[i][0] + c2 * P[i][1]), an = [0, 1].map((i) => S([c1 * P[i][0], E(p, "t")], [c2 * P[i][1], E(q, "t")])), g = (i, t) => V(an[i], { t });
          return {
            lv: 2, q: R`Solve $x'=${f.lc(A[0], ["x", "y"])}$, $\;y'=${f.lc(A[1], ["x", "y"])}$, with $x(0)=${x0[0]}$, $y(0)=${x0[1]}$.`, a: an, labels: ["x", "y"], v: [0, 1].every((i) => near(g(i, 0), x0[i]) && [0.2, 0.5].every((t) => near(num.d((u) => g(i, u), t), A[i][0] * g(0, t) + A[i][1] * g(1, t), 1e-4))),
            hint: R`Find the eigenvalues and eigenvectors, then write the starting point in the eigenvectors.`,
            why: [R`Trace $${p + q}$, determinant $${p * q}$: $\lambda=${p}$ with $\mathbf v=(${P[0][0]},${P[1][0]})$, and $\lambda=${q}$ with $\mathbf w=(${P[0][1]},${P[1][1]})$.`, R`$(${x0[0]},${x0[1]})=${f.lc([c1, c2], ["\\mathbf v", "\\mathbf w"])}$.`, R`$x=${T(an[0])}$, $\;y=${T(an[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 2), b = r.int(1, 4), s = r.pick([1, -1]), x0 = r.nz(-4, 4), y0 = r.int(-3, 3), A = [[a, -s * b], [s * b, a]], bt = b === 1 ? "t" : `${b}*t`, w = (u) => (a ? `${E(a, "t")}*${u}(${bt})` : `${u}(${bt})`), an = [S([x0, w("cos")], [-s * y0, w("sin")]), S([y0, w("cos")], [s * x0, w("sin")])], g = (i, t) => V(an[i], { t }), B = b === 1 ? " t" : `${b}t`;
          return {
            lv: 3, q: R`Solve $\mathbf x'=${f.mat(A)}\mathbf x$, $\;\mathbf x(0)=\begin{pmatrix}${x0}\\${y0}\end{pmatrix}$.`, a: an, labels: ["x", "y"], v: [0, 1].every((i) => near(g(i, 0), [x0, y0][i]) && [0.2, 0.5].every((t) => near(num.d((u) => g(i, u), t), A[i][0] * g(0, t) + A[i][1] * g(1, t), 1e-4))), whyfig: phase(A, [x0, y0]),
            hint: R`$A=${a}I+${b}J$ where $J$ is a quarter turn. The solution rotates at speed $${b}$ and scales by $${te(a, "t")}$.`.replace("0I+", "").replace("1J", "J"),
            why: [R`The eigenvalues are $${a ? a : ""}\pm ${b === 1 ? "" : b}i$.`, R`$e^{tA}=${a ? te(a, "t") : ""}\begin{pmatrix}\cos${B}&${s > 0 ? "-" : ""}\sin${B}\\${s > 0 ? "" : "-"}\sin${B}&\cos${B}\end{pmatrix}$, a rotation${a ? " with scaling" : ""}.`, R`Multiply by the starting vector: $x=${T(an[0])}$, $\;y=${T(an[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = r.nz(-5, 5), z = r.bool(), n = r.nz(-2, 2), A = z ? [[a, b], [0, a]] : [[a + n, n], [-n, a - n]], N = z ? [[0, b], [0, 0]] : [[n, n], [-n, -n]], ent = (i, j) => { const u = S([+(i === j), ""], [N[i][j], "t"]), e = E(a, "t"); return u === "0" ? "0" : e ? `(${u})*${e}` : u; }, M = [0, 1].map((i) => [0, 1].map((j) => ent(i, j)));
          const J = r.int(0, 1), an = [M[0][J], M[1][J]];
          return {
            lv: 3, q: R`Let $A=${f.mat(A)}$. Find the ${J ? "second" : "first"} column of $e^{tA}$.`, a: an, labels: ["x", "y"], v: [0, 1].every((i) => near(V(an[i], { t: 0 }), +(i === J)) && [0.3, 0.7].every((t) => near(num.d((u) => V(an[i], { t: u }), t), A[i][0] * V(an[0], { t }) + A[i][1] * V(an[1], { t }), 1e-4))),
            hint: R`Write $A=\lambda I+N$, where $N^2=0$.`,
            why: [R`The only eigenvalue is $${a}$, and $N=A${a ? st(-a, "I") : ""}=${f.mat(N)}$ has $N^2=0$.`, R`$e^{tA}=${a ? te(a, "t") : ""}(I+tN)$, because $I$ and $N$ commute and the series for $e^{tN}$ stops.`, R`The ${J ? "second" : "first"} column is $x=${T(an[0])}$, $\;y=${T(an[1])}$.`],
          };
        },
        (r) => {
          let a, d, b, c, lo;
          do { a = r.int(-6, 4); b = r.nz(-4, 4); c = r.nz(-4, 4); } while (a >= 0);
          /* [[a,b],[c,k]] : a+k<0, ak-bc>0 -> k < -a, k < bc/a */
          const bc = b * c, l1 = -a, l2 = bc / a, hi = Math.min(l1, l2), an = l1 <= l2 ? `${l1}` : f.fr(bc, a), ok = (k) => a + k < 0 && a * k - bc > 0;
          return {
            lv: 2, q: R`For which $k$ do all solutions of $\mathbf x'=${f.mat([[a, b], [c, "k"]])}\mathbf x$ tend to $\mathbf0$?`, iv: `(-inf,${an})`, v: ok(hi - 0.01) && ok(hi - 50) && !ok(hi + 0.01) && !ok(hi + 30),
            hint: R`Both eigenvalues need negative real part: trace $<0$ and determinant $>0$.`,
            why: [R`Trace: $${a}+k<0$, so $k<${-a}$.`, R`Determinant: $${f.co(a)}k${f.sg(-bc)}>0$, so $k<${f.frac(bc, a)}$ (dividing by $${a}$ flips the inequality).`, R`Both hold for $k<${f.frac(...(l1 <= l2 ? [l1, 1] : [bc, a]))}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 4), d = r.int(1, 4), x = f.fr(b, d), y = f.fr(a, c), n = a * b, X = b / d, Y = a / c, k = f.root(n), rt = Math.sqrt(n), an = Number.isInteger(rt) ? `(${f.fr(2, rt)})*pi` : `2*pi/sqrt(${n})`;
          const F = (x, y) => [x * (a - c * y), y * (d * x - b)];
          return {
            lv: 3, q: R`Prey $x$ and predators $y$ satisfy $x'=x(${a}-${f.co(c)}y)$, $\;y'=y(${f.co(d)}x-${b})$. Find the equilibrium with $x,y>0$, and the period of small oscillations around it.`, a: [x, y, an], labels: ["x", "y", R`\text{period}`], v: (() => { const j = [[num.d((u) => F(u, Y)[0], X), num.d((u) => F(X, u)[0], Y)], [num.d((u) => F(u, Y)[1], X), num.d((u) => F(X, u)[1], Y)]], D = j[0][0] * j[1][1] - j[0][1] * j[1][0]; return F(X, Y).every((q) => Math.abs(q) < 1e-9) && Math.abs(j[0][0] + j[1][1]) < 1e-6 ? [X, Y, (2 * Math.PI) / Math.sqrt(D)] : false; })(),
            whyfig: fig.field({ x: [0, 2.6 * X], y: [0, 2.6 * Y], v: F, n: 11, h: 220, w: 280, par: [1.3, 1.7].map((m, i) => orbit(F, [X * m, Y], 40, 0.02 / Math.sqrt(n), 3000, i + 1, true)), pts: [[X, Y, ""]] }),
            hint: R`Set both brackets to $0$. Then find the eigenvalues of the Jacobian there.`,
            why: [R`$${a}-${f.co(c)}y=0$ and $${f.co(d)}x-${b}=0$: $\left(${f.frac(b, d)},${f.frac(a, c)}\right)$.`, R`The Jacobian there is $\begin{pmatrix}0&-cx\\dy&0\end{pmatrix}=${f.mat([["0", f.frac(-b * c, d)], [f.frac(a * d, c), "0"]])}$, with eigenvalues $\pm i${k === "1" ? "" : k}$.`.replace("&-cx\\\\dy&", `&-${f.co(c)}x\\\\${f.co(d)}y&`), R`The linear system oscillates with angular frequency $${k}$, so the period is $${T(an)}$.`],
          };
        },
        {
          lv: 3, q: R`$A$ and $B$ are real $n\times n$ matrices. Which statements are always true?`,
          multi: [[R`$e^A$ is invertible`, true], [R`$e^{A+B}=e^Ae^B$`, false], [R`$\det e^A=e^{\operatorname{tr}A}$`, true], [R`If every eigenvalue of $A$ has negative real part, all solutions of $\mathbf x'=A\mathbf x$ tend to $\mathbf0$`, true], [R`If every eigenvalue of $A$ has real part $0$, all solutions of $\mathbf x'=A\mathbf x$ are bounded`, false]],
          hint: R`For boundedness, try $A=\begin{pmatrix}0&1\\0&0\end{pmatrix}$.`,
          why: [R`$e^Ae^{-A}=I$, since $A$ and $-A$ commute. In general $e^{A+B}=e^Ae^B$ needs $AB=BA$.`, R`The eigenvalues of $e^A$ are $e^{\lambda_i}$, and their product is $e^{\sum\lambda_i}=e^{\operatorname{tr}A}$.`, R`Entries of $e^{tA}$ are polynomials times $e^{\lambda t}$. With real part $<0$ they decay. With real part $0$ the polynomial can grow: $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ gives $x=x_0+ty_0$.`],
        },
      ],
    },

    fourier: {
      guide: {
        ideas: [
          R`For $f$ with period $2\pi$: $f\sim\frac{a_0}2+\sum_{n\ge1}(a_n\cos nx+b_n\sin nx)$, with $a_n=\frac1\pi\int_{-\pi}^\pi f\cos nx\,dx$ and $b_n=\frac1\pi\int_{-\pi}^\pi f\sin nx\,dx$.`,
          R`Even $f$: only cosines. Odd $f$: only sines. Double the integral over $(0,\pi)$.`,
          R`For piecewise smooth $f$ the series converges to $f(x)$ where $f$ is continuous and to the average of the two one-sided limits at a jump.`,
          R`**Parseval:** $\frac1\pi\int_{-\pi}^\pi f^2dx=\frac{a_0^2}2+\sum(a_n^2+b_n^2)$.`,
          R`**Heat equation** $u_t=ku_{xx}$ on $0<x<L$ with $u=0$ at both ends: $u=\sum b_n\sin\frac{n\pi x}L\,e^{-k(n\pi/L)^2t}$, where $b_n$ are the sine coefficients of $u(x,0)$.`,
        ],
        approach: [
          R`Check symmetry before integrating.`,
          R`Draw the periodic extension, especially at the ends of the interval, to see the jumps.`,
          R`Heat problems: subtract the steady state if the ends aren't at $0$, expand what's left, then attach the decay factors.`,
          R`To sum a numerical series, pick a function and an $x$ where its Fourier series becomes that series.`,
        ],
        ex: {
          q: R`Find the Fourier series of $f(x)=x$ on $(-\pi,\pi)$.`,
          s: [R`$f$ is odd, so $a_n=0$ and $b_n=\frac2\pi\int_0^\pi x\sin nx\,dx$.`, R`By parts: $b_n=\frac2\pi\cdot\left(-\frac{\pi\cos n\pi}n\right)=\frac{2(-1)^{n+1}}n$.`],
          a: R`$2\left(\sin x-\frac{\sin2x}2+\frac{\sin3x}3-\cdots\right)$`,
        },
        traps: [
          R`The constant term is $\frac{a_0}2$, the mean value of $f$, not $a_0$.`,
          R`Insulated ends ($u_x=0$) use cosines, and the limit is the average of $u(x,0)$, not $0$.`,
          R`The decay rate contains $n^2$: mode $3$ dies $9$ times as fast (in the exponent) as mode $1$.`,
        ],
        fig: fig.plot({ x: [-3.5, 3.5], y: [-1.5, 1.5], h: 220, fns: [{ f: (x) => (x < 0 ? -1 : 1), c: 3, w: 1.6 }, { f: (x) => (4 / Math.PI) * Math.sin(x), c: 1, dash: true }, { f: (x) => (4 / Math.PI) * [1, 3, 5, 7, 9].reduce((s, n) => s + Math.sin(n * x) / n, 0), c: 2 }] }),
        figcap: R`A square wave with its first term (dashed) and the sum of its first five nonzero terms. At the jump every partial sum is $0$, and the overshoot beside it doesn't shrink as terms are added.`,
      },
      qs: [
        (r) => {
          const n = r.int(1, 6), o = 2 * r.int(0, 3) + 1, k = r.nz(-5, 5), z = r.int(0, 4), p = Math.PI;
          const C = [
            [R`${f.co(k)}x`, (x) => k * x, 1, n, f.fr(2 * k * (n % 2 ? 1 : -1), n), [R`$f$ is odd: $b_{${n}}=\frac2\pi\int_0^\pi ${f.co(k)}x\sin ${n === 1 ? "" : n}x\,dx$.`, R`By parts $\int_0^\pi x\sin nx\,dx=-\frac{\pi\cos n\pi}n$. For $n=${n}$ this is $${T(`${n % 2 ? 1 : -1}*pi/${n}`)}$.`]],
            [R`\begin{cases}${k}&0<x<\pi\\${-k}&-\pi<x<0\end{cases}`, (x) => (x > 0 ? k : -k), 1, o, `${4 * k}/(${o}*pi)`, [R`$f$ is odd: $b_{${o}}=\frac2\pi\int_0^\pi ${k}\sin ${o === 1 ? "" : o}x\,dx$.`, R`$\int_0^\pi\sin nx\,dx=\frac{1-\cos n\pi}n=\frac2{${o}}$ for $n=${o}$.`]],
            [R`${f.co(k)}|x|`, (x) => k * Math.abs(x), 0, o, `${-4 * k}/(${o * o}*pi)`, [R`$f$ is even: $a_{${o}}=\frac2\pi\int_0^\pi ${f.co(k)}x\cos ${o === 1 ? "" : o}x\,dx$.`, R`By parts $\int_0^\pi x\cos nx\,dx=\frac{\cos n\pi-1}{n^2}=-\frac2{${o * o}}$ for $n=${o}$.`]],
            [R`${f.co(k)}x^2`, (x) => k * x * x, 0, n, f.fr(4 * k * (n % 2 ? -1 : 1), n * n), [R`$f$ is even: $a_{${n}}=\frac2\pi\int_0^\pi ${f.co(k)}x^2\cos ${n === 1 ? "" : n}x\,dx$.`, R`By parts twice $\int_0^\pi x^2\cos nx\,dx=\frac{2\pi\cos n\pi}{n^2}$, with $\cos ${n === 1 ? "" : n}\pi=${n % 2 ? -1 : 1}$.`]],
            [R`\begin{cases}${k}&0<x<\pi\\0&-\pi<x<0\end{cases}`, (x) => (x > 0 ? k : 0), 1, o, `${2 * k}/(${o}*pi)`, [R`$b_{${o}}=\frac1\pi\int_0^\pi ${k}\sin ${o === 1 ? "" : o}x\,dx$. Only half the interval contributes.`, R`$\int_0^\pi\sin nx\,dx=\frac{1-\cos n\pi}n=\frac2{${o}}$ for $n=${o}$.`]],
          ][z], g = (x) => (C[1](x) * (C[2] ? Math.sin(C[3] * x) : Math.cos(C[3] * x))) / p, nm = `${C[2] ? "b" : "a"}_{${C[3]}}`;
          return {
            q: R`Find the Fourier coefficient $${nm}$ (of $${C[2] ? R`\sin` : R`\cos`} ${C[3] === 1 ? "" : C[3]}x$) for $f(x)=${C[0]}$ on $(-\pi,\pi)$.`, a: C[4], v: num.int(g, -p, 0, 500) + num.int(g, 0, p, 500),
            hint: R`Use symmetry, then $\frac1\pi\int_{-\pi}^\pi$ of $f$ times that function.`, why: [...C[5], R`$${nm}=${T(String(C[4]))}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.int(-5, 5), c = r.int(-5, 5), z = r.int(0, 2), F = (x) => (x > 0 ? a * x + b : c), left = `${c}`, rt = f.poly([a, b]);
          const C = [["0", f.fr(b + c, 2), F(-1e-9), F(1e-9), R`$f(0^-)=${c}$ and $f(0^+)=${b}$.`], [R`\pi`, `(${a}*pi+${b + c})/2`, F(Math.PI), c, R`$f(\pi^-)=${T(`${a}*pi+${b}`)}$, and just after $\pi$ the periodic extension continues with $f((-\pi)^+)=${c}$.`], [R`3\pi`, `(${a}*pi+${b + c})/2`, F(Math.PI), c, R`$3\pi$ is the same as $\pi$ after one period. There the left limit is $${T(`${a}*pi+${b}`)}$ and the right limit is $f((-\pi)^+)=${c}$.`]][z];
          return {
            q: R`$f$ has period $2\pi$, with $f(x)=${rt}$ for $0<x<\pi$ and $f(x)=${left}$ for $-\pi<x<0$. To what does its Fourier series converge at $x=${C[0]}$?`, a: C[1], v: (C[2] + C[3]) / 2,
            hint: R`At a jump the series converges to the average of the two one-sided limits. Use the periodic extension.`,
            why: [C[4], R`The average is $${T(String(C[1]))}$.`, R`If the two limits agree, this is just the value of the continuous function.`],
          };
        },
        (r) => {
          const E1 = [[R`x^3`, 0], [R`|x|`, 1], [R`x\sin x`, 1], [R`x\cos x`, 0], [R`x^2+1`, 1], [R`\sin^3x`, 0], [R`e^x`, 2], [R`x+x^2`, 2], [R`\cos^2x`, 1], [R`(x+1)^2`, 2]], t = r.int(0, 1), good = E1.filter((x) => x[1] === t), bad = E1.filter((x) => x[1] !== t), s = [...r.sample(good, 2), ...r.sample(bad, 2)];
          return {
            q: R`Which functions on $(-\pi,\pi)$ have a Fourier series with **only ${t ? "cosine terms (and a constant)" : "sine terms"}**?`, multi: s.map((x) => [`$${x[0]}$`, x[1] === t]), hint: R`Compare $f(-x)$ with $f(x)$.`,
            why: [R`${t ? "Even functions, $f(-x)=f(x)$, have only cosines and a constant." : "Odd functions, $f(-x)=-f(x)$, have only sines."}`, ...s.map((x) => R`$${x[0]}$ is ${["odd", "even", "neither even nor odd"][x[1]]}.`)],
          };
        },
        (r) => {
          const pi = r.bool(), [n, m] = r.sample([1, 2, 3, 4, 5], 2).sort((a, b) => a - b), A = r.nz(-5, 5), B = r.nz(-5, 5), k = r.int(1, 4), w = (j) => (pi ? (j === 1 ? "x" : `${j}*x`) : j === 1 ? "pi*x" : `${j}*pi*x`), ex = (j) => (pi ? `e^(-${k * j * j}*t)` : `e^(-${k * j * j}*pi^2*t)`), an = S([A, `sin(${w(n)})*${ex(n)}`], [B, `sin(${w(m)})*${ex(m)}`]), L = pi ? R`\pi` : "1", ini = S([A, `sin(${w(n)})`], [B, `sin(${w(m)})`]), u = (x, t) => V(an, { x, t });
          return {
            lv: 2, q: R`Solve $u_t=${f.co(k)}u_{xx}$ for $0<x<${L}$, with $u(0,t)=u(${L},t)=0$ and $u(x,0)=${T(ini)}$.`, a: an, v: (() => { const x = 0.37, t = 0.02, ut = num.d((s) => u(x, s), t, 1e-5), ux = d2((s) => u(s, t), x, 3e-3); return Math.abs(ut - k * ux) < 1e-3 * (1 + Math.abs(ut)) && near(u(x, 0), V(ini, { x })) && Math.abs(u(pi ? Math.PI : 1, 0.01)) < 1e-9; })(),
            whyfig: fig.plot({ x: [0, pi ? Math.PI : 1], y: [-(Math.abs(A) + Math.abs(B)), Math.abs(A) + Math.abs(B)], h: 200, fns: [0, 0.3, 1].map((s, i) => ({ f: (x) => u(x, (s / (k * n * n)) * (pi ? 1 : 1 / Math.PI ** 2)), c: i + 1 })) }),
            hint: R`The initial condition is already a sine series. Attach $e^{-k\lambda t}$ to each term.`,
            why: [R`$\sin(${T(w(n))})$ has $-\partial_x^2$ eigenvalue $${pi ? n * n : T(`${n * n}*pi^2`)}$, and $\sin(${T(w(m))})$ has $${pi ? m * m : T(`${m * m}*pi^2`)}$.`, R`Multiply each by $${k}$ to get the decay rates.`, R`$u=${T(an)}$. The higher mode disappears first.`],
          };
        },
        (r) => {
          const L = r.int(1, 6), p = r.int(0, 9) * 5, sl = r.nz(-5, 5), s = r.int(1, 4) * 2, z = r.bool(), q = p + sl * L, e = z ? (s * L) / 2 : 0, an = z ? `-${s / 2}*x^2+(${f.fr(2 * sl + s * L, 2)})*x+${p}` : `${sl}*x+${p}`;
          return {
            lv: z ? 2 : 1, q: R`A rod on $0\le x\le${L}$ satisfies $u_t=u_{xx}${z ? `+${s}` : ""}$, with $u(0,t)=${p}$ and $u(${L},t)=${q}$. What temperature profile $u(x)$ does it approach as $t\to\infty$?`, a: an, v: (() => { const g = (x) => V(an, { x }); return near(g(0), p) && near(g(L), q) && Math.abs(d2(g, L / 3) + (z ? s : 0)) < 1e-4; })(),
            hint: R`In the steady state $u_t=0$.`,
            why: [z ? R`$u''=-${s}$, so $u=-${s / 2 === 1 ? "" : s / 2}x^2+Bx+C$.` : R`$u''=0$, so $u=Bx+C$: a straight line.`, R`$u(0)=${p}$ gives $C=${p}$. $u(${L})=${q}$ gives $B=${z ? f.frac(2 * sl + s * L, 2) : sl}$.`, R`$u=${T(an)}$. The difference from it decays exponentially.`],
          };
        },
        (r) => {
          const L = r.pick([1, 2, 3, 4]), a = r.int(0, 9), b = r.nz(-6, 6), c = r.nz(-6, 6), nnum = 6 * a + 3 * b * L + 2 * c * L * L;
          return {
            lv: 2, q: R`A rod on $0\le x\le${L}$ with **insulated** ends ($u_x=0$ at both) satisfies $u_t=4u_{xx}$ and $u(x,0)=${f.poly([c, b, a])}$. What does $u$ tend to as $t\to\infty$?`, a: f.fr(nnum, 6), v: num.int((x) => (a + b * x + c * x * x) / L, 0, L, 100),
            hint: R`No heat escapes, so the total heat stays the same.`,
            why: [R`In the cosine series every term except the constant decays, so $u$ tends to the average of $u(x,0)$.`, R`$\frac1{${L}}\int_0^{${L}}(${f.poly([c, b, a])})\,dx=${f.frac(nnum, 6)}$.`, R`The constant $4$ only affects how fast it gets there.`],
          };
        },
        (r) => {
          const n = r.int(1, 4), L = r.pick([["\\pi", Math.PI, 1], ["1", 1, 0], ["2", 2, 0], ["3", 3, 0]]), k = r.int(1, 3), o = 2 * n - 1, an = L[2] ? f.fr(o * o, 4) : `${o * o}*pi^2/${4 * L[1] * L[1]}`, w = (o * Math.PI) / (2 * L[1]);
          return {
            lv: 3, q: R`Separating variables in $u_t=u_{xx}$ on $0<x<${L[0]}$ with $u(0,t)=0$ and $u_x(${L[0]},t)=0$ gives $X''+\lambda X=0$. Find the ${["smallest", "second smallest", "third smallest", "fourth smallest"][n - 1]} $\lambda$ with a nonzero solution.`, a: an, v: near(Math.cos(w * L[1]), 0, 1e-9) && Math.round((w * L[1]) / Math.PI - 0.5) === n - 1 ? w * w : NaN,
            hint: R`$X(0)=0$ gives $X=\sin\omega x$. Now use the other end.`,
            why: [R`$X=\sin\omega x$ with $\lambda=\omega^2$. ($\lambda\le0$ gives only $X=0$.)`, R`$X'(${L[0]})=\omega\cos(${L[2] ? "\\omega\\pi" : L[0] === "1" ? "\\omega" : `${L[0]}\\omega`})=0$, so $${L[2] ? "\\omega\\pi" : L[0] === "1" ? "\\omega" : `${L[0]}\\omega`}=\frac\pi2,\frac{3\pi}2,\frac{5\pi}2,\dots$`, R`The requested one is $${o === 1 ? "" : o}\frac{\pi}2$, giving $\lambda=${T(String(an))}$.`],
          };
        },
        (r) => {
          const s = (g, N = 4000) => num.sum(g, 1, N), z = r.int(0, 4), C = [
            [R`$x^2=\frac{\pi^2}3+4\sum_{n\ge1}\frac{(-1)^n}{n^2}\cos nx$ on $[-\pi,\pi]$`, R`\sum_{n\ge1}\frac1{n^2}`, "pi^2/6", s((n) => 1 / n ** 2) + 1 / 4000.5, [R`Put $x=\pi$: $\cos n\pi=(-1)^n$, so all terms become positive.`, R`$\pi^2=\frac{\pi^2}3+4\sum\frac1{n^2}$, so the sum is $\frac{\pi^2}6$.`]],
            [R`$x^2=\frac{\pi^2}3+4\sum_{n\ge1}\frac{(-1)^n}{n^2}\cos nx$ on $[-\pi,\pi]$`, R`\sum_{n\ge1}\frac{(-1)^{n+1}}{n^2}`, "pi^2/12", s((n) => (n % 2 ? 1 : -1) / n ** 2), [R`Put $x=0$: $0=\frac{\pi^2}3+4\sum\frac{(-1)^n}{n^2}$.`, R`So $\sum\frac{(-1)^{n+1}}{n^2}=\frac{\pi^2}{12}$.`]],
            [R`$1=\frac4\pi\left(\sin x+\frac{\sin3x}3+\frac{\sin5x}5+\cdots\right)$ for $0<x<\pi$`, R`1-\frac13+\frac15-\frac17+\cdots`, "pi/4", (s((n) => (n % 2 ? 1 : -1) / (2 * n - 1)) + s((n) => (n % 2 ? 1 : -1) / (2 * n - 1), 4001)) / 2, [R`Put $x=\frac\pi2$: the sines are $1,-1,1,-1,\dots$`, R`$1=\frac4\pi\left(1-\frac13+\frac15-\cdots\right)$, so the sum is $\frac\pi4$.`]],
            [R`$|x|=\frac\pi2-\frac4\pi\left(\cos x+\frac{\cos3x}9+\frac{\cos5x}{25}+\cdots\right)$ on $[-\pi,\pi]$`, R`1+\frac19+\frac1{25}+\cdots`, "pi^2/8", s((n) => 1 / (2 * n - 1) ** 2) + 1 / 16000, [R`Put $x=0$: every cosine is $1$.`, R`$0=\frac\pi2-\frac4\pi S$, so $S=\frac{\pi^2}8$.`]],
            [R`$x^2=\frac{\pi^2}3+4\sum_{n\ge1}\frac{(-1)^n}{n^2}\cos nx$ on $[-\pi,\pi]$`, R`\sum_{n\ge1}\frac1{n^4}`, "pi^4/90", s((n) => 1 / n ** 4), [R`Use Parseval: $\frac1\pi\int_{-\pi}^\pi x^4dx=\frac{2\pi^4}5$.`, R`$\frac{a_0^2}2=\frac12\left(\frac{2\pi^2}3\right)^2=\frac{2\pi^4}9$ and $\sum a_n^2=16\sum\frac1{n^4}$.`, R`$16S=\frac{2\pi^4}5-\frac{2\pi^4}9=\frac{8\pi^4}{45}$, so $S=\frac{\pi^4}{90}$.`]],
          ][z];
          return { lv: 3, q: R`Use ${C[0]} to find the exact value of $${C[1]}$.`, a: C[2], exact: true, v: Math.abs(C[3] - V(C[2])) < 1e-6, hint: z === 4 ? R`Squares of the coefficients appear: use Parseval.` : R`Choose an $x$ that turns the series into this one.`, why: C[4] };
        },
        {
          lv: 2, q: R`Put the steps of solving $u_t=ku_{xx}$, $u(0,t)=u(L,t)=0$, $u(x,0)=f(x)$ in order.`,
          order: [R`Look for solutions $u=X(x)T(t)$, which gives $XT'=kX''T$`, R`Separate: $\frac{T'}{kT}=\frac{X''}X$ must be a constant, $-\lambda$`, R`The boundary conditions for $X$ force $\lambda_n=\left(\frac{n\pi}L\right)^2$ and $X_n=\sin\frac{n\pi x}L$`, R`For each of these $\lambda_n$, solve $T'=-k\lambda_nT$`, R`Add up: $u=\sum b_n\sin\frac{n\pi x}L\,e^{-k\lambda_nt}$`, R`Set $t=0$ in the sum and find $b_n$ as sine coefficients of $f$`],
          hint: R`The time equation needs the values $\lambda_n$, which come from the boundary conditions.`,
          why: [R`Separation gives two ordinary equations sharing the constant $\lambda$.`, R`Only the $X$ problem has boundary conditions, so it decides which $\lambda$ are allowed.`, R`The initial condition is used last, because a single product can't match a general $f$.`],
        },
        {
          lv: 3, q: R`Let $u$ be a smooth solution of $u_t=ku_{xx}$ ($k>0$) on $[0,L]\times[0,\infty)$ with $u(0,t)=u(L,t)=0$. Show that $E(t)=\int_0^Lu(x,t)^2dx$ never increases. Deduce that two solutions with the same boundary values and the same initial values are equal.`,
          hint: R`Differentiate under the integral sign, use the equation, and integrate by parts.`,
          proof: {
            model: [R`$u$ is smooth, so $E'(t)=\int_0^L2uu_t\,dx=2k\int_0^Luu_{xx}\,dx$.`, R`Integrate by parts: $E'(t)=2k\Big[uu_x\Big]_0^L-2k\int_0^Lu_x^2\,dx$. The boundary term is $0$ because $u=0$ at $x=0$ and $x=L$.`, R`So $E'(t)=-2k\int_0^Lu_x^2\,dx\le0$ and $E$ never increases.`, R`Let $v,w$ be two solutions with the same boundary and initial values. Then $u=v-w$ solves the equation with $u=0$ at both ends and $u(x,0)=0$.`, R`So $0\le E(t)\le E(0)=0$ for all $t\ge0$. Since $u^2\ge0$ is continuous with integral $0$, $u=0$, so $v=w$.`],
            rubric: [R`Differentiates $E$ and replaces $u_t$ by $ku_{xx}$`, R`Integrates by parts and explains why the boundary term vanishes`, R`Concludes $E'\le0$`, R`Applies this to the difference of two solutions, using linearity, and gets $E=0$, hence $u=0$`],
          },
        },
      ],
    },
  });
})();
