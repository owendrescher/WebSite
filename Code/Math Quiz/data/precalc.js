/* Precalculus */
(function () {
  const { f, fig, num } = MQ, R = String.raw, PI = Math.PI, P = fig.P, inf = Infinity;
  const rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, cosd = (d) => Math.cos(rad(d)), sind = (d) => Math.sin(rad(d));
  /* rounded decimal answer to d places, checked against an independently computed value */
  const ap = (x, d, w) => ({ a: x.toFixed(d), tol: 1.01 * 10 ** -d, ...(w === undefined ? {} : { v: Math.abs(w - x) <= 1e-6 * Math.max(1, Math.abs(x)) }) });
  const bis = (g, lo, hi) => { const s = Math.sign(g(lo)); for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.sign(g(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
  const X = (h) => (h ? `(x${f.sg(-h)})` : "x"), Y = (h) => (h ? `(y${f.sg(-h)})` : "y"), tail = (k) => (k ? f.sg(k) : "");
  const V = (...v) => R`\langle ${v.join(",\\,")}\rangle`;
  const piA = (n, d = 1) => { const t = f.fr(n, d); return t === "0" ? "0" : t === "1" ? "pi" : t + "*pi"; };
  const piT = (n, d = 1) => { const [a, b] = f.fr(Math.abs(n), d).split("/"), s = n < 0 ? "-" : ""; return a === "0" ? "0" : s + (b ? R`\frac{${a === "1" ? "" : a}\pi}{${b}}` : (a === "1" ? "" : a) + R`\pi`); };
  const S0 = { 0: "0", 30: "1/2", 45: "sqrt(2)/2", 60: "sqrt(3)/2", 90: "1" };
  const refa = (d) => { d = f.mod(d, 360); return d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d; };
  const sinT = (d) => (sind(d) < -1e-9 ? "-" : "") + MQ.tex(S0[refa(d)]), cosT = (d) => sinT(d + 90);
  /* n * sin(d) exactly: typed */
  const mulS = (n, d) => { const t = refa(d), s = sind(d) < -1e-9 ? -1 : 1; n *= s; return t === 0 ? "0" : t === 90 ? String(n) : t === 30 ? f.fr(n, 2) : (f.fr(n, 2) === "1" ? "" : f.fr(n, 2) === "-1" ? "-" : f.fr(n, 2) + "*") + `sqrt(${t === 45 ? 2 : 3})`; };
  const mulC = (n, d) => mulS(n, d + 90);
  const ell = (h, k, a, b, o = {}) => ({ x: (t) => h + a * Math.cos(t), y: (t) => k + b * Math.sin(t), t: [0, 2 * PI], ...o });
  const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13], [6, 8, 10], [8, 6, 10]];

  MQ.add("precalc", {
    transform: {
      guide: {
        ideas: [
          R`**Outside** changes move the graph vertically, as you would expect: $f(x)+k$ moves it up $k$, $a f(x)$ stretches it vertically by $a$, $-f(x)$ reflects it in the $x$-axis.`,
          R`**Inside** changes move it horizontally, in the opposite way: $f(x-h)$ moves it right $h$, $f(bx)$ squeezes it horizontally by a factor $b$, $f(-x)$ reflects it in the $y$-axis.`,
          R`$f$ is **even** if $f(-x)=f(x)$ (symmetric in the $y$-axis) and **odd** if $f(-x)=-f(x)$ (symmetric about the origin). Most functions are neither.`,
          R`The **average rate of change** of $f$ on $[a,b]$ is $\frac{f(b)-f(a)}{b-a}$, the slope of the line joining the two points.`,
        ],
        approach: [
          R`Write the function as $g(x)=a\,f(b(x-h))+k$, factoring the inside first.`,
          R`To track a point $(p,q)$ of $f$: solve $b(x-h)=p$ for the new $x$, and compute $aq+k$ for the new $y$.`,
          R`For outputs, multiply first and then add.`,
          R`To test symmetry, substitute $-x$, simplify, and compare with $f(x)$ and $-f(x)$.`,
        ],
        ex: [
          {
            q: R`$(6,4)$ is on $y=f(x)$. Which point must be on $y=-2f(3x)+5$?`,
            s: [R`We need $3x=6$, so $x=2$.`, R`$y=-2(4)+5=-3$.`],
            a: R`$(2,-3)$`,
          },
          {
            q: R`Is $f(x)=x^3-\frac1x$ even, odd or neither?`,
            s: [R`$f(-x)=-x^3+\frac1x$.`, R`This equals $-f(x)$.`],
            a: R`Odd`,
          },
        ],
        traps: [
          R`$f(x+3)$ moves the graph **left** $3$.`,
          R`$f(2x-6)$ is a shift of $3$, not $6$, because $2x-6=2(x-3)$.`,
          R`Stretching and then shifting up is not the same as shifting up and then stretching.`,
        ],
        fig: fig.plot({ x: [-5, 7], y: [-4, 6], fns: [{ f: (x) => Math.abs(x), dash: true, label: "y = |x|", at: -3.8 }, { f: (x) => -2 * Math.abs(x - 3) + 5, label: "y = −2|x−3| + 5", at: 4.6 }], pts: [[3, 5, "(3, 5)", { dx: -24, dy: 0 }]] }),
        figcap: R`Right $3$, stretched by $2$, flipped, then up $5$.`,
      },
      qs: [
        (r) => {
          const b = r.pick([1, 1, 2, 3]), p = b * r.nz(-4, 4), q = r.nz(-5, 5), h = r.nz(-4, 4), k = r.nz(-6, 6), a = r.pick([-3, -2, -1, 1, 2, 3]), ins = b === 1 ? `x${f.sg(-h)}` : `${b}(x${f.sg(-h)})`;
          return { q: R`The point $(${p},${q})$ is on the graph of $y=f(x)$. Which point must be on the graph of $y=${f.co(a)}f\big(${ins}\big)${f.sg(k)}$?`, a: [p / b + h, a * q + k], labels: ["x", "y"], v: [(p + b * h) / b, k - -a * q], hint: R`Make the inside of $f$ equal to $${p}$, then apply the outside changes to $${q}$.`, why: [R`Inside: $${ins}=${p}$, so $x=${f.num(p / b)}${f.sg(h)}=${p / b + h}$.`, R`Outside: $y=${a}(${q})${f.sg(k)}=${a * q + k}$.`] };
        },
        (r) => {
          const h = r.nz(-6, 6), k = r.nz(-6, 6), G = (s, H, K) => R`$g(x)=${s < 0 ? "-" : ""}f(x${f.sg(-H)})${f.sg(K)}$`, s = r.pick([1, -1]);
          return { q: R`The graph of $g$ is the graph of $f$ ${s < 0 ? "reflected in the $x$-axis, then " : ""}moved $${Math.abs(h)}$ ${h > 0 ? "right" : "left"} and $${Math.abs(k)}$ ${k > 0 ? "up" : "down"}. Which is $g$?`, mc: [G(s, h, k), G(s, -h, k), G(s, h, -k), G(s, k, h) === G(s, h, k) || G(s, k, h) === G(s, -h, k) ? G(-s, h, k) : G(s, k, h)], hint: R`Inside changes work in the opposite direction.`, why: [R`Moving ${h > 0 ? "right" : "left"} $${Math.abs(h)}$ replaces $x$ by $x${f.sg(-h)}$.`, R`Moving ${k > 0 ? "up" : "down"} $${Math.abs(k)}$ ${k > 0 ? "adds" : "subtracts"} $${Math.abs(k)}$ outside${s < 0 ? ", after the minus sign from the reflection" : ""}: ${G(s, h, k)}.`] };
        },
        (r) => {
          const h = r.nz(-4, 4), k = r.nz(-3, 3), a = r.pick([-3, -2, -1, 2, 3]), sh = r.pick([["|x|", (x) => Math.abs(x), (H) => `|x${f.sg(-H)}|`], ["x^2", (x) => x * x, (H) => `(x${f.sg(-H)})^2`]]), E = (A, H, K) => R`$y=${f.co(A)}${sh[2](H)}${f.sg(K)}$`;
          return { q: R`The graph is a transformation of $y=${sh[0]}$, with its turning point at $(${h},${k})$. Which equation is it?`, fig: fig.plot({ x: [h - 5, h + 5], y: a > 0 ? [k - 2, k + 8] : [k - 8, k + 2], step: [1, 1], fns: [{ f: (x) => a * sh[1](x - h) + k }], pts: [[h, k]] }), mc: [E(a, h, k), E(a, -h, k), E(-a, h, k), E(a === -1 ? -2 : Math.sign(a), h, k)], hint: R`Go $1$ unit right from the turning point. How far up or down does the graph go?`, why: [R`The turning point $(${h},${k})$ gives $${sh[2](h)}$ inside and $${f.sg(k).trim()}$ outside.`, R`One unit to the right, the height changes by $${a}$, and $${sh[0]}$ itself changes by $1$, so the factor is $${a}$.`] };
        },
        (r) => {
          const [a, b, c] = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-9, 9)], L = [
            [R`${f.lc([a, b], ["x^4", "x^2"])}${f.sg(c)}`, 0, R`Every power is even, so $f(-x)=f(x)$.`], [f.lc([a, b], ["x^3", "x"]), 1, R`Every power is odd, so each term changes sign and $f(-x)=-f(x)$.`], [f.lc([a, b, c], ["x^3", "x", ""]), 2, R`$f(-x)=${f.lc([-a, -b, c], ["x^3", "x", ""])}$. The odd powers changed sign but the constant didn't, so it is neither $f(x)$ nor $-f(x)$.`], [f.lc([a, b], ["x^2", "x"]), 2, R`$f(-x)=${f.lc([a, -b], ["x^2", "x"])}$, which is neither $f(x)$ nor $-f(x)$.`],
            [R`\dfrac{${f.co(a)}x}{x^2+${Math.abs(c)}}`, 1, R`The top changes sign and the bottom doesn't, so $f(-x)=-f(x)$.`], [R`${a}|x|${f.sg(b)}x^2`.replace(/ 1x/, " x"), 0, R`$|-x|=|x|$ and $(-x)^2=x^2$, so $f(-x)=f(x)$.`], [R`${f.co(a)}x\cos x`, 1, R`$x$ is odd and $\cos x$ is even, so their product is odd: $f(-x)=-f(x)$.`], [R`${f.co(a)}x\sin x`, 0, R`$x$ and $\sin x$ are both odd, so two sign changes cancel: $f(-x)=f(x)$.`],
          ], q = r.pick(L), o = ["Even", "Odd", "Neither"];
          return { q: R`Is $f(x)=${q[0].replace(/^(-?)1\|/, "$1|")}$ even, odd, or neither?`, mc: o, keep: true, ans: q[1], hint: R`Replace $x$ by $-x$ and simplify.`, why: [q[2], R`So $f$ is ${o[q[1]].toLowerCase()}.`] };
        },
        (r) => {
          const a = r.int(-6, 1), b = a + r.int(2, 7), c = r.int(-5, 2), d = c + r.int(1, 6), k = r.nz(-5, 5), s = r.pick([-3, -2, -1, 2, 3]), dom = r.bool(), h = r.nz(-4, 4), m = r.pick([1, 2]), A = m * a, B = m * b;
          return dom ? { lv: 2, q: R`$f$ has domain $[${A},${B}]$. What is the domain of $g(x)=${s}f(${m === 1 ? "" : m}x${f.sg(-h * m)})${f.sg(k)}$?`.replace("=-1f", "=-f"), iv: `[${a + h},${b + h}]`, v: m * (a + h) - h * m === A && m * (b + h) - h * m === B, hint: R`The inside must stay between $${A}$ and $${B}$.`, why: [R`We need $${A}\le ${m === 1 ? "" : m}x${f.sg(-h * m)}\le${B}$.`, R`Solve for $x$: $${a + h}\le x\le${b + h}$. The changes outside $f$ don't affect the domain.`] }
            : { lv: 2, q: R`$f$ has range $[${c},${d}]$. What is the range of $g(x)=${s}f(x${f.sg(-h)})${f.sg(k)}$?`.replace("=-1f", "=-f"), iv: `[${Math.min(s * c, s * d) + k},${Math.max(s * c, s * d) + k}]`, v: (() => { let lo = 1e9, hi = -1e9; for (let i = 0; i <= 100; i++) { const y = s * (c + ((d - c) * i) / 100) + k; lo = Math.min(lo, y); hi = Math.max(hi, y); } return Math.abs(lo - Math.min(s * c, s * d) - k) < 1e-9 && Math.abs(hi - Math.max(s * c, s * d) - k) < 1e-9; })(), hint: R`Apply the outside changes to both ends of the range.`, why: [R`Multiply by $${s}$: the ends become $${s * c}$ and $${s * d}$${s < 0 ? ", and the order reverses" : ""}.`, R`Add $${k}$: the range is $[${Math.min(s * c, s * d) + k},${Math.max(s * c, s * d) + k}]$. The shift inside doesn't matter.`] };
        },
        (r) => {
          const a = r.int(-3, 2), b = a + r.int(1, 5), p = r.pick([-2, -1, 1, 2]), q = r.nz(-5, 5), c = r.nz(-9, 9), F = (x) => p * x * x + q * x + c;
          return { q: R`Find the average rate of change of $f(x)=${f.poly([p, q, c])}$ on $[${a},${b}]$.`, a: p * (a + b) + q, v: num.int((x) => 2 * p * x + q, a, b, 200) / (b - a), hint: R`$\frac{f(b)-f(a)}{b-a}$.`, why: [R`$f(${a})=${F(a)}$ and $f(${b})=${F(b)}$.`, R`$\frac{${F(b)}-${f.par(F(a))}}{${b}-${f.par(a)}}=\frac{${F(b) - F(a)}}{${b - a}}=${p * (a + b) + q}$.`], fig: fig.plot({ x: [a - 2, b + 2], y: [Math.min(F(a), F(b), c) - 6, Math.max(F(a), F(b), c) + 6], fns: [{ f: F }], segs: [[a, F(a), b, F(b)]], pts: [[a, F(a)], [b, F(b)]] }) };
        },
        (r) => {
          const p = r.int(-4, 0), q = p + r.pick([2, 4]), s = r.pick([1, -1]), m = (p + q) / 2, w = (q - p) / 2, k = r.int(-2, 2), F = (x) => (s * 3 * ((x - m) ** 3 - 3 * w * w * (x - m))) / (2 * w ** 3) + k, inc = r.bool(), between = inc === s < 0;
          return { q: R`The graph turns at $x=${p}$ and $x=${q}$. On which open interval(s) is $f$ ${inc ? "increasing" : "decreasing"}?`, iv: between ? `(${p},${q})` : `(-inf,${p})U(${q},inf)`, v: (F(m + 0.1) > F(m) === inc) === between, fig: fig.plot({ x: [p - 3, q + 3], y: [-7, 7], step: [1, 2], fns: [{ f: F }], pts: [[p, F(p)], [q, F(q)]] }), hint: R`Read the graph from left to right. Answer with $x$-values.`, why: [R`From left to right the graph ${s > 0 ? "rises to" : "falls to"} $x=${p}$, then ${s > 0 ? "falls to" : "rises to"} $x=${q}$, then ${s > 0 ? "rises" : "falls"} again.`, R`So it is ${inc ? "increasing" : "decreasing"} on $${MQ.ivTex(between ? `(${p},${q})` : `(-inf,${p})U(${q},inf)`)}$.`] };
        },
        (r) => {
          const a = r.int(2, 4), k = r.nz(-5, 5), refl = r.bool(), upFirst = r.bool(), g = r.pick([["x^2", "x^2"], [R`\sqrt x`, "sqrt(x)"], [R`|x|`, "abs(x)"]]), s = refl ? -a : a, K = upFirst ? s * k : k, mv = R`moved ${k > 0 ? "up" : "down"} $${Math.abs(k)}$`, st = R`stretched vertically by a factor of $${a}$${refl ? " and reflected in the $x$-axis" : ""}`, gv = { "x^2": (x) => x * x, "sqrt(x)": Math.sqrt, "abs(x)": Math.abs }[g[1]];
          return { lv: 3, q: R`The graph of $y=${g[0]}$ is first ${upFirst ? mv : st}, and **then** ${upFirst ? st : mv}. Find the new equation. Enter the right-hand side of $y=\ldots$`, a: `${s}*${g[1]}${f.sg(K)}`, dom: g[1] === "sqrt(x)" ? "pos" : undefined, v: (x) => (upFirst ? s * (gv(x) + k) : s * gv(x) + k), hint: R`Apply each change to the whole expression you have so far.`, why: upFirst ? [R`First move: $y=${g[0]}${f.sg(k)}$.`, R`Then multiply the **whole** expression by $${s}$: $y=${s}(${g[0]}${f.sg(k)})$.`, R`$=${s}${g[0]}${f.sg(K)}$.`] : [R`First multiply by $${s}$: $y=${s}${g[0]}$.`, R`Then ${k > 0 ? "add" : "subtract"} $${Math.abs(k)}$: $y=${s}${g[0]}${f.sg(K)}$.`] };
        },
      ],
    },

    ratgraphs: {
      guide: {
        ideas: [
          R`For $f(x)=\frac{p(x)}{q(x)}$ in lowest terms, **vertical asymptotes** are at the zeros of $q$. A factor that cancels completely leaves a **hole** instead.`,
          R`**End behavior** comes from comparing degrees. Bottom higher: $y=0$. Equal: $y=$ ratio of leading coefficients. Top higher by one: a **slant** asymptote, the quotient from division.`,
          R`Zeros of the numerator (not cancelled) are $x$-intercepts. $f(0)$ is the $y$-intercept.`,
          R`At a vertical asymptote of odd multiplicity the two sides go to opposite infinities. At even multiplicity they agree.`,
        ],
        approach: [
          R`Factor the top and bottom. Cancel, and record any holes.`,
          R`Find the vertical asymptotes, the intercepts and the end behavior.`,
          R`Near each asymptote, test the sign of $f$ just to the left and right.`,
          R`Use the intercepts and signs to connect the pieces.`,
        ],
        ex: {
          q: R`Describe the graph of $f(x)=\dfrac{2x^2-2x-4}{x^2-4}$.`,
          s: [R`Factor: $\frac{2(x-2)(x+1)}{(x-2)(x+2)}=\frac{2(x+1)}{x+2}$ for $x\ne2$.`, R`Hole at $x=2$, at height $\frac{2\cdot3}4=\frac32$. Vertical asymptote $x=-2$.`, R`Degrees are equal, so the horizontal asymptote is $y=2$. The $x$-intercept is $-1$ and $f(0)=1$.`],
          a: R`Hole $\left(2,\frac32\right)$, asymptotes $x=-2$ and $y=2$`,
          fig: fig.plot({ x: [-8, 6], y: [-6, 10], fns: [{ f: (x) => (2 * (x + 1)) / (x + 2) }, { f: () => 2, c: 0, dash: true }], segs: [[-2, -6, -2, 10, { c: 0, dash: true }]], pts: [[2, 1.5, "hole", { open: true, dy: 13 }], [-1, 0]] }),
        },
        traps: [
          R`A zero of the denominator is not automatically an asymptote. Check for cancelling first.`,
          R`A graph may cross its horizontal asymptote. It can never cross a vertical one.`,
          R`For a slant asymptote, use only the quotient and drop the remainder.`,
        ],
      },
      qs: [
        (r) => {
          const [a, b, c] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 3), N = f.polyMul([1, -a], [1, -b]), D = f.polyMul([1, -a], [1, -c]), g = (x) => f.polyV(N, x) / f.polyV(D, x);
          return { q: R`$f(x)=\dfrac{${f.poly(N)}}{${f.poly(D)}}$ has a hole at $(p,q)$ and a vertical asymptote $x=c$. Find $p$, $q$, $c$.`, a: [a, f.fr(a - b, a - c), c], labels: ["p", "q", "c"], v: [a, (g(a + 1e-4) + g(a - 1e-4)) / 2, Math.abs(g(c + 1e-7)) > 1e4 ? c : NaN], hint: R`Factor. One factor cancels.`, why: [R`$f(x)=\frac{(x${f.sg(-a)})(x${f.sg(-b)})}{(x${f.sg(-a)})(x${f.sg(-c)})}$. The factor $x${f.sg(-a)}$ cancels, so the hole is at $x=${a}$.`, R`Its height comes from what is left: $\frac{${a}${f.sg(-b)}}{${a}${f.sg(-c)}}=${f.frac(a - b, a - c)}$.`, R`The remaining denominator is zero at $x=${c}$, the asymptote.`] };
        },
        (r) => {
          const k = r.int(0, 2), a = r.nz(-9, 9), b = r.int(2, 7), c = r.nz(-9, 9), d = r.nz(-9, 9), e = r.nz(-5, 5), T = k === 0 ? [a, c, d] : k === 1 ? [a, c] : [a, e, c, d], B = [b, e, r.int(1, 9)];
          const A = k === 0 ? f.fr(a, b) : k === 1 ? "0" : "DNE", big = f.polyV(T, 1e8) / f.polyV(B, 1e8);
          return { q: R`The horizontal asymptote of $f(x)=\dfrac{${f.poly(T)}}{${f.poly(B)}}$ is $y=c$. Find $c$. (Enter DNE if there is none.)`, a: A, v: k === 2 ? Math.abs(big) > 1e5 : Math.abs(big - (k ? 0 : a / b)) < 1e-5, hint: R`Compare the degrees of the top and bottom.`, why: [R`The top has degree $${T.length - 1}$ and the bottom has degree $2$.`, [R`Equal degrees: take the ratio of leading coefficients, $y=${f.frac(a, b)}$.`, R`The bottom grows faster, so $f(x)\to0$ and the asymptote is $y=0$.`, R`The top grows faster, so $f$ is unbounded and there is no horizontal asymptote.`][k]] };
        },
        (r) => {
          const m = r.nz(-3, 3), b = r.nz(-6, 6), c = r.nz(-5, 5), rem = r.nz(-8, 8), N = f.polyMul([1, -c], [m, b]); N[2] += rem;
          return { lv: 2, q: R`Find the slant asymptote of $f(x)=\dfrac{${f.poly(N)}}{${f.poly([1, -c])}}$. Enter the right-hand side of $y=\ldots$`, a: f.polyA([m, b]), v: (() => { const g = (x) => f.polyV(N, x) / (x - c), B = 1e5; return Math.abs(g(B) - m * B - b) < 1e-2 && Math.abs(g(-B) + m * B - b) < 1e-2; })(), hint: R`Divide, and keep only the quotient.`, why: [R`Divide by $${f.poly([1, -c])}$: the quotient is $${f.poly([m, b])}$ with remainder $${rem}$.`, R`$f(x)=${f.poly([m, b])}${rem < 0 ? "-" : "+"}\frac{${Math.abs(rem)}}{${f.poly([1, -c])}}$, and the fraction goes to $0$ as $x\to\pm\infty$.`, R`So the asymptote is $y=${f.poly([m, b])}$.`], whyfig: fig.plot({ x: [c - 8, c + 8], y: [m * c + b - 20, m * c + b + 20], fns: [{ f: (x) => f.polyV(N, x) / (x - c) }, { f: (x) => m * x + b, dash: true }] }) };
        },
        (r) => {
          const a = r.nz(-3, 3); let b; do { b = r.nz(-3, 3); } while (b === a); const s = r.pick([1, 2]), k = r.int(0, 2);
          const F = [(x) => (s * (x - b)) / (x - a), (x) => s * 2 / (x - a) ** 2, (x) => (s * 4) / ((x - a) * (x - b))][k], E = [R`$y=\dfrac{${s === 1 ? `x${f.sg(-b)}` : `${s}(x${f.sg(-b)})`}}{x${f.sg(-a)}}$`, R`$y=\dfrac{${2 * s}}{(x${f.sg(-a)})^2}$`, R`$y=\dfrac{${4 * s}}{(x${f.sg(-a)})(x${f.sg(-b)})}$`], flip = R`$y=\dfrac{${s === 1 ? `x${f.sg(-a)}` : `${s}(x${f.sg(-a)})`}}{x${f.sg(-b)}}$`;
          return { lv: 2, q: R`Which equation matches the graph? (Dashed lines are asymptotes.)`, mc: [E[k], ...E.filter((_, i) => i !== k), flip].slice(0, 4), fig: fig.plot({ x: [-8, 8], y: [-8, 8], step: [1, 1], nonum: false, fns: [{ f: F }, { f: () => (k ? 0 : s), c: 0, dash: true }], segs: (k === 2 ? [a, b] : [a]).map((z) => [z, -8, z, 8, { c: 0, dash: true }]) }), hint: R`Count the vertical asymptotes, then check the horizontal one.`, why: [k === 2 ? R`There are two vertical asymptotes, $x=${a}$ and $x=${b}$, so the denominator has both factors.` : R`The only vertical asymptote is $x=${a}$.`, [R`The horizontal asymptote is $y=${s}$, so the degrees are equal, and the $x$-intercept is $${b}$.`, R`Both sides of the asymptote go up and $y\to0$, so the factor is squared and the top is constant.`, R`$y\to0$ at the ends and there are no $x$-intercepts, so the top is constant.`][k]] };
        },
        (r) => {
          const a = r.nz(-5, 5), n = r.pick([1, 1, 2]), c = r.pick([-1, 1]), m = r.nz(-6, 6), b = a - m, s = r.pick([1, -1]), F = (x) => (c * (x - b)) / (x - a) ** n, up = F(a + s * 1e-6) > 0, o = [R`$\infty$`, R`$-\infty$`, R`$0$`];
          return { lv: 2, q: R`What does $f(x)=\dfrac{${c < 0 ? "-" : ""}(x${tail(-b)})}{${n === 2 ? `(x${f.sg(-a)})^2` : `x${f.sg(-a)}`}}$ approach as $x\to${a}^${s > 0 ? "+" : "-"}$?`.replace(/dfrac\{\(x( [+-] \d+)?\)\}/, "dfrac{x$1}"), mc: o, keep: true, ans: up ? 0 : 1, hint: R`Find the sign of the top and the sign of the bottom just ${s > 0 ? "right" : "left"} of $${a}$.`, why: [R`Near $x=${a}$ the top is close to $${c * m}$, which is ${c * m > 0 ? "positive" : "negative"}.`, n === 2 ? R`The bottom is a square, so it is small and positive on both sides.` : R`Just to the ${s > 0 ? "right" : "left"}, $x${f.sg(-a)}$ is small and ${s > 0 ? "positive" : "negative"}.`, R`${c * m > 0 ? "Positive" : "Negative"} over tiny ${n === 2 || s > 0 ? "positive" : "negative"} goes to $${up ? "" : "-"}\infty$.`] };
        },
        (r) => {
          const L = r.nz(-3, 3), x0 = r.nz(-5, 5), b = r.nz(-4, 4), c = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((q) => x0 * x0 + b * x0 + q !== 0)), m = r.pick([-2, -1, 1, 2, 3]), A = [L, L * b + m, L * c - m * x0], B = [1, b, c];
          return { lv: 3, q: R`$f(x)=\dfrac{${f.poly(A)}}{${f.poly(B)}}$ crosses its horizontal asymptote once. At which $x$?`, a: x0, v: f.polyV(B, x0) !== 0 ? Math.abs(f.polyV(A, x0) / f.polyV(B, x0) - L) < 1e-9 : false, hint: R`Find the asymptote $y=L$, then solve $f(x)=L$.`, why: [R`The degrees are equal, so the asymptote is $y=${L}$.`, R`Solve $${f.poly(A)}=${f.co(L)}(${f.poly(B)})=${f.poly([L, L * b, L * c])}$.`, R`The $x^2$ terms cancel: $${f.poly([m, -m * x0])}=0$, so $x=${x0}$.`] };
        },
        (r) => {
          const h = r.nz(-4, 4), v = r.nz(-5, 5); let z; do { z = r.nz(-6, 6); } while (z === h);
          return { lv: 2, q: R`$f(x)=\dfrac{ax+b}{x+c}$ has asymptotes $x=${h}$ and $y=${v}$ and crosses the $x$-axis at $${z}$. Find $a$, $b$, $c$.`, a: [v, -v * z, -h], labels: ["a", "b", "c"], v: [(v * 1e9 - v * z) / (1e9 - h) > 1e-9 || v < 0 ? v : NaN, 0 - v * z, 0 - h], fig: fig.plot({ x: [-10, 10], y: [-10, 10], fns: [{ f: (x) => (v * (x - z)) / (x - h) }, { f: () => v, c: 0, dash: true }], segs: [[h, -10, h, 10, { c: 0, dash: true }]], pts: [[z, 0]] }), hint: R`Each fact fixes one number. Start with the vertical asymptote.`, why: [R`Vertical asymptote $x=${h}$: $${h}+c=0$, so $c=${-h}$.`, R`Horizontal asymptote $y=\frac a1=${v}$, so $a=${v}$.`, R`Zero at $${z}$: $${v}(${z})+b=0$, so $b=${-v * z}$.`] };
        },
        (r) => {
          const c = r.int(3, 12), m = r.int(2, 8), n = r.int(5, 40) * 10, F = m * n, t = c + m;
          return { lv: 2, q: R`A shop pays $${F}$ dollars to set up a press and then $${c}$ dollars per shirt. How many shirts must it print for the average cost per shirt to be $${t}$ dollars?`, a: n, v: bis((x) => (F + c * x) / x - t, 1, 1e5), fig: fig.plot({ x: [0, n * 2.5], y: [0, t * 2.4], fns: [{ f: (x) => (x > 0 ? (F + c * x) / x : NaN), label: "average cost", at: n * 1.5 }, { f: () => c, c: 0, dash: true }] }), hint: R`Average cost is total cost divided by the number of shirts.`, why: [R`Average cost: $A(x)=\frac{${F}+${c}x}{x}$. Its horizontal asymptote is $y=${c}$, so it never drops to $${c}$.`, R`Set $\frac{${F}+${c}x}{x}=${t}$: $${F}+${c}x=${t}x$.`, R`$${m}x=${F}$, so $x=${n}$.`] };
        },
      ],
    },

    explogeq: {
      guide: {
        ideas: [
          R`$e^x$ and $\ln x$ undo each other: $\ln(e^x)=x$ for all $x$, and $e^{\ln x}=x$ for $x>0$.`,
          R`Both are increasing, so they keep inequalities: $\ln x<k$ means $0<x<e^k$. A base between $0$ and $1$ reverses them.`,
          R`**Change of base:** $\log_bx=\frac{\ln x}{\ln b}$, so $\log_{b^2}x=\frac12\log_bx$.`,
          R`**Models:** growth or decay $y=Ce^{kt}$. Cooling $T=T_s+(T_0-T_s)e^{-kt}$. Logistic growth $P=\frac{L}{1+Ae^{-kt}}$, which levels off at $L$.`,
        ],
        approach: [
          R`Different bases: take $\ln$ of both sides, expand, and collect the $x$ terms.`,
          R`An equation with $e^{2x}$ and $e^x$ is a quadratic in $u=e^x$. Keep only $u>0$.`,
          R`Logs with different bases: convert them to one base first.`,
          R`For a model, use the data to find the constants, often $e^{k}$ as a ratio, and then answer the question.`,
        ],
        ex: [
          {
            q: R`Solve $e^{2x}-e^x-6=0$.`,
            s: [R`Let $u=e^x$: $u^2-u-6=(u-3)(u+2)=0$.`, R`$e^x=-2$ is impossible. $e^x=3$ gives $x=\ln3$.`],
            a: R`$\ln3$`,
          },
          {
            q: R`Solve $2^{x+1}=5^x$.`,
            s: [R`$(x+1)\ln2=x\ln5$.`, R`$x(\ln5-\ln2)=\ln2$.`],
            a: R`$\frac{\ln2}{\ln5-\ln2}$`,
          },
        ],
        traps: [
          R`$\ln(a+b)\ne\ln a+\ln b$, and $\ln(e^{2x}+e^x)$ does not simplify to $2x+x$.`,
          R`In a log inequality, remember that the input must also be positive.`,
          R`In a cooling problem, the quantity that decays is the **difference** from room temperature.`,
        ],
        fig: fig.plot({ x: [0, 10], y: [0, 110], fns: [{ f: (t) => 100 / (1 + 19 * Math.exp(-t)), label: "logistic", at: 5.6 }, { f: (t) => 20 + 75 * Math.exp(-0.45 * t), label: "cooling", at: 8 }, { f: () => 100, c: 0, dash: true }, { f: () => 20, c: 0, dash: true }] }),
        figcap: R`Logistic growth levels off at $L$. Cooling levels off at the surrounding temperature.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 9); let b; do { b = r.nz(-6, 9); } while (b === a || b === -a);
          const L = (n) => (n === 1 ? "0" : `ln(${n})`), LT = (n) => (n === 1 ? R`\ln1=0` : R`\ln${n}`);
          return { q: R`Solve $e^{2x}${f.lc([1, -(a + b)], ["Q", "e^x"]).slice(1)}${f.sg(a * b)}=0$ exactly.`, set: b > 0 ? [L(a), L(b)] : [L(a)], v: b > 0 ? [bis((x) => Math.exp(2 * x) - (a + b) * Math.exp(x) + a * b, -9, Math.log((a + b) / 2)), bis((x) => Math.exp(2 * x) - (a + b) * Math.exp(x) + a * b, Math.log((a + b) / 2), 9)].map((x) => Math.abs(x) < 1e-9 ? 0 : x) : [bis((x) => Math.exp(2 * x) - (a + b) * Math.exp(x) + a * b, -9, 9)], hint: R`Let $u=e^x$, so $e^{2x}=u^2$.`, why: [R`With $u=e^x$: $${f.poly([1, -(a + b), a * b], "u")}=(u-${a})(u${f.sg(-b)})=0$.`, R`$e^x=${a}$ gives $x=\ln${a}$.`, b > 0 ? R`$e^x=${b}$ gives $x=${LT(b)}$.` : R`$e^x=${b}$ has no solution, since $e^x>0$.`] };
        },
        (r) => {
          const [a, b] = r.sample([2, 3, 5, 6, 7, 10, 11], 2), c = r.int(1, 4), s = r.pick([1, -1]);
          return { lv: 2, q: R`Solve $${a}^x=${b}^{x${f.sg(s * c)}}$ exactly, using $\ln$.`, a: `${s * c}*ln(${b})/(ln(${a})-ln(${b}))`, v: bis((x) => x * Math.log(a) - (x + s * c) * Math.log(b), -200, 200), hint: R`Take $\ln$ of both sides and collect the terms with $x$.`, why: [R`$x\ln${a}=(x${f.sg(s * c)})\ln${b}$.`, R`$x\ln${a}-x\ln${b}=${f.co(s * c)}\ln${b}$.`, R`$x=\frac{${f.co(s * c)}\ln${b}}{\ln${a}-\ln${b}}\approx${((s * c * Math.log(b)) / (Math.log(a) - Math.log(b))).toFixed(2)}$.`] };
        },
        (r) => {
          const k = r.int(2, 6), p = r.int(1, 12), q = r.int(0, 1), n = p + k * q;
          if (!q) return { q: R`Solve $\ln(x+${p})-\ln x=\ln${k}$.`, a: f.fr(p, k - 1), v: bis((x) => Math.log(x + p) - Math.log(x) - Math.log(k), 1e-6, 1e4), hint: R`Combine the left side into one logarithm.`, why: [R`$\ln\frac{x+${p}}{x}=\ln${k}$, so $\frac{x+${p}}{x}=${k}$.`, R`$x+${p}=${k}x$, so $x=${f.frac(p, k - 1)}$. It is positive, so it is valid.`] };
          return { q: R`Solve $2\ln x=\ln(${k + p}x${f.sg(-k * p)})$.`, set: k === p ? [k, k] .slice(0, 1) : [k, p], v: (k === p ? [k] : [k, p]).every((x) => x > 0 && (k + p) * x - k * p > 0 && Math.abs(2 * Math.log(x) - Math.log((k + p) * x - k * p)) < 1e-9), hint: R`$2\ln x=\ln x^2$.`, why: [R`$\ln x^2=\ln(${k + p}x-${k * p})$, so $x^2-${k + p}x+${k * p}=0$.`, R`$(x-${k})(x-${p})=0$.`, R`At each root the inputs $x$ and $${k + p}x-${k * p}=x^2$ are positive, so ${k === p ? R`$x=${k}$ is valid` : R`both $x=${k}$ and $x=${p}$ are valid`}.`] };
        },
        (r) => {
          const b = r.pick([2, 3]), m = r.int(1, b === 2 ? 4 : 2), k = r.bool(), N = b ** (2 * m), c = r.int(1, 3);
          return k ? { lv: 2, q: R`Solve $\log_{${b}}x+\log_{${b * b}}x=${3 * m}$.`, a: N, v: bis((x) => Math.log(x) / Math.log(b) + Math.log(x) / Math.log(b * b) - 3 * m, 0.01, 1e5), hint: R`Write $\log_{${b * b}}x$ in base $${b}$.`, why: [R`$\log_{${b * b}}x=\frac{\log_{${b}}x}{\log_{${b}}${b * b}}=\frac12\log_{${b}}x$.`, R`$\frac32\log_{${b}}x=${3 * m}$, so $\log_{${b}}x=${2 * m}$.`, R`$x=${b}^{${2 * m}}=${N}$.`] }
            : { lv: 2, q: R`Solve $(\log_{${b}}x)^2=\log_{${b}}x^{${2 * c}}$.`, set: [1, b ** (2 * c)], v: [1, b ** (2 * c)].every((x) => Math.abs((Math.log(x) / Math.log(b)) ** 2 - Math.log(x ** (2 * c)) / Math.log(b)) < 1e-9), hint: R`Let $u=\log_{${b}}x$. The right side is $${2 * c}u$.`, why: [R`$\log_{${b}}x^{${2 * c}}=${2 * c}\log_{${b}}x$ (here $x>0$).`, R`With $u=\log_{${b}}x$: $u^2-${2 * c}u=0$, so $u=0$ or $u=${2 * c}$.`, R`$x=${b}^0=1$ or $x=${b}^{${2 * c}}=${b ** (2 * c)}$.`] };
        },
        (r) => {
          const C = r.int(2, 9) * 100, [n, d] = r.pick([[2, 1], [3, 1], [3, 2], [1, 2], [4, 5], [5, 4], [6, 5]]), t = r.int(2, 6), m = r.pick([2, 3]), C2 = C * (d === 5 || d === 4 ? d : 1), y1 = (C2 * n) / d, y2 = C2 * (n / d) ** m, k = Math.log(n / d) / t;
          return { lv: 2, q: R`A quantity follows $y=Ce^{kt}$. It is $${C2}$ at $t=0$ and $${y1}$ at $t=${t}$. What is it at $t=${m * t}$?`, a: f.fr(C2 * n ** m, d ** m), v: C2 * Math.exp(k * m * t), hint: R`You don't need $k$ itself. What happens every $${t}$ units of time?`, why: [R`$e^{${t}k}=\frac{${y1}}{${C2}}=${f.frac(n, d)}$: every $${t}$ units of time the quantity is multiplied by $${f.frac(n, d)}$.`, R`From $0$ to $${m * t}$ that happens $${m}$ times: $${C2}\left(${f.frac(n, d)}\right)^${m}=${f.frac(C2 * n ** m, d ** m)}$.`] };
        },
        (r) => {
          const S = r.pick([18, 20, 22]), T0 = S + r.int(5, 7) * 10, t1 = r.pick([5, 10]), T1 = S + Math.round((T0 - S) * (r.int(60, 85) / 100)), T2 = S + r.int(8, 25), k = Math.log((T0 - S) / (T1 - S)) / t1, t = Math.log((T0 - S) / (T2 - S)) / k, c = (x) => S + (T0 - S) * ((T1 - S) / (T0 - S)) ** (x / t1);
          return { lv: 3, q: R`Coffee at $${T0}^\circ$C cools in a $${S}^\circ$C room and is $${T1}^\circ$C after $${t1}$ minutes. How many minutes after the start does it reach $${T2}^\circ$C? (One decimal place. Keep full accuracy until the end.)`, a: t.toFixed(1), tol: 0.35, v: Math.abs(bis((x) => c(x) - T2, 0, 5000) - t) < 1e-6, hint: R`$T=${S}+${T0 - S}e^{-kt}$. Find $k$ from the first reading.`, fig: fig.plot({ x: [0, t * 1.3], y: [0, T0 + 10], fns: [{ f: c }, { f: () => S, c: 0, dash: true }], pts: [[t1, T1]] }), why: [R`$${T1}=${S}+${T0 - S}e^{-${t1}k}$ gives $e^{-${t1}k}=\frac{${T1 - S}}{${T0 - S}}$, so $k\approx${k.toFixed(5)}$.`, R`$${T2 - S}=${T0 - S}e^{-kt}$ gives $t=\frac1k\ln\frac{${T0 - S}}{${T2 - S}}$.`, R`$t\approx${t.toFixed(1)}$ minutes.`] };
        },
        (r) => {
          const k = r.int(0, 2), m = r.int(2, 5), a = r.int(20, 70), q = r.int(3, 8), h = r.int(2, 9);
          const D = [[R`Loudness in decibels is $L=10\log\frac{I}{I_0}$. A sound is $${10 * m}$ dB louder than another. How many times as intense is it?`, 10 ** m, (10 * m) / 10, [R`$10\log\frac{I_2}{I_1}=${10 * m}$, so $\log\frac{I_2}{I_1}=${m}$.`, R`$\frac{I_2}{I_1}=10^{${m}}=${10 ** m}$.`]], [R`$\text{pH}=-\log[H^+]$. Solution A has pH $${q}$ and solution B has pH $${q + m}$. How many times as large is $[H^+]$ in A as in B?`, 10 ** m, m, [R`$[H^+]=10^{-\text{pH}}$: $10^{-${q}}$ for A and $10^{-${q + m}}$ for B.`, R`The ratio is $10^{-${q}+${q + m}}=10^{${m}}=${10 ** m}$.`]], [R`Earthquake magnitude is $M=\log\frac{A}{A_0}$, with $A$ the wave amplitude. If one quake has $${10 ** m}$ times the amplitude of a magnitude $${h / 2 + 1}$ quake, what is its magnitude?`, f.num(h / 2 + 1 + m), m, [R`$M=\log\frac{${10 ** m}A}{A_0}=\log${10 ** m}+\log\frac{A}{A_0}$.`, R`$=${m}+${h / 2 + 1}=${h / 2 + 1 + m}$.`]]][k];
          return { q: D[0], a: D[1], v: k === 2 ? Math.log10(10 ** (h / 2 + 1) * 10 ** m) : Math.round(Math.pow(10, 10 * D[2] / 10)), hint: R`A difference of logs is the log of a ratio.`, why: D[3] };
        },
        (r) => {
          const b = r.pick([2, 3, 5]), n = r.int(1, b === 2 ? 5 : 2), h = r.nz(-6, 6), dec = r.bool(0.35), lt = r.bool(), eq = r.bool(), E = h + (dec ? b ** -n : b ** n), EA = dec ? `${h}+1/${b ** n}` : String(E), E2 = dec ? f.fr(h * b ** n + 1, b ** n) : EA, below = dec ? !lt : lt, N = dec ? n : n, B = dec ? R`1/${b}` : b, S = lt ? (eq ? R`\le` : "<") : eq ? R`\ge` : ">";
          const iv = below ? `(${h},${E2}${eq ? "]" : ")"}` : `${eq ? "[" : "("}${E2},inf)`, lg = (x) => Math.log(x - h) / Math.log(dec ? 1 / b : b), t = (x) => (lt ? lg(x) < n : lg(x) > n);
          return { lv: 3, q: R`Solve $\log_{${B}}(x${f.sg(-h)})${S}${n}$.`, iv, v: t((h + E) / 2) === below && t(E + 1) === !below, hint: R`Rewrite without the log, and remember that $x${f.sg(-h)}$ must be positive.`, why: [R`The input must be positive: $x>${h}$.`, dec ? R`The base $\frac1{${b}}$ is less than $1$, so the log is decreasing and the inequality reverses: $x${f.sg(-h)}${{ "<": ">", ">": "<", [R`\le`]: R`\ge`, [R`\ge`]: R`\le` }[S]}\left(\frac1{${b}}\right)^{${n}}=\frac1{${b ** n}}$.` : R`The base is greater than $1$, so the direction is kept: $x${f.sg(-h)}${S}${b}^{${n}}=${b ** n}$.`, R`Together: $${MQ.ivTex(iv)}$.`], whyfig: fig.plot({ x: [h - 1, h + (dec ? 4 : b ** n + 3)], y: [-5, 6], fns: [{ f: lg }, { f: () => n, dash: true }] }) };
        },
        (r) => {
          const L = r.int(2, 12) * 100, A = r.int(4, 30), k = r.pick([0.1, 0.2, 0.25, 0.4, 0.5]), half = r.bool(), P0 = L / (1 + A), t = Math.log(A) / k;
          const g = (x) => L / (1 + A * Math.exp(-k * x));
          return half ? { lv: 3, q: R`A fish population is $P=\dfrac{${L}}{1+${A}e^{-${k}t}}$ after $t$ months. When does it reach half of its limiting value? (One decimal place.)`, ...ap(t, 1, bis((x) => g(x) - L / 2, 0, 500)), fig: fig.plot({ x: [0, t * 2.4], y: [0, L * 1.1], fns: [{ f: g }, { f: () => L, c: 0, dash: true }] }), hint: R`What does $P$ approach as $t\to\infty$?`, why: [R`As $t\to\infty$, $e^{-${k}t}\to0$, so $P\to${L}$. Half of that is $${L / 2}$.`, R`$P=${L / 2}$ needs $1+${A}e^{-${k}t}=2$, so $e^{-${k}t}=\frac1{${A}}$.`, R`$t=\frac{\ln${A}}{${k}}\approx${t.toFixed(1)}$ months.`] }
            : { lv: 2, q: R`A fish population is $P=\dfrac{${L * 1}}{1+${A}e^{-${k}t}}$ after $t$ months. Find the limiting population and the initial population.`, a: [L, f.fr(L, 1 + A)], labels: [R`\text{limit}`, "P(0)"], v: [g(1e4), g(0)], fig: fig.plot({ x: [0, t * 2.4], y: [0, L * 1.1], fns: [{ f: g }] }), hint: R`What is $e^{-${k}t}$ at $t=0$, and as $t\to\infty$?`, why: [R`As $t\to\infty$, $e^{-${k}t}\to0$, so $P\to${L}$.`, R`At $t=0$, $e^0=1$: $P(0)=\frac{${L}}{1+${A}}=${f.frac(L, 1 + A)}$.`] };
        },
      ],
    },

    conics: {
      guide: {
        ideas: [
          R`**Parabola** (vertex $(h,k)$): $(x-h)^2=4p(y-k)$ opens up or down, $(y-k)^2=4p(x-h)$ opens right or left. The focus is $p$ units from the vertex, and the directrix is $p$ units the other way.`,
          R`**Ellipse:** $\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1$. The larger denominator marks the major axis. Foci are $c$ from the center, with $c^2=\text{larger}-\text{smaller}$.`,
          R`**Hyperbola:** $\frac{(x-h)^2}{a^2}-\frac{(y-k)^2}{b^2}=1$ opens left and right, with $c^2=a^2+b^2$ and asymptotes $y-k=\pm\frac ba(x-h)$.`,
          R`**Eccentricity** $e=\frac ca$, where $a$ is the distance from center to vertex: $e<1$ for an ellipse, $e>1$ for a hyperbola.`,
        ],
        approach: [
          R`Identify the type from the squared terms. Only one: parabola. Same sign: ellipse (circle if the coefficients are equal). Opposite signs: hyperbola.`,
          R`Complete the square in each variable and divide to get standard form.`,
          R`Read off the center and $a$, $b$, then find $c$ with the correct rule.`,
          R`Sketch. The foci always lie on the major axis (ellipse) or the axis it opens along (hyperbola).`,
        ],
        ex: [
          {
            q: R`Find the center and foci of $9x^2+25y^2-54x-144=0$.`,
            s: [R`$9(x^2-6x)+25y^2=144$. Add $9\cdot9$: $9(x-3)^2+25y^2=225$.`, R`$\frac{(x-3)^2}{25}+\frac{y^2}9=1$, with center $(3,0)$.`, R`$c=\sqrt{25-9}=4$, along the $x$-direction.`],
            a: R`Center $(3,0)$, foci $(7,0)$ and $(-1,0)$`,
          },
        ],
        traps: [
          R`Ellipse: $c^2=a^2-b^2$. Hyperbola: $c^2=a^2+b^2$. Don't swap them.`,
          R`When completing the square with a coefficient in front, multiply what you add by that coefficient on the other side.`,
          R`In a hyperbola, the positive term gives the direction it opens, whichever denominator is larger.`,
        ],
        fig: fig.plot({ x: [-6, 6], y: [-4, 4], equal: true, par: [ell(0, 0, 5, 3)], pts: [[-4, 0, "F_1", { dy: 13 }], [4, 0, "F_2", { dy: 13 }], [3, 2.4, "P", { c: 3 }]], segs: [[-4, 0, 3, 2.4, { c: 3 }], [4, 0, 3, 2.4, { c: 3 }]] }),
        figcap: R`$\frac{x^2}{25}+\frac{y^2}9=1$. For every point $P$ on the ellipse, $PF_1+PF_2=2a=10$.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 3), a = r.int(2, 6); let b; do { b = r.int(2, 6); } while (b === a); const c = r.nz(-8, 8), d = r.nz(-8, 8), e0 = r.int(5, 40), o = ["Circle", "Ellipse", "Parabola", "Hyperbola"], T = [[a, a], [a, b], r.bool() ? [a, 0] : [0, a], r.bool() ? [a, -b] : [-a, b]][k], e = Math.abs(e0 + (c * c) / T[0] + (d * d) / T[1]) < 1e-9 ? e0 + 1 : e0; /* not a pair of lines */
          return { q: R`What kind of conic is $${f.lc([T[0], T[1], 2 * c, 2 * d], ["x^2", "y^2", "x", "y"])}=${e}$?`, mc: o, keep: true, ans: k, hint: R`Look only at the $x^2$ and $y^2$ terms.`, why: [k === 2 ? R`Only one variable is squared.` : R`The squared terms have coefficients $${T[0]}$ and $${T[1]}$.`, [R`Equal coefficients: a circle.`, R`Different but of the same sign: an ellipse.`, R`So it is a parabola.`, R`Opposite signs: a hyperbola.`][k] + (k < 2 ? " The constant on the right is positive, so there really are points on it." : "")] };
        },
        (r) => {
          const p = r.nz(-4, 4), h = r.int(-3, 3), k = r.int(-3, 3), vert = r.bool(), F = vert ? [h, k + p] : [h + p, k], d = vert ? k - p : h - p, c = 4 * p;
          const q = vert ? [h + 2 * p, k + p] : [h + p, k + 2 * p], ok = Math.hypot(q[0] - F[0], q[1] - F[1]) === Math.abs((vert ? q[1] : q[0]) - d);
          return { lv: 2, q: R`For the parabola $${vert ? `${X(h)}^2=${c}${k ? Y(k) : "y"}` : `${Y(k)}^2=${c}${h ? X(h) : "x"}`}$, find the focus $(u,v)$ and the directrix $${vert ? "y" : "x"}=d$.`, a: [...F, d], labels: ["u", "v", "d"], v: ok, hint: R`Compare with $4p$: here $4p=${c}$.`, why: [R`The vertex is $(${h},${k})$, and $4p=${c}$ gives $p=${p}$.`, R`It opens ${vert ? (p > 0 ? "up" : "down") : p > 0 ? "right" : "left"}, so the focus is $${Math.abs(p)}$ unit${Math.abs(p) > 1 ? "s" : ""} that way: $(${F})$.`, R`The directrix is the same distance the other way: $${vert ? "y" : "x"}=${d}$.`], whyfig: fig.plot({ x: [-11, 11], y: [-11, 11], equal: true, w: 250, par: [vert ? { x: (t) => h + t, y: (t) => k + (t * t) / c, t: [-14, 14] } : { x: (t) => h + (t * t) / c, y: (t) => k + t, t: [-14, 14] }], pts: [[...F, "F"]], segs: [vert ? [-11, d, 11, d, { c: 0, dash: true }] : [d, -11, d, 11, { c: 0, dash: true }]] }) };
        },
        (r) => {
          const [a, b, c] = r.pick([[5, 3, 4], [5, 4, 3], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12]]), v = r.bool(), h = r.int(-3, 3), k = r.int(-3, 3), [A, B] = v ? [b, a] : [a, b], S = (x) => (x ? f.sg(x) : ""), F = v ? [[h, k + c], [h, k - c]] : [[h + c, k], [h - c, k]];
          const P0 = [h + A * Math.cos(0.7), k + B * Math.sin(0.7)], sum = F.reduce((s, q) => s + Math.hypot(P0[0] - q[0], P0[1] - q[1]), 0), M = Math.max(Math.abs(h), Math.abs(k)) + a + 1;
          const top = v ? k + c : h + c, bot = v ? k - c : h - c;
          return { lv: 2, q: R`The foci of $\dfrac{${X(h)}^2}{${A * A}}+\dfrac{${Y(k)}^2}{${B * B}}=1$ are both on the line $${v ? "x" : "y"}=${v ? h : k}$. Find their $${v ? "y" : "x"}$-coordinates.`, set: [top, bot], v: Math.abs(sum - 2 * a) < 1e-9, fig: fig.plot({ x: [-M, M], y: [-M, M], equal: true, w: 240, par: [ell(h, k, A, B)], pts: [[h, k, "", { c: 0 }]] }), hint: R`$c^2$ is the larger denominator minus the smaller.`, why: [R`$c^2=${a * a}-${b * b}=${c * c}$, so $c=${c}$.`, R`The larger denominator is under $${v ? "y" : "x"}$, so the foci lie $${c}$ from the center $(${h},${k})$ in the $${v ? "y" : "x"}$-direction.`, R`$${v ? k : h}\pm${c}$ gives $${top}$ and $${bot}$.`] };
        },
        (r) => {
          const a = r.int(1, 5); let b; do { b = r.int(1, 5); } while (b === a); const v = r.bool(), sl = v ? [a, b] : [b, a], [A, B] = [a, b], g = (x) => (v ? a * Math.sqrt(1 + (x * x) / (b * b)) : b * Math.sqrt((x * x) / (a * a) - 1));
          const den = (n) => (n === 1 ? "" : n);
          const T = (z, n) => (n === 1 ? `${z}^2` : R`\dfrac{${z}^2}{${n * n}}`);
          return { lv: 2, q: R`Find the asymptote with **positive** slope of $${v ? `${T("y", a)}-${T("x", b)}` : `${T("x", a)}-${T("y", b)}`}=1$. Enter the right-hand side of $y=\ldots$`, a: `${f.fr(...sl)}*x`, v: Math.abs(g(1e5) / 1e5 - sl[0] / sl[1]) < 1e-6, fig: fig.plot({ x: [-10, 10], y: [-10, 10], equal: true, w: 240, par: [1, -1].map((s) => ({ x: (t) => (v ? b * Math.sinh(t) : s * a * Math.cosh(t)), y: (t) => (v ? s * a * Math.cosh(t) : b * Math.sinh(t)), t: [-4, 4], c: 1 })), nonum: true }), hint: R`Replace the $1$ by $0$ and solve for $y$.`, why: [R`Far from the center, the $1$ hardly matters: $${v ? R`\frac{y^2}{${a * a}}\approx\frac{x^2}{${b * b}}` : R`\frac{y^2}{${b * b}}\approx\frac{x^2}{${a * a}}`}$.`, R`Take square roots: $y=\pm${f.frac(...sl) === "1" ? "" : f.frac(...sl)}x$. The positive slope is $${f.frac(...sl)}$.`] };
        },
        (r) => {
          const [a, b] = r.sample([1, 2, 3, 4], 2), h = r.nz(-4, 4), k = r.nz(-4, 4), g = f.gcd(a * a, b * b), A = (b * b) / g, B = (a * a) / g, N = (a * a * b * b) / g, C = A * h * h + B * k * k - N, G = (x, y) => A * x * x + B * y * y - 2 * A * h * x - 2 * B * k * y + C;
          return { lv: 3, q: R`$${f.lc([A, B, -2 * A * h, -2 * B * k, C], ["x^2", "y^2", "x", "y", ""])}=0$ can be written $\dfrac{(x-h)^2}{m}+\dfrac{(y-k)^2}{n}=1$. Find $h,k,m,n$.`, a: [h, k, a * a, b * b], labels: ["h", "k", "m", "n"], v: [G(h + a, k), G(h - a, k), G(h, k + b), G(h, k - b)].every((z) => z === 0), hint: R`Group the $x$ terms and $y$ terms, factor out the leading coefficients, and complete each square.`, why: [R`$${f.co(A)}(x^2${f.sg(-2 * h)}x)+${f.co(B)}(y^2${f.sg(-2 * k)}y)=${-C}$.`, R`Complete the squares, adding $${A * h * h}$ and $${B * k * k}$ on the right: $${f.co(A)}(x${f.sg(-h)})^2+${f.co(B)}(y${f.sg(-k)})^2=${N}$.`, R`Divide by $${N}$: $m=${a * a}$, $n=${b * b}$, center $(${h},${k})$.`], whyfig: fig.plot({ x: [-9, 9], y: [-9, 9], equal: true, w: 240, par: [ell(h, k, a, b)], pts: [[h, k]] }) };
        },
        (r) => {
          const [p, q, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]]), el = r.bool();
          return el ? { lv: 2, q: R`An ellipse centered at the origin has vertices $(\pm${c},0)$ and foci $(\pm${p},0)$. Its equation is $\frac{x^2}m+\frac{y^2}n=1$. Find $m$ and $n$.`, a: [c * c, q * q], labels: ["m", "n"], v: [c * c, (c - p) * (c + p)], hint: R`For an ellipse, $b^2=a^2-c^2$.`, why: [R`$a=${c}$, so $m=${c * c}$. The focal distance is $${p}$.`, R`$n=b^2=${c * c}-${p * p}=${q * q}$.`], fig: fig.plot({ x: [-c - 2, c + 2], y: [-c - 2, c + 2], equal: true, w: 230, nonum: true, par: [ell(0, 0, c, q)], pts: [[p, 0, "F"], [-p, 0, "F"], [c, 0, "", { c: 1 }], [-c, 0, "", { c: 1 }]] }) }
            : { lv: 2, q: R`A hyperbola centered at the origin has vertices $(\pm${p},0)$ and foci $(\pm${c},0)$. Its equation is $\frac{x^2}m-\frac{y^2}n=1$. Find $m$ and $n$.`, a: [p * p, q * q], labels: ["m", "n"], v: [p * p, (c - p) * (c + p)], hint: R`For a hyperbola, $c^2=a^2+b^2$.`, why: [R`$a=${p}$, so $m=${p * p}$. The focal distance is $c=${c}$.`, R`$n=b^2=c^2-a^2=${c * c}-${p * p}=${q * q}$.`], fig: fig.plot({ x: [-2 * c, 2 * c], y: [-2 * c, 2 * c], equal: true, w: 230, nonum: true, par: [1, -1].map((s) => ({ x: (t) => s * p * Math.cosh(t), y: (t) => q * Math.sinh(t), t: [-3, 3], c: 1 })), pts: [[c, 0, "F"], [-c, 0, "F"]] }) };
        },
        (r) => {
          const [a, b, c] = r.pick([[5, 3, 4], [5, 4, 3], [13, 12, 5], [13, 5, 12], [10, 6, 8], [17, 8, 15]]), hy = r.bool(), [A, B] = hy ? [b, c] : [a, b], C = hy ? a : c;
          return { lv: 2, q: R`Find the eccentricity of $\dfrac{x^2}{${A * A}}${hy ? "-" : "+"}\dfrac{y^2}{${B * B}}=1$.`, a: f.fr(C, A), v: Math.sqrt(1 + (hy ? 1 : -1) * (B / A) ** 2), hint: R`$e=\frac ca$. Find $c$ with the rule for ${hy ? "a hyperbola" : "an ellipse"}.`, why: [hy ? R`Hyperbola: $c^2=${A * A}+${B * B}=${C * C}$, so $c=${C}$.` : R`Ellipse: $c^2=${A * A}-${B * B}=${C * C}$, so $c=${C}$.`, R`$e=\frac{c}{a}=${f.frac(C, A)}$, which is ${hy ? "greater" : "less"} than $1$ as expected.`] };
        },
        (r) => {
          const k = r.bool(), w = r.int(3, 10), p = r.int(1, 5), W = 2 * p * r.int(1, 3) * 2, D = (W / 2) ** 2 / (4 * p), [a, b, x0] = r.pick([[5, 4, 3], [10, 8, 6], [13, 12, 5], [10, 6, 6], [5, 3, 4], [20, 15, 12], [10, 5, 8]]), y = b * Math.sqrt(1 - (x0 / a) ** 2);
          return k ? { lv: 3, q: R`A satellite dish is parabolic, $${W}$ ft across and $${f.num(D)}$ ft deep. How far above the bottom should the receiver (the focus) be, in feet?`, a: p, v: (() => { const c = D / (W / 2) ** 2; return 1 / (4 * c); })(), fig: fig.plot({ x: [-W / 2 - 1, W / 2 + 1], y: [-1, Math.max(D, p) + 2], par: [{ x: (t) => t, y: (t) => (t * t) / (4 * p), t: [-W / 2, W / 2] }], pts: [[0, p, "F"]], nonum: true }), hint: R`Put the vertex at the origin. The rim is at $(${W / 2},${f.num(D)})$.`, why: [R`With the vertex at the origin, $x^2=4py$.`, R`The rim point $(${W / 2},${f.num(D)})$: $${(W / 2) ** 2}=4p(${f.num(D)})$.`, R`$p=${p}$ ft.`] }
            : { lv: 3, q: R`An arch is the top half of an ellipse, $${2 * a}$ m wide at the ground and $${b}$ m high at its center. How high is it $${x0}$ m from the center, in meters?`, a: f.num(y), v: (() => bis((z) => (x0 * x0) / (a * a) + (z * z) / (b * b) - 1, 0, 2 * b))(), fig: fig.plot({ x: [-a - 1, a + 1], y: [-1, b + 1], equal: a < 14, par: [{ x: (t) => a * Math.cos(t), y: (t) => b * Math.sin(t), t: [0, PI] }], segs: [[x0, 0, x0, y, { dash: true, label: "?" }]], nonum: true }), hint: R`Use $\frac{x^2}{${a * a}}+\frac{y^2}{${b * b}}=1$.`, why: [R`Center the ellipse at ground level: $\frac{x^2}{${a * a}}+\frac{y^2}{${b * b}}=1$.`, R`At $x=${x0}$: $\frac{y^2}{${b * b}}=1-\frac{${x0 * x0}}{${a * a}}=${f.frac(a * a - x0 * x0, a * a)}$.`, R`$y=${b}\cdot${f.frac(Math.sqrt(a * a - x0 * x0), a)}=${f.num(y)}$ m.`] };
        },
      ],
    },

    vectors: {
      guide: {
        ideas: [
          R`A vector $\langle a,b\rangle=a\mathbf i+b\mathbf j$ has magnitude $\sqrt{a^2+b^2}$ and direction angle $\theta$ with $\tan\theta=\frac ba$. Add and scale componentwise.`,
          R`Magnitude $r$ at direction $\theta$ has components $\langle r\cos\theta,\,r\sin\theta\rangle$.`,
          R`**Dot product:** $\mathbf u\cdot\mathbf v=u_1v_1+u_2v_2=|\mathbf u||\mathbf v|\cos\theta$. It is a number.`,
          R`Nonzero vectors are perpendicular exactly when their dot product is $0$.`,
          R`**Projection** of $\mathbf u$ onto $\mathbf v$: $\dfrac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v$.`,
        ],
        approach: [
          R`The vector from $A$ to $B$ is $B-A$.`,
          R`For a unit vector, divide by the magnitude.`,
          R`For an angle, use $\cos\theta=\frac{\mathbf u\cdot\mathbf v}{|\mathbf u||\mathbf v|}$.`,
          R`For forces and velocities, break each into components, add, then convert back. Check the quadrant when finding the direction.`,
        ],
        ex: [
          {
            q: R`Find the angle between $\langle3,1\rangle$ and $\langle1,2\rangle$.`,
            s: [R`Dot product $3+2=5$. Magnitudes $\sqrt{10}$ and $\sqrt5$.`, R`$\cos\theta=\frac5{\sqrt{50}}=\frac1{\sqrt2}$.`],
            a: R`$45^\circ$`,
          },
        ],
        traps: [
          R`$|\mathbf u+\mathbf v|$ is usually less than $|\mathbf u|+|\mathbf v|$. Don't add magnitudes.`,
          R`$\tan^{-1}\frac ba$ only gives quadrants I and IV. Add $180^\circ$ when $a<0$.`,
          R`The dot product is a number, not a vector.`,
        ],
        fig: fig.plot({ x: [-1, 7], y: [-1, 6], equal: true, w: 270, step: [1, 1], segs: [[0, 0, 4, 1, { c: 1, arrow: true, label: "u", off: -12 }], [4, 1, 6, 5, { c: 2, arrow: true, label: "v", off: -12 }], [0, 0, 6, 5, { c: 3, arrow: true, label: "u + v" }]] }),
        figcap: R`Add vectors tip to tail: $\langle4,1\rangle+\langle2,4\rangle=\langle6,5\rangle$.`,
      },
      qs: [
        (r) => {
          const u = [r.nz(-6, 6), r.nz(-6, 6)], v = [r.nz(-6, 6), r.nz(-6, 6)], a = r.int(2, 4), b = r.pick([-3, -2, 2, 3]), w = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
          return { q: R`$\mathbf u=${V(...u)}$ and $\mathbf v=${V(...v)}$. Find the components of $${a}\mathbf u${b < 0 ? "-" : "+"}${Math.abs(b)}\mathbf v$.`, a: w, labels: ["x", "y"], v: f.mmul([[a, b]], [u, v])[0], hint: R`Scale each vector, then combine matching components.`, why: [R`$${a}\mathbf u=${V(a * u[0], a * u[1])}$ and $${b}\mathbf v=${V(b * v[0], b * v[1])}$.`, R`Add: $${V(...w)}$.`] };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), s = r.pick([1, -1]), t = r.pick([1, -1]), A = [r.int(-4, 4), r.int(-4, 4)], B = [A[0] + s * a, A[1] + t * b];
          return { q: R`Find the magnitude of the vector from $A(${A})$ to $B(${B})$, and the **unit vector** $${V("x", "y")}$ in the same direction.`, a: [c, f.fr(s * a, c), f.fr(t * b, c)], labels: [R`|\overrightarrow{AB}|`, "x", "y"], v: [Math.hypot(a, b), Math.cos(Math.atan2(t * b, s * a)), Math.sin(Math.atan2(t * b, s * a))], fig: fig.plot({ x: [Math.min(A[0], B[0]) - 3, Math.max(A[0], B[0]) + 3], y: [Math.min(A[1], B[1]) - 3, Math.max(A[1], B[1]) + 3], segs: [[...A, ...B, { c: 1, arrow: true }]], pts: [[...A, "A"], [...B, "B"]] }), hint: R`$\overrightarrow{AB}=B-A$. A unit vector is the vector divided by its length.`, why: [R`$\overrightarrow{AB}=${V(s * a, t * b)}$.`, R`$|\overrightarrow{AB}|=\sqrt{${a * a}+${b * b}}=${c}$.`, R`Divide by $${c}$: $${V(f.frac(s * a, c), f.frac(t * b, c))}$.`] };
        },
        (r) => {
          const n = 2 * r.int(1, 8), d = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]);
          return { q: R`A vector has magnitude $${n}$ and direction angle $${d}^\circ$. Find its exact components.`, a: [mulC(n, d), mulS(n, d)], labels: ["x", "y"], exact: true, v: [n * Math.sin(rad(90 - d)), n * Math.cos(rad(90 - d))], fig: fig.plot({ x: [-n * 1.2, n * 1.2], y: [-n * 1.2, n * 1.2], equal: true, w: 230, nonum: true, segs: [[0, 0, n * cosd(d), n * sind(d), { c: 1, arrow: true }]] }), hint: R`$\langle r\cos\theta,\,r\sin\theta\rangle$.`, why: [R`$x=${n}\cos${d}^\circ=${n}\left(${cosT(d)}\right)=${MQ.tex(mulC(n, d))}$.`, R`$y=${n}\sin${d}^\circ=${n}\left(${sinT(d)}\right)=${MQ.tex(mulS(n, d))}$.`] };
        },
        (r) => {
          const u = [r.nz(-6, 6), r.nz(-6, 6)], v = [r.nz(-5, 5), r.nz(-5, 5)], find = r.bool(), k0 = r.nz(-4, 4), m = r.int(1, 3), p = [r.nz(-4, 4) , 0], q = [0, r.nz(-4, 4)];
          if (!find) return { q: R`Find $\mathbf u\cdot\mathbf v$ for $\mathbf u=${V(...u)}$ and $\mathbf v=${V(...v)}$.`, a: u[0] * v[0] + u[1] * v[1], v: ((u[0] + v[0]) ** 2 + (u[1] + v[1]) ** 2 - (u[0] - v[0]) ** 2 - (u[1] - v[1]) ** 2) / 4, hint: R`Multiply matching components and add.`, why: [R`$${f.par(u[0])}(${v[0]})+${f.par(u[1])}(${v[1]})$.`, R`$=${u[0] * v[0]}${f.sg(u[1] * v[1])}=${u[0] * v[0] + u[1] * v[1]}$.`] };
          const a = p[0], b = q[1], c = b * m, x = -k0 * m; /* <a,b>.<k,c'>=0: k a + b*c2 = 0 */
          return { lv: 2, q: R`For what $k$ is $${V("k", -a * m)}$ perpendicular to $${V(a, b)}$?`, a: b * m, v: ((k) => (k * a + b * (-a * m) === 0 ? k : NaN))(b * m), hint: R`Set the dot product equal to $0$.`, why: [R`$${a === 1 ? "" : a === -1 ? "-" : a}k+${f.par(b)}(${-a * m})=0$.`, R`$${a === 1 ? "" : a === -1 ? "-" : a}k=${a * b * m}$, so $k=${b * m}$.`.replace(/\$k=(-?\d+)\$, so \$k=\1\$/, (m0) => m0.slice(0, m0.indexOf(",")))] };
        },
        (r) => {
          const u = [r.nz(-6, 6), r.nz(-6, 6)]; let v; do { v = [r.nz(-6, 6), r.nz(-6, 6)]; } while (u[0] * v[1] === u[1] * v[0]); const d = u[0] * v[0] + u[1] * v[1], t = deg(Math.acos(d / (Math.hypot(...u) * Math.hypot(...v)))); let w = Math.abs(deg(Math.atan2(u[1], u[0]) - Math.atan2(v[1], v[0]))); if (w > 180) w = 360 - w;
          const N = [u[0] ** 2 + u[1] ** 2, v[0] ** 2 + v[1] ** 2];
          return { lv: 2, q: R`Find the angle between $\mathbf u=${V(...u)}$ and $\mathbf v=${V(...v)}$ in degrees, to one decimal place.`, ...ap(t, 1, w), fig: fig.plot({ x: [-7, 7], y: [-7, 7], equal: true, w: 240, segs: [[0, 0, ...u, { c: 1, arrow: true }], [0, 0, ...v, { c: 2, arrow: true }]] }), hint: R`$\cos\theta=\frac{\mathbf u\cdot\mathbf v}{|\mathbf u||\mathbf v|}$.`, why: [R`$\mathbf u\cdot\mathbf v=${u[0] * v[0]}${f.sg(u[1] * v[1])}=${d}$, $|\mathbf u|=\sqrt{${N[0]}}$, $|\mathbf v|=\sqrt{${N[1]}}$.`, R`$\cos\theta=\frac{${d}}{\sqrt{${N[0]}}\sqrt{${N[1]}}}\approx${(d / Math.sqrt(N[0] * N[1])).toFixed(4)}$.`, R`$\theta\approx${t.toFixed(1)}^\circ$.`] };
        },
        (r) => {
          const x = r.nz(-12, 12); let y; do { y = r.nz(-12, 12); } while (Math.abs(x) === Math.abs(y)); const t = deg(Math.atan2(y, x)), T = t < 0 ? t + 360 : t, base = deg(Math.atan(y / x)), qd = x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III";
          return { lv: 2, q: R`Find the direction angle of $${V(x, y)}$, between $0^\circ$ and $360^\circ$, to one decimal place.`, ...ap(T, 1, (() => { const a = deg(Math.acos(x / Math.hypot(x, y))); return y > 0 ? a : 360 - a; })()), fig: fig.plot({ x: [-13, 13], y: [-13, 13], equal: true, w: 230, segs: [[0, 0, x, y, { c: 1, arrow: true }]] }), hint: R`Start with $\tan^{-1}\frac yx$, then check the quadrant.`, why: [R`$\tan^{-1}\left(\frac{${y}}{${x}}\right)\approx${base.toFixed(1)}^\circ$.`, R`The vector points into quadrant ${qd}.`, R`${x < 0 ? R`Add $180^\circ$` : y < 0 ? R`Add $360^\circ$ to get a positive angle` : "The calculator's angle is already right"}: $\theta\approx${T.toFixed(1)}^\circ$.`] };
        },
        (r) => {
          const v = r.pick([[1, 2], [2, 1], [3, 1], [1, 3], [3, 4], [4, 3], [1, 1], [2, -1], [-1, 2], [3, -1], [1, -1]]), u = [r.nz(-6, 6), r.nz(-6, 6)]; let d = u[0] * v[0] + u[1] * v[1]; if (d === 0) { u[0] += v[0]; d = u[0] * v[0] + u[1] * v[1]; } const n = v[0] ** 2 + v[1] ** 2, p = [(d * v[0]) / n, (d * v[1]) / n];
          return { lv: 3, q: R`Find the projection of $\mathbf u=${V(...u)}$ onto $\mathbf v=${V(...v)}$.`, a: [f.fr(d * v[0], n), f.fr(d * v[1], n)], labels: ["x", "y"], v: Math.abs((u[0] - p[0]) * v[0] + (u[1] - p[1]) * v[1]) < 1e-9 && Math.abs(p[0] * v[1] - p[1] * v[0]) < 1e-9, fig: fig.plot({ x: [-8, 8], y: [-8, 8], equal: true, w: 240, segs: [[-9 * v[0], -9 * v[1], 9 * v[0], 9 * v[1], { c: 0, dash: true, w: 1.2 }], [0, 0, ...u, { c: 1, arrow: true }], [0, 0, ...v, { c: 2, arrow: true }], [...u, ...p, { c: 0, dash: true, w: 1.2 }]] }), hint: R`$\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v$.`, why: [R`$\mathbf u\cdot\mathbf v=${d}$ and $\mathbf v\cdot\mathbf v=${n}$.`, R`The scalar is $${f.frac(d, n)}$, so the projection is $${f.frac(d, n)}${V(...v)}=${V(f.frac(d * v[0], n), f.frac(d * v[1], n))}$.`] };
        },
        (r) => {
          const a = r.int(10, 60), b = r.int(10, 60), t = r.int(25, 140), x = a + b * cosd(t), y = b * sind(t), M = Math.hypot(x, y);
          const pl = r.bool();
          return { lv: 3, q: pl ? R`Forces of $${a}$ N and $${b}$ N act on a ring at an angle of $${t}^\circ$ to each other. Find the magnitude of the resultant, in newtons, to one decimal place.` : R`A boat heads due east at $${a}$ km/h through the water, in a current of $${Math.min(b, a)}$ km/h flowing due north. Find its actual speed, in km/h, to one decimal place.`, ...(pl ? ap(M, 1, Math.sqrt(a * a + b * b - 2 * a * b * cosd(180 - t))) : ap(Math.hypot(a, Math.min(a, b)), 1, a / Math.cos(Math.atan2(Math.min(a, b), a)))), fig: pl ? fig.plot({ x: [Math.min(0, x, b * cosd(t)) - 8, Math.max(a, x) + 12], y: [-8, y + 12], nonum: true, equal: true, w: 290, segs: [[0, 0, a, 0, { c: 1, arrow: true, label: a, off: -12 }], [0, 0, b * cosd(t), y, { c: 2, arrow: true, label: b }], [0, 0, x, y, { c: 3, arrow: true }]] }) : undefined, hint: pl ? R`Put one force along the $x$-axis and find the components of the other.` : R`The two velocities are perpendicular components.`, why: pl ? [R`Let the first be $${V(a, 0)}$. The second is $${V(R`${b}\cos${t}^\circ`, R`${b}\sin${t}^\circ`)}\approx${V((b * cosd(t)).toFixed(2), y.toFixed(2))}$.`, R`The sum is about $${V(x.toFixed(2), y.toFixed(2))}$.`, R`Its magnitude is $\sqrt{${x.toFixed(2)}^2+${y.toFixed(2)}^2}\approx${M.toFixed(1)}$ N.`.replace(/\{(-[\d.]+)\^2/, "{($1)^2")] : [R`The actual velocity is $${V(a, Math.min(a, b))}$.`, R`Its magnitude is $\sqrt{${a}^2+${Math.min(a, b)}^2}\approx${Math.hypot(a, Math.min(a, b)).toFixed(1)}$ km/h.`] };
        },
      ],
    },

    polar: {
      guide: {
        ideas: [
          R`Polar coordinates $(r,\theta)$: $x=r\cos\theta$, $y=r\sin\theta$, $r^2=x^2+y^2$. Each point has many names: $(r,\theta)=(r,\theta+2\pi)=(-r,\theta+\pi)$.`,
          R`Standard curves: $r=a$ is a circle about the origin, $r=2a\cos\theta$ is a circle of radius $|a|$ centered at $(a,0)$, and $r=a\cos n\theta$ is a rose with $n$ petals ($n$ odd) or $2n$ petals ($n$ even).`,
          R`A complex number in **polar form** is $z=r(\cos\theta+i\sin\theta)$, with $r=|z|$.`,
          R`To multiply, multiply the moduli and add the angles. **De Moivre:** $z^n=r^n(\cos n\theta+i\sin n\theta)$.`,
          R`The $n$ $n$th roots of $z$ have modulus $\sqrt[n]r$ and are spaced $\frac{2\pi}n$ apart.`,
        ],
        approach: [
          R`To go from rectangular to polar, find $r$, then the angle with $\tan\theta=\frac yx$, and check the quadrant.`,
          R`To convert an equation, aim for $r^2$, $r\cos\theta$ and $r\sin\theta$. Multiplying both sides by $r$ often helps.`,
          R`For a high power of $a+bi$, convert to polar form, use De Moivre, and convert back.`,
          R`For roots, take one root by dividing the angle by $n$, then step round by $\frac{2\pi}n$.`,
        ],
        ex: [
          {
            q: R`Find $(1+i)^6$.`,
            s: [R`$|1+i|=\sqrt2$ and the angle is $\frac\pi4$.`, R`$(\sqrt2)^6=8$, with angle $\frac{6\pi}4=\frac{3\pi}2$.`, R`$8\left(\cos\frac{3\pi}2+i\sin\frac{3\pi}2\right)=-8i$.`],
            a: R`$-8i$`,
          },
          {
            q: R`Identify the curve $r=6\cos\theta$.`,
            s: [R`Multiply by $r$: $r^2=6r\cos\theta$, so $x^2+y^2=6x$.`, R`$(x-3)^2+y^2=9$.`],
            a: R`Circle, center $(3,0)$, radius $3$`,
          },
        ],
        traps: [
          R`$\tan^{-1}\frac yx$ can give the wrong quadrant when $x<0$.`,
          R`A negative $r$ means go backwards along the ray, not that the point is missing.`,
          R`$(a+bi)^n$ is not $a^n+(bi)^n$.`,
        ],
        fig: fig.plot({ x: [-4.5, 4.5], y: [-4.5, 4.5], equal: true, w: 250, step: [1, 1], nonum: true, par: [{ x: (t) => 4 * Math.cos(2 * t) * Math.cos(t), y: (t) => 4 * Math.cos(2 * t) * Math.sin(t), t: [0, 2 * PI] }] }),
        figcap: R`$r=4\cos2\theta$: $n=2$ is even, so there are $2n=4$ petals.`,
      },
      qs: [
        (r) => {
          const n = 2 * r.int(1, 6) * r.pick([1, 1, -1]), d = r.pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]);
          return { q: R`Convert the polar point $\left(${n},\,${piT(d, 180)}\right)$ to exact rectangular coordinates.`, a: [mulC(n, d), mulS(n, d)], labels: ["x", "y"], exact: true, v: [n * Math.cos(rad(d)), n * Math.sin(rad(d))].map((x) => Math.round(x * 1e9) / 1e9), hint: R`$x=r\cos\theta$, $y=r\sin\theta$.`, why: [R`$x=${n}\cos${piT(d, 180)}=${n}\left(${cosT(d)}\right)=${MQ.tex(mulC(n, d))}$.`, R`$y=${n}\sin${piT(d, 180)}=${n}\left(${sinT(d)}\right)=${MQ.tex(mulS(n, d))}$.`], whyfig: fig.plot({ x: [-14, 14], y: [-14, 14], equal: true, w: 220, pts: [[n * cosd(d), n * sind(d)]], segs: [[0, 0, n * cosd(d), n * sind(d)]] }) };
        },
        (r) => {
          const n = r.int(1, 6), k = r.int(0, 2), [bx, by, R2, t] = [[n, n, 2, 45], [n, n, 4, 60], [n, n, 4, 30]][k], d = [t, 180 - t, 180 + t, 360 - t][r.int(0, 3)], sx = Math.sign(cosd(d)), sy = Math.sign(sind(d)), q = R`\sqrt3`, C = [f.co(sx * n) === "" || f.co(sx * n) === "-" ? sx * n : sx * n, k === 1 ? f.co(sy * n) + q : sy * n]; if (k === 2) C[0] = f.co(sx * n) + q;
          const val = [sx * n * (k === 2 ? Math.sqrt(3) : 1), sy * n * (k === 1 ? Math.sqrt(3) : 1)];
          return { q: R`Write $(${C[0]},\,${C[1]})$ in polar form with $r>0$ and $0\le\theta<2\pi$.`, a: [k === 0 ? `${n}*sqrt(2)` : 2 * n, piA(d, 180)], labels: ["r", R`\theta`], exact: true, v: [Math.hypot(...val), (Math.atan2(val[1], val[0]) + 2 * PI) % (2 * PI)], hint: R`$r=\sqrt{x^2+y^2}$. Use the quadrant to choose $\theta$.`, why: [R`$r=\sqrt{${Math.round(val[0] ** 2)}+${Math.round(val[1] ** 2)}}=${k === 0 ? f.co(n) + R`\sqrt2` : 2 * n}$.`, R`$|\tan\theta|=${[1, R`\sqrt3`, R`\frac1{\sqrt3}`][k]}$, so the reference angle is $${piT(t, 180)}$.`, R`The point is in quadrant ${["I", "II", "III", "IV"][Math.floor(d / 90)]}, so $\theta=${piT(d, 180)}$.`], whyfig: fig.plot({ x: [-12, 12], y: [-12, 12], equal: true, w: 220, pts: [val], segs: [[0, 0, ...val]] }) };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-5, 5), k = r.int(0, 2), h = k === 1 ? 0 : a, v = k === 0 ? 0 : b, N = h * h + v * v, E = f.lc([2 * h, 2 * v], [R`\cos\theta`, R`\sin\theta`]);
          return { lv: 2, q: R`$r=${E}$ is a circle. Find its center $(h,k)$ and its exact radius $R$.`, a: [h, v, f.rootA(N)], labels: ["h", "k", "R"], exact: true, v: [0.3, 1.1, 2.4].every((t) => { const q = 2 * h * Math.cos(t) + 2 * v * Math.sin(t); return Math.abs(Math.hypot(q * Math.cos(t) - h, q * Math.sin(t) - v) - Math.sqrt(N)) < 1e-9; }), hint: R`Multiply both sides by $r$, then use $x=r\cos\theta$ and $y=r\sin\theta$.`, why: [R`$r^2=${f.lc([2 * h, 2 * v], [R`r\cos\theta`, R`r\sin\theta`])}$, so $x^2+y^2=${f.lc([2 * h, 2 * v], ["x", "y"])}$.`, R`Complete the square: $${X(h)}^2+${Y(v)}^2=${N}$.`, R`Center $(${h},${v})$, radius $${f.root(N)}$.`], whyfig: fig.plot({ x: [-13, 13], y: [-13, 13], equal: true, w: 230, par: [ell(h, v, Math.sqrt(N), Math.sqrt(N))], pts: [[h, v]] }) };
        },
        (r) => {
          const n = r.int(2, 7), a = r.int(2, 5), fn = r.pick(["sin", "cos"]), m = n % 2 ? n : 2 * n, g = (t) => a * Math[fn](n * t);
          return { q: R`How many petals does $r=${a}\${fn}${n}\theta$ have?`.replace("\\${fn}", "\\" + fn), a: m, v: (() => { const S = new Set(); for (let i = 0; i < 4 * n; i++) { const t = (fn === "cos" ? (i * PI) / n : PI / (2 * n) + (i * PI) / n), q = g(t); S.add(`${Math.round(q * Math.cos(t) * 1e4) + 0},${Math.round(q * Math.sin(t) * 1e4) + 0}`); } return S.size; })(), hint: R`The count depends on whether the number multiplying $\theta$ is even or odd.`, why: [R`Here $n=${n}$, which is ${n % 2 ? "odd" : "even"}.`, n % 2 ? R`For odd $n$ the negative values of $r$ retrace petals already drawn, leaving $${n}$.` : R`For even $n$ the negative values of $r$ draw new petals, giving $2\cdot${n}=${m}$.`], whyfig: fig.plot({ x: [-a - 0.5, a + 0.5], y: [-a - 0.5, a + 0.5], equal: true, w: 230, nonum: true, par: [{ x: (t) => g(t) * Math.cos(t), y: (t) => g(t) * Math.sin(t), t: [0, 2 * PI] }] }) };
        },
        (r) => {
          const p = r.int(2, 6), q = r.int(2, 5), dv = r.bool(), a = r.int(1, 11) * 15, b = r.int(1, 8) * 15, M = dv ? p * q : p, m = dv ? p : p * q, t = f.mod(dv ? a - b : a + b, 360), w = dv ? a - b : a + b;
          const C = (d) => R`\left(\cos${piT(d, 180)}+i\sin${piT(d, 180)}\right)`;
          return { q: R`$z=${M}${C(a)}$ and $w=${q}${C(b)}$. Find the modulus and the angle in $[0,2\pi)$ of $${dv ? R`\frac zw` : "zw"}$.`, a: [m, piA(t, 180)], labels: ["r", R`\theta`], v: (() => { const z = [M * cosd(a), M * sind(a)], y = [q * cosd(b), q * sind(b)], u = dv ? [(z[0] * y[0] + z[1] * y[1]) / (q * q), (z[1] * y[0] - z[0] * y[1]) / (q * q)] : [z[0] * y[0] - z[1] * y[1], z[0] * y[1] + z[1] * y[0]]; return Math.abs(u[0] - m * cosd(t)) < 1e-9 && Math.abs(u[1] - m * sind(t)) < 1e-9; })(), hint: dv ? R`Divide the moduli and subtract the angles.` : R`Multiply the moduli and add the angles.`, why: [dv ? R`Modulus: $\frac{${M}}{${q}}=${m}$.` : R`Modulus: $${M}\cdot${q}=${m}$.`, R`Angle: $${piT(a, 180)}${dv ? "-" : "+"}${piT(b, 180)}=${piT(w, 180)}$${w !== t ? R`, the same direction as $${piT(t, 180)}$` : ""}.`] };
        },
        (r) => {
          const c = r.pick([[1, 1, 2, 45, "1+i"], [1, -1, 2, 315, "1-i"], [-1, 1, 2, 135, "-1+i"], [1, 3, 4, 60, R`1+\sqrt3\,i`], [3, 1, 4, 30, R`\sqrt3+i`], [-1, 3, 4, 120, R`-1+\sqrt3\,i`], [3, -1, 4, 330, R`\sqrt3-i`]]), e = c[2] === 2, n = e ? 2 * r.int(2, 6) : 3 * r.int(1, 2), M = e ? 2 ** (n / 2) : 2 ** n, t = f.mod(c[3] * n, 360);
          if (t % 90) return { lv: 3, q: R`Write $(1+i)^8$ in the form $a+bi$.`, a: 16, v: 16, hint: R`Use polar form.`, why: [R`$1+i$ has modulus $\sqrt2$ and angle $\frac\pi4$.`, R`$(\sqrt2)^8=16$ and the angle is $2\pi$, so the result is $16$.`] };
          const A = [String(M), M + "*i", "-" + M, `-${M}*i`][t / 90], z0 = [c[2] === 2 ? c[0] : Math.sign(c[0]) * Math.sqrt(Math.abs(c[0])), c[2] === 2 ? c[1] : Math.sign(c[1]) * Math.sqrt(Math.abs(c[1]))];
          let w = [1, 0]; for (let i = 0; i < n; i++) w = [w[0] * z0[0] - w[1] * z0[1], w[0] * z0[1] + w[1] * z0[0]];
          return { lv: 3, q: R`Write $(${c[4]})^{${n}}$ in the form $a+bi$.`, a: A, v: Math.abs(w[0] - M * cosd(t)) < 1e-6 && Math.abs(w[1] - M * sind(t)) < 1e-6, hint: R`Convert to polar form and use De Moivre's theorem.`, why: [R`$${c[4]}$ has modulus $${e ? R`\sqrt2` : 2}$ and angle $${piT(c[3], 180)}$.`, R`The power has modulus $${e ? R`(\sqrt2)^{${n}}` : `2^{${n}}`}=${M}$ and angle $${n}\cdot${piT(c[3], 180)}=${piT(c[3] * n, 180)}$, coterminal with $${piT(t, 180)}$.`, R`$${M}\left(\cos${t ? piT(t, 180) : " 0"}+i\sin${t ? piT(t, 180) : " 0"}\right)=${MQ.tex(A)}$.`] };
        },
        (r) => {
          const n = r.pick([3, 4, 5, 6]), m = r.int(1, n > 4 ? 2 : 3), j = r.int(0, 3), th = j * 90, M = m ** n, Z = [String(M), M === 1 ? "i" : M + "i", "-" + M, M === 1 ? "-i" : "-" + M + "i"][j], S = Array.from({ length: n }, (_, i) => [th + 360 * i, 180 * n]);
          return { lv: 3, q: R`The $${n}$ complex solutions of $z^${n}=${Z}$ have the same modulus. Find it, and find the **smallest positive** angle among the solutions.`, a: [m, j ? piA(th, 180 * n) : piA(2, n)], labels: ["|z|", R`\theta`], v: (() => { for (let k = 1; k < 4000; k++) { const t = (k * PI) / (2 * n), re = M * Math.cos(n * t), im = M * Math.sin(n * t); if (Math.abs(re - M * cosd(th)) < 1e-9 && Math.abs(im - M * sind(th)) < 1e-9) return [M ** (1 / n), t]; } return false; })(), hint: R`Write the right side in polar form. The angles of the solutions are $\frac{\theta+2\pi k}{${n}}$.`, why: [R`$${Z}$ has modulus $${M}$ and angle $${piT(th, 180)}$.`, R`So $|z|=\sqrt[${n}]{${M}}=${m}$, and the angles are $\frac{${j ? piT(th, 180) + "+" : ""}2\pi k}{${n}}$.`, j ? R`$k=0$ gives the smallest positive one, $${piT(th, 180 * n)}$.` : R`$k=0$ gives angle $0$, so the smallest positive one is $${piT(2, n)}$ from $k=1$.`], whyfig: fig.plot({ x: [-m * 1.4, m * 1.4], y: [-m * 1.4, m * 1.4], equal: true, w: 220, par: [ell(0, 0, m, m, { c: 0, dash: true })], pts: S.map(([p, q]) => [m * Math.cos((p * PI) / q), m * Math.sin((p * PI) / q)]) }) };
        },
        (r) => {
          const n = r.int(2, 6), q = r.pick([3, 4, 6]), p = r.pick([1, q - 1].concat(q === 6 ? [5] : [])), N = (a, b) => R`$\left(${a},\,${piT(b, q)}\right)$`, T = [[N(n, p + 2 * q), true], [N(-n, p + q), true], [N(n, p - 2 * q), true], [N(-n, p - q), true]], F = [[N(-n, p), false], [N(n, p + q), false], [N(n, -p), false]], T2 = r.sample(T, 2), F2 = r.sample(F, 2);
          return { lv: 2, q: R`Which are the same point as the polar point ${N(n, p)}?`, multi: [...T2, ...F2], hint: R`Adding $2\pi$ changes nothing. Changing the sign of $r$ needs a half turn to make up for it.`, why: [R`$(r,\theta)$ is the same point as $(r,\theta\pm2\pi)$ and $(-r,\theta\pm\pi)$.`, R`That gives ${T2.map((t) => t[0]).join(" and ")}.`, R`The others are the opposite point or a reflection in the $x$-axis.`] };
        },
      ],
    },

    matrices: {
      guide: {
        ideas: [
          R`Add matrices and multiply by numbers entry by entry. In the **product** $AB$, entry $(i,j)$ is row $i$ of $A$ times column $j$ of $B$, so $A$ needs as many columns as $B$ has rows.`,
          R`In general $AB\ne BA$.`,
          R`$\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc$. If it isn't $0$, the inverse is $\dfrac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$.`,
          R`A linear system is $AX=B$. If $\det A\ne0$ it has exactly one solution, $X=A^{-1}B$. If $\det A=0$ it has none or infinitely many.`,
          R`**Partial fractions** split a rational expression into simpler ones by matching coefficients, which is a linear system.`,
        ],
        approach: [
          R`Check the sizes before multiplying: $(m\times n)(n\times p)$ gives $m\times p$.`,
          R`For a $3\times3$ determinant, expand along a row with signs $+,-,+$.`,
          R`To solve a system, eliminate one variable at a time until the last equation has one unknown, then substitute back.`,
          R`For partial fractions with distinct linear factors, clear denominators and plug in the roots.`,
        ],
        ex: [
          {
            q: R`Solve $\begin{cases}2x+3y=8\\x-y=-1\end{cases}$ with an inverse.`,
            s: [R`$A=\begin{pmatrix}2&3\\1&-1\end{pmatrix}$, $\det A=-5$, $A^{-1}=-\frac15\begin{pmatrix}-1&-3\\-1&2\end{pmatrix}$.`, R`$A^{-1}\begin{pmatrix}8\\-1\end{pmatrix}=-\frac15\begin{pmatrix}-5\\-10\end{pmatrix}=\begin{pmatrix}1\\2\end{pmatrix}$.`],
            a: R`$x=1$, $y=2$`,
          },
          {
            q: R`Split $\frac{5x-1}{(x-2)(x+1)}$ into partial fractions.`,
            s: [R`$5x-1=A(x+1)+B(x-2)$.`, R`$x=2$: $9=3A$, so $A=3$. $x=-1$: $-6=-3B$, so $B=2$.`],
            a: R`$\frac3{x-2}+\frac2{x+1}$`,
          },
        ],
        traps: [
          R`Matrix products are not entry-by-entry.`,
          R`In the $2\times2$ inverse, swap $a$ and $d$, change the signs of $b$ and $c$. Doing it the other way round is a common slip.`,
          R`$(A+B)^2=A^2+AB+BA+B^2$, which is not $A^2+2AB+B^2$ in general.`,
        ],
      },
      qs: [
        (r) => {
          const M = () => [[r.int(-5, 5), r.int(-5, 5)], [r.int(-5, 5), r.int(-5, 5)]], A = M(), B = M(), a = r.int(2, 4), b = r.pick([-3, -2, -1, 2]), C = A.map((u, i) => u.map((x, j) => a * x + b * B[i][j]));
          return { q: R`$A=${f.mat(A)}$ and $B=${f.mat(B)}$. Find $${a}A${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}B$.`, mat: C, v: f.mmul([[a, 0, b, 0], [0, a, 0, b]], [...A, ...B]), hint: R`Work entry by entry.`, why: [R`$${a}A=${f.mat(A.map((u) => u.map((x) => a * x)))}$ and $${b === -1 ? "-" : b}B=${f.mat(B.map((u) => u.map((x) => b * x)))}$.`.replace("-B", "-B"), R`Add matching entries: $${f.mat(C)}$.`] };
        },
        (r) => {
          const A = [[r.nz(-4, 4), r.int(-4, 4)], [r.int(-4, 4), r.nz(-4, 4)]], B = [[r.nz(-4, 4), r.int(-4, 4)], [r.int(-4, 4), r.nz(-4, 4)]], C = f.mmul(A, B);
          const e = (i, j) => `${f.par(A[i][0])}(${B[0][j]})+${f.par(A[i][1])}(${B[1][j]})=${C[i][j]}`;
          return { q: R`Find $AB$ for $A=${f.mat(A)}$, $B=${f.mat(B)}$.`, mat: C, v: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => A[i][0] * B[0][j] + A[i][1] * B[1][j]), hint: R`Each entry is a row of $A$ times a column of $B$.`, why: [R`Row 1: $${e(0, 0)}$ and $${e(0, 1)}$.`, R`Row 2: $${e(1, 0)}$ and $${e(1, 1)}$.`, R`$AB=${f.mat(C)}$.`] };
        },
        (r) => {
          const three = r.bool(), m = three ? [0, 1, 2].map(() => [r.int(-3, 4), r.int(-3, 4), r.int(-3, 4)]) : [[r.nz(-7, 7), r.nz(-7, 7)], [r.nz(-7, 7), r.nz(-7, 7)]], D = f.det(m);
          if (!three) return { q: R`Find $\det${f.mat(m)}$.`, a: D, v: m[0][0] * m[1][1] - m[0][1] * m[1][0], hint: R`$ad-bc$.`, why: [R`$ad-bc=${f.par(m[0][0])}(${m[1][1]})-${f.par(m[0][1])}(${m[1][0]})$.`, R`$=${m[0][0] * m[1][1]}-${f.par(m[0][1] * m[1][0])}=${D}$.`] };
          const [[a, b, c], [d, e, g], [h, i, k]] = m, M1 = e * k - g * i, M2 = d * k - g * h, M3 = d * i - e * h;
          return { lv: 2, q: R`Find $\det${f.mat(m)}$.`, a: D, v: a * e * k + b * g * h + c * d * i - c * e * h - b * d * k - a * g * i, hint: R`Expand along the first row with signs $+,-,+$.`, why: [R`The $2\times2$ minors for the first row are $${M1}$, $${M2}$ and $${M3}$.`, R`$\det=${f.par(a)}(${M1})-${f.par(b)}(${M2})+${f.par(c)}(${M3})$.`, R`$=${a * M1}-${f.par(b * M2)}+${f.par(c * M3)}=${D}$.`] };
        },
        (r) => {
          let m, D; do { m = [[r.nz(-5, 6), r.nz(-5, 6)], [r.nz(-5, 6), r.nz(-5, 6)]]; D = f.det(m); } while (D === 0 || Math.abs(D) > 12); const [[a, b], [c, d]] = m, adj = [[d, -b], [-c, a]];
          return { lv: 2, q: R`Find the inverse of $${f.mat(m)}$.`, mat: adj.map((u) => u.map((x) => f.fr(x, D))), v: (() => { const I = f.mmul(m, adj.map((u) => u.map((x) => x / D))); return [0, 1].every((i) => [0, 1].every((j) => Math.abs(I[i][j] - (i === j ? 1 : 0)) < 1e-9)); })(), hint: R`$\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$.`, why: [R`$\det=${f.par(a)}(${d})-${f.par(b)}(${c})=${D}$.`, R`Swap the diagonal entries and change the signs of the other two: $${f.mat(adj)}$.`, R`Divide by $${D}$: $${f.mat(adj.map((u) => u.map((x) => f.frac(x, D))))}$.`] };
        },
        (r) => {
          const s = [r.nz(-3, 4), r.nz(-3, 4), r.nz(-3, 4)]; let m; do { m = [[1, r.nz(-2, 2), r.nz(-2, 2)], [r.pick([2, -1, 3]), r.nz(-3, 3), r.nz(-2, 2)], [r.pick([1, 2, -2]), r.nz(-2, 3), r.nz(-3, 3)]]; } while (f.det(m) === 0); const B = m.map((u) => u[0] * s[0] + u[1] * s[1] + u[2] * s[2]), D = f.det(m), N = ["x", "y", "z"];
          const el = (i) => { const q = m[i][0]; return [m[i].map((x, j) => x - q * m[0][j]), B[i] - q * B[0], q]; }, [r2, b2, q2] = el(1), [r3, b3, q3] = el(2), L = (u) => f.lc(u, N);
          const cr = (j) => f.det(m.map((u, i) => u.map((x, k) => (k === j ? B[i] : x)))) / D;
          return { lv: 3, q: R`Solve $\begin{cases}${m.map((u, i) => `${L(u)}=${B[i]}`).join(R`\\`)}\end{cases}$`, a: s, labels: N, v: [cr(0), cr(1), cr(2)], hint: R`Use the first equation to eliminate $x$ from the other two.`, why: [R`Subtract $${q2}$ times equation 1 from equation 2: $${L(r2)}=${b2}$.`, R`Subtract $${q3}$ times equation 1 from equation 3: $${L(r3)}=${b3}$.`, R`These two equations give $y=${s[1]}$ and $z=${s[2]}$.`, R`Back in equation 1: $x=${B[0]}-${f.par(m[0][1])}(${s[1]})-${f.par(m[0][2])}(${s[2]})=${s[0]}$.`] };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), k = r.pick([2, 3, -1, -2]), e = r.nz(-7, 7), con = r.bool(), d = r.nz(1, 4), K = k * b;
          return { lv: 2, q: R`For what value of $k$ does $\begin{cases}${f.lc([a, b], ["x", "y"])}=${e}\\${f.co(k * a)}x+ky=${con ? k * e : k * e + d}\end{cases}$ **not** have exactly one solution? How many solutions does it have then?`, mc: [R`$k=${K}$, ${con ? "infinitely many solutions" : "no solution"}`, R`$k=${K}$, ${con ? "no solution" : "infinitely many solutions"}`, R`$k=${-K}$, ${con ? "infinitely many solutions" : "no solution"}`, R`$k=${-K}$, ${con ? "no solution" : "infinitely many solutions"}`], hint: R`Set the determinant of the coefficients to $0$.`, why: [R`$\det=${a}k-${f.par(b)}(${k * a})=0$ gives $k=${K}$.`, R`Then the left side of equation 2 is $${k}$ times the left side of equation 1, and $${k}\cdot${f.par(e)}=${k * e}$.`, con ? R`The right side matches, so the equations describe the same line: infinitely many solutions.` : R`The right side is $${k * e + d}$, not $${k * e}$, so the lines are parallel: no solution.`] };
        },
        (r) => {
          const [p, q] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 2), A = r.nz(-6, 6), B = r.nz(-6, 6), N = [A + B, -A * q - B * p];
          const n = N[0] === 0 && N[1] === 0 ? null : f.poly(N);
          return { lv: 2, q: R`$\dfrac{${n}}{(x${f.sg(-p)})(x${f.sg(-q)})}=\dfrac{A}{x${f.sg(-p)}}+\dfrac{B}{x${f.sg(-q)}}$. Find $A$ and $B$.`, a: [A, B], labels: ["A", "B"], v: [f.polyV(N, p) / (p - q), f.polyV(N, q) / (q - p)], hint: R`Multiply through by $(x${f.sg(-p)})(x${f.sg(-q)})$, then put in $x=${p}$ and $x=${q}$.`, why: [R`$${n}=A(x${f.sg(-q)})+B(x${f.sg(-p)})$.`, R`$x=${p}$: $${f.polyV(N, p)}=${f.co(p - q)}A$, so $A=${A}$.`, R`$x=${q}$: $${f.polyV(N, q)}=${f.co(q - p)}B$, so $B=${B}$.`] };
        },
        {
          lv: 2, q: R`$A$ and $B$ are invertible $2\times2$ matrices. Which statements are always true?`, multi: [[R`$\det(AB)=\det(BA)$`, true], [R`$(AB)^{-1}=B^{-1}A^{-1}$`, true], [R`$AB=BA$`, false], [R`$A+B$ is invertible`, false], [R`$(A-B)(A+B)=A^2-B^2$`, false]],
          hint: R`Which of these secretly need $AB=BA$? Try $B=-A$ as well.`, why: [R`$\det(AB)=\det A\det B$, and numbers can be reordered, so $\det(AB)=\det(BA)$.`, R`$(AB)(B^{-1}A^{-1})=AIA^{-1}=I$, which confirms the inverse in reversed order.`, R`Products usually don't commute, and $(A-B)(A+B)=A^2+AB-BA-B^2$. With $B=-A$, $A+B$ is the zero matrix.`],
        },
      ],
    },

    limitsintro: {
      guide: {
        ideas: [
          R`$\displaystyle\lim_{x\to a}f(x)=L$ means $f(x)$ gets as close as you like to $L$ when $x$ is close enough to $a$, from both sides. The value $f(a)$ is irrelevant.`,
          R`**One-sided limits:** $x\to a^-$ comes from the left, $x\to a^+$ from the right. The limit exists only if both exist and are equal.`,
          R`Polynomials, and other functions unbroken at $a$, satisfy $\displaystyle\lim_{x\to a}f(x)=f(a)$.`,
          R`The slope of the curve at $a$ is the limit of slopes of secant lines: $\displaystyle\lim_{h\to0}\frac{f(a+h)-f(a)}h$.`,
        ],
        approach: [
          R`From a graph: follow the curve toward $x=a$ from each side and read the height being approached, ignoring any dot at $a$.`,
          R`From a formula: substitute first. If you get a number, you are done.`,
          R`If you get $\frac00$, simplify by factoring or using a conjugate, then substitute.`,
          R`For $x\to\infty$, divide the top and bottom by the highest power in the denominator.`,
        ],
        ex: [
          {
            q: R`Find $\displaystyle\lim_{x\to2}\frac{x^2-4}{x-2}$.`,
            s: [R`Substituting gives $\frac00$, so simplify: $\frac{(x-2)(x+2)}{x-2}=x+2$ for $x\ne2$.`, R`As $x\to2$ this approaches $4$.`],
            a: R`$4$`,
          },
          {
            q: R`Find the slope of $y=x^2$ at $x=3$.`,
            s: [R`$\frac{(3+h)^2-9}h=\frac{6h+h^2}h=6+h$.`, R`As $h\to0$ this approaches $6$.`],
            a: R`$6$`,
          },
        ],
        traps: [
          R`A limit can exist where the function is undefined, and can differ from $f(a)$ where it is defined.`,
          R`$\frac00$ doesn't mean the limit is $0$, $1$ or nonexistent. It means simplify.`,
          R`$\frac{\text{nonzero}}0$ signals a vertical asymptote. Check the sign on each side.`,
        ],
        fig: fig.plot({ x: [-1, 5], y: [-1, 6], step: [1, 1], fns: [{ f: (x) => 0.5 * x + 2, to: 2 }, { f: (x) => 5 - x, from: 2, c: 1 }], pts: [[2, 3, "", { open: true, c: 1 }], [2, 1, "f(2) = 1", { c: 2, dx: 32, dy: 0 }]] }),
        figcap: R`Both sides approach height $3$, so $\displaystyle\lim_{x\to2}f(x)=3$ even though $f(2)=1$.`,
      },
      qs: [
        (r) => {
          const a = r.int(-2, 2), L = r.int(0, 4), M = r.pick([0, 1, 2, 3, 4].filter((x) => x !== L)), v = r.pick([L, M, 5]), k = r.int(0, 3), m = r.pick([-0.5, 0.5, 1]), n = r.pick([-0.5, 0.5, -1]), jump = k !== 3, M2 = jump ? M : L, val = jump ? v : r.pick([0, 1, 2, 3, 4, 5].filter((x) => x !== L));
          const Q = [[R`\displaystyle\lim_{x\to ${a}^-}f(x)`, L], [R`\displaystyle\lim_{x\to ${a}^+}f(x)`, M2], [R`\displaystyle\lim_{x\to ${a}}f(x)`, "DNE"], [R`\displaystyle\lim_{x\to ${a}}f(x)`, L]][k], F = (x) => (x < a ? L + m * (x - a) : M2 + n * (x - a));
          return { q: R`Use the graph to find $${Q[0]}$. (Enter DNE if it does not exist.)`, a: Q[1], v: k === 2 ? Math.abs(F(a - 1e-9) - F(a + 1e-9)) > 0.5 : F(a + (k === 1 ? 1 : -1) * 1e-9), fig: fig.plot({ x: [a - 4, a + 4], y: [-3, 7], step: [1, 1], fns: [{ f: (x) => L + m * (x - a), to: a, c: 1 }, { f: (x) => M2 + n * (x - a), from: a, c: 1 }], pts: [...(val === L ? [] : [[a, L, "", { open: true, c: 1 }]]), ...(M2 === L || val === M2 ? [] : [[a, M2, "", { open: true, c: 1 }]]), [a, val, "", { c: 1 }]] }), hint: R`Follow the curve toward $x=${a}$${k === 0 ? " from the left" : k === 1 ? " from the right" : " from both sides"}. Ignore the filled dot.`, why: k === 0 ? [R`Coming from the left, the curve heads to height $${L}$.`, R`The filled dot shows $f(${a})=${val}$, which plays no part in the limit, so the answer is $${L}$.`] : k === 1 ? [R`Coming from the right, the curve heads to height $${M2}$.`, R`The left side and the value $f(${a})=${val}$ play no part, so the answer is $${M2}$.`] : k === 2 ? [R`From the left the height approaches $${L}$. From the right it approaches $${M2}$.`, R`They disagree, so the two-sided limit does not exist.`] : [R`From both sides the curve heads to height $${L}$.`, R`The limit is $${L}$, even though $f(${a})=${val}$.`] };
        },
        (r) => {
          const a = r.int(1, 4), b = r.nz(-5, 5), g = (x) => x + a + b, F = (x) => ((x - a) * (x + b)) / (x - a), L = a + b, T = [-0.1, -0.01, -0.001, 0.001, 0.01, 0.1], k = r.pick([2, 3, 4]), c = r.nz(-3, 3), H = (d) => L + k * d + c * d * d, X0 = [a - 0.01, a - 0.001, a, a + 0.001, a + 0.01];
          return { q: R`The table shows values of $f$ near $x=${a}$. What does $\displaystyle\lim_{x\to ${a}}f(x)$ appear to be?${f.table(["x", ...X0.map((x) => f.num(x, 3))], [["f(x)", ...X0.map((x) => (x === a ? R`\text{none}` : H(x - a).toFixed(4)))]])}`, a: L, v: Math.round((H(-1e-6) + H(1e-6)) / 2), hint: R`What single number are the values closing in on from both sides?`, why: [R`From the left the values climb toward $${L}$: $${H(-0.01).toFixed(4)}$, then $${H(-0.001).toFixed(4)}$.`, R`From the right they come down toward $${L}$: $${H(0.01).toFixed(4)}$, then $${H(0.001).toFixed(4)}$.`, R`It doesn't matter that $f(${a})$ is undefined. The limit appears to be $${L}$.`] };
        },
        (r) => {
          const a = r.nz(-4, 4), p = r.pick([1, 2, 3, -1, -2]), q = r.nz(-5, 5), c = r.nz(-6, 6); let d = r.nz(-6, 6); if (a + d === 0) d += 1; const N = p * a * a + q * a + c, D = a + d;
          const dd = d === 0 ? 1 : d, D2 = a + dd;
          if (D2 === 0) return { q: R`Evaluate $\displaystyle\lim_{x\to ${a}}(${f.poly([p, q, c])})$.`, a: N, v: f.polyV([p, q, c], a), hint: R`Substitute.`, why: [R`Polynomials are continuous, so substitute $x=${a}$.`, R`$${p * a * a}${f.sg(q * a)}${f.sg(c)}=${N}$.`] };
          return { q: R`Evaluate $\displaystyle\lim_{x\to ${a}}\frac{${f.poly([p, q, c])}}{${f.poly([1, dd])}}$.`, a: f.fr(N, D2), v: (f.polyV([p, q, c], a + 1e-5) / (a + 1e-5 + dd) + f.polyV([p, q, c], a - 1e-5) / (a - 1e-5 + dd)) / 2, hint: R`Is the denominator zero at $x=${a}$?`, why: [R`At $x=${a}$ the denominator is $${a}${f.sg(dd)}=${D2}\ne0$, so substitute.`, R`Numerator: $${p * a * a}${f.sg(q * a)}${f.sg(c)}=${N}$.`, R`The limit is $${N === 0 ? 0 : f.frac(N, D2)}$.`] };
        },
        (r) => {
          const [a, b, c] = r.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 3), N = f.polyMul([1, -a], [1, -b]), D = f.polyMul([1, -a], [1, -c]), g = (x) => f.polyV(N, x) / f.polyV(D, x);
          return { lv: 2, q: R`Evaluate $\displaystyle\lim_{x\to ${a}}\frac{${f.poly(N)}}{${f.poly(D)}}$.`, a: f.fr(a - b, a - c), v: (g(a + 1e-4) + g(a - 1e-4)) / 2, hint: R`Substituting gives $\frac00$, so $${f.poly([1, -a])}$ is a factor of both.`, why: [R`Substituting gives $\frac00$, so factor: $\frac{(${f.poly([1, -a])})(${f.poly([1, -b])})}{(${f.poly([1, -a])})(${f.poly([1, -c])})}$.`, R`Cancel $${f.poly([1, -a])}$, leaving $\frac{${f.poly([1, -b])}}{${f.poly([1, -c])}}$.`, R`At $x=${a}$: $\frac{${a - b}}{${a - c}}${f.gcd(a - b, a - c) > 1 || a - c < 0 || Math.abs(a - c) === 1 ? "=" + f.frac(a - b, a - c) : ""}$.`] };
        },
        (r) => {
          const k = r.int(0, 2), a = r.nz(-8, 8), b = r.int(2, 6), c = r.nz(-9, 9), d = r.nz(-9, 9), T = [[a, c, d], [a, c], [a, c, 0, d]][k], B = [b, d, r.int(1, 9)], A = k === 0 ? f.fr(a, b) : k === 1 ? "0" : a > 0 ? "inf" : "-inf", big = f.polyV(T, 1e8) / f.polyV(B, 1e8);
          return { lv: 2, q: R`Evaluate $\displaystyle\lim_{x\to\infty}\frac{${f.poly(T)}}{${f.poly(B)}}$. (Type inf or -inf if it is infinite.)`, a: A, v: k === 2 ? (a > 0 ? big > 1e5 : big < -1e5) : Math.abs(big - (k ? 0 : a / b)) < 1e-5, hint: R`Divide the top and bottom by $x^2$.`, why: [R`Divide everything by $x^2$. Terms like $\frac{${Math.abs(c)}}{x}$ go to $0$.`, [R`What is left is $${f.frac(a, b)}$.`, R`The top goes to $0$ and the bottom goes to $${b}$, so the limit is $0$.`, R`The bottom goes to $${b}$ while the top behaves like $${f.co(a)}x$, so the limit is $${a > 0 ? "" : "-"}\infty$.`][k]] };
        },
        (r) => {
          const a = r.nz(-4, 4), m = r.pick([-2, -1, 1, 2, 3]), b = r.nz(-5, 5), p = r.pick([1, -1, 2]), L = m * a + b, same = r.bool(), gap = same ? 0 : r.nz(-4, 4), c = L + gap - p * a * a, M = p * a * a + c;
          return { lv: 2, q: R`$f(x)=\begin{cases}${f.poly([m, b])}&x<${a}\\${f.poly([p, 0, c])}&x\ge ${a}\end{cases}$. Find $\displaystyle\lim_{x\to ${a}}f(x)$. (Enter DNE if it does not exist.)`, a: same ? L : "DNE", v: same ? m * (a - 1e-9) + b : Math.abs(m * (a - 1e-9) + b - p * (a + 1e-9) ** 2 - c) > 0.5, hint: R`Find the limit from each side with the formula that applies there.`, why: [R`From the left: $${f.co(m)}(${a})${f.sg(b)}=${L}$.`, R`From the right: $${p === 1 ? "" : p === -1 ? "-" : p}(${a})^2${tail(c)}=${M}$.`, same ? R`They agree, so the limit is $${L}$.` : R`They disagree, so the limit does not exist.`] };
        },
        (r) => {
          const p = r.pick([1, 2, 3, -1, -2]), q = r.nz(-6, 6), a = r.int(-3, 4), F = (x) => p * x * x + q * x, S = 2 * p * a + q, c = r.nz(-5, 5);
          const P0 = p * a * a + q * a + c, G = (x) => F(x) + c;
          return { lv: 3, q: R`For $f(x)=${f.poly([p, q, c])}$, evaluate $\displaystyle\lim_{h\to0}\frac{f(${a}+h)-f(${a})}{h}$, the slope of the curve at $x=${a}$.`, a: S, v: num.d(G, a), hint: R`Expand $f(${a}+h)$. Everything without an $h$ cancels.`, fig: fig.plot({ x: [a - 4, a + 4], y: [P0 - 12, P0 + 12], fns: [{ f: G }, { f: (x) => P0 + S * (x - a), dash: true }], pts: [[a, P0]] }), why: [R`$f(${a}+h)=${f.lc([p, S, P0], ["h^2", "h", ""])}$ and $f(${a})=${P0}$.`, R`The quotient is $\frac{${f.lc([p, S], ["h^2", "h"])}}{h}=${f.lc([p, S], ["h", ""])}$.`, R`As $h\to0$ it approaches $${S}$.`] };
        },
        (r) => {
          const n = r.int(2, 6), c = r.int(1, 12), k = r.bool(), N = n * n - c;
          return { lv: 3, q: k ? R`Evaluate $\displaystyle\lim_{x\to ${N}}\frac{\sqrt{x+${c}}-${n}}{x${N ? f.sg(-N) : ""}}$.` : R`Evaluate $\displaystyle\lim_{x\to ${n * n}}\frac{x-${n * n}}{\sqrt x-${n}}$.`, a: k ? f.fr(1, 2 * n) : 2 * n, v: k ? num.d((x) => Math.sqrt(x + c), N) : (() => { const g = (x) => (x - n * n) / (Math.sqrt(x) - n); return (g(n * n + 1e-3) + g(n * n - 1e-3)) / 2; })(), hint: k ? R`Multiply by the conjugate $\sqrt{x+${c}}+${n}$.` : R`Factor the top as a difference of squares: $x-${n * n}=(\sqrt x-${n})(\sqrt x+${n})$.`, why: k ? [R`Multiply the top and bottom by $\sqrt{x+${c}}+${n}$. The top becomes $x+${c}-${n * n}=x${N ? f.sg(-N) : ""}$.`, R`Cancel it, leaving $\frac1{\sqrt{x+${c}}+${n}}$.`, R`At $x=${N}$: $\frac1{${n}+${n}}=\frac1{${2 * n}}$.`] : [R`$\frac{(\sqrt x-${n})(\sqrt x+${n})}{\sqrt x-${n}}=\sqrt x+${n}$ for $x\ne${n * n}$.`, R`At $x=${n * n}$: $${n}+${n}=${2 * n}$.`] };
        },
      ],
    },
  });
})();
