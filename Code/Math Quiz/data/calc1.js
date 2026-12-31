/* Calculus I */
(function () {
  const { f, fig, num } = MQ, R = String.raw, T = MQ.tex, V = MQ.val;
  const near = (a, b, t = 1e-5) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const st = (c, v) => (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
  const shape = (o) => fig.shape({ ...o, hide: Object.keys(o.pts) });

  MQ.add("calc1", {
    limits: {
      guide: {
        ideas: [
          R`$\displaystyle\lim_{x\to a} f(x)=L$ means $f(x)$ gets as close to $L$ as you like once $x$ is close enough to $a$. The value $f(a)$ itself plays no part.`,
          R`A two-sided limit exists only when the left and right limits both exist and agree.`,
          R`$f$ is **continuous** at $a$ when $\displaystyle\lim_{x\to a}f(x)=f(a)$. Polynomials, roots, exponentials, logs and trig functions are continuous wherever they are defined.`,
          R`Two limits to know by heart: $\displaystyle\lim_{x\to0}\frac{\sin x}{x}=1$ and $\displaystyle\lim_{x\to0}\frac{1-\cos x}{x}=0$.`,
        ],
        approach: [
          R`Substitute $x=a$. If you get a number, that is the limit.`,
          R`If you get $\frac00$, rewrite: factor and cancel, multiply by a conjugate, or use $\frac{\sin x}{x}\to1$.`,
          R`If you get $\frac{\text{nonzero}}{0}$, check the sign on each side. The limit is $\pm\infty$ or does not exist.`,
          R`As $x\to\infty$, divide top and bottom by the highest power of $x$ in the denominator.`,
        ],
        ex: {
          q: R`Find $\displaystyle\lim_{x\to3}\frac{x^2-9}{x-3}$.`,
          s: [R`Substituting gives $\frac00$, so something cancels.`, R`Factor: $\frac{(x-3)(x+3)}{x-3}=x+3$ for $x\ne3$.`, R`Now substitute: $3+3=6$.`],
          a: R`$6$`,
        },
        traps: [
          R`$\frac00$ is not an answer. It only says there is more work to do.`,
          R`A hole in the graph doesn't stop the limit existing. A jump does.`,
          R`$\sqrt{x^2}=|x|$, so watch the sign when $x\to-\infty$.`,
        ],
        fig: fig.plot({ x: [-1, 5], y: [-1, 9], fns: [{ f: (x) => x + 3, label: "y = (x²−9)/(x−3)", at: 1.2 }], pts: [[3, 6, "limit 6", { open: true, dx: 34, dy: 8 }]] }),
        figcap: R`The function is undefined at $x=3$, yet the limit there is $6$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-6, 6), b = r.nz(-6, 6);
          return {
            q: R`Evaluate $\displaystyle\lim_{x\to ${a}}\frac{${f.poly([1, b - a, -a * b])}}{${f.poly([1, -a])}}$.`,
            a: a + b, v: ((x) => (x * x + (b - a) * x - a * b) / (x - a))(a + 1e-7),
            hint: R`Substituting gives $\frac00$. Factor the numerator.`,
            why: [R`Substituting $x=${a}$ gives $\frac00$, so factor.`, R`$${f.poly([1, b - a, -a * b])}=(${f.poly([1, -a])})(${f.poly([1, b])})$, and the first factor cancels.`, R`What's left is $${f.poly([1, b])}$, which at $x=${a}$ equals $${a + b}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 9), q = r.int(2, 9);
          return {
            q: R`Evaluate $\displaystyle\lim_{x\to0}\frac{\sin(${p}x)}{${q}x}$.`, a: f.fr(p, q), v: Math.sin(p * 1e-5) / (q * 1e-5),
            why: [R`Use $\frac{\sin u}{u}\to1$ with $u=${p}x$.`, R`$\frac{\sin ${p}x}{${q}x}=\frac{${p}}{${q}}\cdot\frac{\sin ${p}x}{${p}x}\to ${f.frac(p, q)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-9, 9), b = r.int(2, 7), d = r.nz(-9, 9);
          return {
            q: R`Evaluate $\displaystyle\lim_{x\to\infty}\frac{${f.poly([a, 0, d])}}{${f.poly([b, r.nz(-5, 5), 1])}}$.`, a: f.fr(a, b),
            why: [R`Divide top and bottom by $x^2$. Every term with $x$ left in its denominator goes to $0$.`, R`Only the leading coefficients survive: $${f.frac(a, b)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 7);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\lim_{x\to0}\frac{\sqrt{x+${n * n}}-${n}}{x}$.`, a: f.fr(1, 2 * n), v: (Math.sqrt(1e-5 + n * n) - n) / 1e-5 + 1e-5 / (8 * n ** 3),
            hint: R`Multiply top and bottom by the conjugate $\sqrt{x+${n * n}}+${n}$.`,
            why: [R`Multiply by the conjugate: the numerator becomes $(x+${n * n})-${n * n}=x$.`, R`Cancel $x$ to get $\frac{1}{\sqrt{x+${n * n}}+${n}}$.`, R`At $x=0$ this is $\frac{1}{${n}+${n}}=\frac1{${2 * n}}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 3), L = r.int(-4, 4), M = L + r.nz(-4, 4);
          return {
            lv: 2, q: R`$f(x)=\begin{cases}x${f.sg(L - a)} & x<${a}\\ kx${f.sg(M)} & x\ge ${a}\end{cases}$. ${a === 0 ? R`Does $\displaystyle\lim_{x\to0}f(x)$ exist for some $k$?` : R`Which $k$ makes $f$ continuous at $x=${a}$?`}`,
            ...(a === 0 ? { mc: [R`No: the one-sided limits are $${L}$ and $${M}$ for every $k$`, R`Yes, when $k=${L - M}$`, R`Yes, for every $k$`] } : { a: f.fr(L - M, a) }),
            why: [R`From the left the limit is $${L}$. From the right it is $${a === 0 ? "" : f.co(a) + "k" + f.sg(M)}${a === 0 ? M : ""}$.`, a === 0 ? R`These never agree, whatever $k$ is, so the limit does not exist.` : R`Set them equal: $${f.co(a)}k${f.sg(M)}=${L}$, so $k=${f.frac(L - M, a)}$.`],
          };
        },
        {
          lv: 3, q: R`Which statements are true for every function $f$ on $\R$?`,
          multi: [[R`If $f$ is differentiable at $a$, it is continuous at $a$`, true], [R`If $f$ is continuous on $[0,1]$ with $f(0)<0<f(1)$, then $f$ has a root in $(0,1)$`, true], [R`If $\displaystyle\lim_{x\to a}f(x)$ exists, then $f(a)$ is defined`, false], [R`If $f$ is continuous at $a$, it is differentiable at $a$`, false]],
          why: [R`Differentiability forces continuity, but $|x|$ at $0$ shows the converse fails.`, R`The root statement is the Intermediate Value Theorem.`, R`A limit never looks at $f(a)$: $\frac{x^2-9}{x-3}$ has a limit at $3$ with no value there.`],
        },
      ],
    },

    defderiv: {
      guide: {
        ideas: [
          R`$\displaystyle f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}$. The fraction is the slope of a secant line; the limit is the slope of the tangent at $a$.`,
          R`Equivalent form: $\displaystyle f'(a)=\lim_{x\to a}\frac{f(x)-f(a)}{x-a}$.`,
          R`If $s(t)$ is position, $f'$ is instantaneous velocity. In general it is the rate of change, in units of output per unit of input.`,
          R`Differentiable at $a$ implies continuous at $a$. The converse fails: $f'(a)$ doesn't exist at a jump, a corner, a cusp or a vertical tangent.`,
          R`Tangent line at $a$: $y=f(a)+f'(a)(x-a)$.`,
        ],
        approach: [
          R`To use the definition, write out $f(a+h)$, subtract $f(a)$, and simplify until a factor $h$ cancels. Only then let $h\to0$.`,
          R`Simplify with the same tricks as limits: expand powers, common denominators, conjugates for roots.`,
          R`If a limit looks like $\frac{f(a+h)-f(a)}{h}$, identify $f$ and $a$ and differentiate instead of computing the limit.`,
          R`For a piecewise function at the join, check continuity first, then compare the slopes from each side.`,
        ],
        ex: {
          q: R`Use the definition to find $f'(2)$ for $f(x)=\frac1x$.`,
          s: [R`$\frac{f(2+h)-f(2)}{h}=\frac1h\left(\frac1{2+h}-\frac12\right)=\frac1h\cdot\frac{2-(2+h)}{2(2+h)}$.`, R`The numerator is $-h$, so this is $\frac{-1}{2(2+h)}$.`, R`Let $h\to0$: $\frac{-1}{2\cdot2}$.`],
          a: R`$f'(2)=-\frac14$`,
        },
        traps: [
          R`$f(a+h)$ is not $f(a)+h$. For $f(x)=x^2$ it is $a^2+2ah+h^2$.`,
          R`Equal slopes on both sides aren't enough. If the pieces don't meet, $f$ is not continuous, so not differentiable.`,
          R`An average rate over $[a,b]$ is a secant slope, not the derivative at either end.`,
        ],
        fig: fig.plot({ x: [-0.5, 4], y: [-1, 8], fns: [{ f: (x) => 0.5 * x * x, label: "" }, { f: (x) => x - 0.5, c: 2, label: "tangent", at: 3.4 }, { f: (x) => 0.5 + 2 * (x - 1), c: 3, dash: true, label: "secant", at: 2.35 }], pts: [[1, 0.5, "a", { dx: 4, dy: 12 }], [3, 4.5, "a+h", { dx: 20, dy: 6, c: 3 }]] }),
        figcap: R`As $h\to0$ the secant (dashed) turns into the tangent at $a$.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 4), b = r.int(-5, 9), p = r.int(1, 4), q = p + r.int(1, 3), s = (t) => a * t * t + b * t;
          return {
            q: R`A particle has position $s(t)=${f.poly([a, b, 0], "t")}$ metres at time $t$ seconds. Find its average velocity on $[${p},${q}]$ and its velocity at $t=${p}$.`,
            a: [a * (p + q) + b, 2 * a * p + b], labels: [R`v_{\text{avg}}`, R`v(${p})`], v: [(s(q) - s(p)) / (q - p), num.d(s, p)],
            hint: R`Average velocity is $\frac{s(${q})-s(${p})}{${q}-${p}}$. For the instant, use $\frac{s(${p}+h)-s(${p})}{h}$ and let $h\to0$.`,
            why: [R`Average: $\frac{s(${q})-s(${p})}{${q}-${p}}=\frac{${s(q)}-${f.par(s(p))}}{${q - p}}=${a * (p + q) + b}$ m/s.`, R`Instant: $\frac{s(${p}+h)-s(${p})}{h}=${2 * a * p + b}+${f.co(a)}h$ after cancelling $h$.`, R`Let $h\to0$: $v(${p})=${2 * a * p + b}$ m/s.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), b = r.nz(-7, 7), c = r.nz(-9, 9), g = (x) => a * x * x + b * x + c, A = `${2 * a}x+${a}h+${b}`;
          return {
            q: R`For $f(x)=${f.poly([a, b, c])}$, simplify $\dfrac{f(x+h)-f(x)}{h}$ for $h\ne0$.`, a: A, v: near(V(A, { x: 1.3, h: 0.7 }), (g(2) - g(1.3)) / 0.7),
            hint: R`Expand $f(x+h)=${a}(x+h)^2${b < 0 ? "-" : "+"}${Math.abs(b)}(x+h)${f.sg(c)}$ and subtract $f(x)$.`,
            why: [R`$f(x+h)=${a}x^2+${2 * a}xh+${a}h^2${st(b, "x")}${st(b, "h")}${f.sg(c)}$.`, R`Subtract $f(x)$: what's left is $${2 * a}xh+${a}h^2${st(b, "h")}$. Every surviving term has a factor $h$.`, R`Divide by $h$: $${T(A)}$. (Letting $h\to0$ gives $f'(x)=${f.poly([2 * a, b])}$.)`],
          };
        },
        (r) => {
          const k = r.int(0, 3);
          let t, g, at, a, h;
          if (k === 0) { const c = r.int(2, 3), n = r.int(4, 6); t = R`\frac{(${c}+h)^{${n}}-${c ** n}}{h}`; g = (x) => x ** n; at = c; a = n * c ** (n - 1); h = [R`f(x)=x^{${n}}`, c, R`${n}x^{${n - 1}}`]; }
          if (k === 1) { const c = r.int(2, 9); t = R`\frac{\sqrt{${c * c}+h}-${c}}{h}`; g = Math.sqrt; at = c * c; a = f.fr(1, 2 * c); h = [R`f(x)=\sqrt x`, c * c, R`\frac{1}{2\sqrt x}`]; }
          if (k === 2) { const c = r.pick([["\\frac{\\pi}{6}", Math.PI / 6, "sqrt(3)/2", "\\frac12"], ["\\frac{\\pi}{3}", Math.PI / 3, "1/2", "\\frac{\\sqrt3}{2}"], ["\\pi", Math.PI, -1, "0"]]); t = R`\frac{\sin(${c[0]}+h)${c[3] === "0" ? "" : "-" + c[3]}}{h}`; g = Math.sin; at = c[1]; a = c[2]; h = [R`f(x)=\sin x`, c[0], R`\cos x`]; }
          if (k === 3) { const c = r.int(2, 5); t = R`\frac{1}{h}\left(\frac{1}{(${c}+h)^2}-\frac1{${c * c}}\right)`; g = (x) => 1 / x / x; at = c; a = f.fr(-2, c ** 3); h = [R`f(x)=x^{-2}`, c, R`-2x^{-3}`]; }
          return {
            q: R`Evaluate $\displaystyle\lim_{h\to0}${t}$ by recognizing it as a derivative.`, a, v: num.d(g, at),
            hint: R`Match it with $\frac{f(a+h)-f(a)}{h}$. What are $f$ and $a$?`,
            why: [R`This is $f'(a)$ with $${h[0]}$ and $a=${h[1]}$.`, R`$f'(x)=${h[2]}$.`, R`At $x=${h[1]}$ this is $${T(a)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), m = r.int(1, 4), k = a * a * m, A = `${-m}x+${2 * a * m}`;
          return {
            q: R`Find the tangent line to $y=\dfrac{${k}}{x}$ at $x=${a}$. Give $y$ in terms of $x$.`, a: A, v: (x) => k / a + num.d((u) => k / u, a) * (x - a),
            hint: R`Find the slope from $\frac1h\left(\frac{${k}}{${a}+h}-${a * m}\right)$ as $h\to0$.`,
            why: [R`The point is $(${a},${a * m})$.`, R`$\frac1h\left(\frac{${k}}{${a}+h}-${a * m}\right)=\frac1h\cdot\frac{-${a * m}h}{${a}+h}\to\frac{-${a * m}}{${a}}=${-m}$.`, R`$y=${a * m}${f.sg(-m)}(x-${a})$, which simplifies to $y=${T(A)}$.`],
            whyfig: fig.plot({ x: [0, 2.5 * a + 1], y: [0, 2.6 * a * m], fns: [{ f: (x) => k / x }, { f: (x) => V(A, { x }), c: 2 }], pts: [[a, a * m, `(${a}, ${a * m})`, { dx: 26 }]] }),
          };
        },
        (r) => {
          let y0, y1, y2, y3;
          do { y0 = r.int(-1, 4); y1 = r.int(-1, 4); y2 = r.int(-1, 4); y3 = r.int(-1, 4); } while ((y1 - y0) / 2 === (y2 - y1) / 3 || (y2 - y1) / 3 === (y3 - y2) / 2 || y1 === y2);
          const g = (x) => (x < 2 ? y0 + ((y1 - y0) * x) / 2 : x < 5 ? y1 + ((y2 - y1) * (x - 2)) / 3 : y2 + ((y3 - y2) * (x - 5)) / 2);
          return {
            q: R`The graph of $f$ is made of three line segments meeting at $x=2$ and $x=5$. Find $f'(1)$, $f'(3)$ and $f'(5)$. (Type DNE if one doesn't exist.)`,
            fig: fig.plot({ x: [0, 7], y: [-2, 5], step: [1, 1], fns: [{ f: g }], pts: [[0, y0], [2, y1], [5, y2], [7, y3]] }),
            a: [f.fr(y1 - y0, 2), f.fr(y2 - y1, 3), "DNE"], labels: ["f'(1)", "f'(3)", "f'(5)"], show: R`$f'(1)=${f.frac(y1 - y0, 2)}$, $f'(3)=${f.frac(y2 - y1, 3)}$, $f'(5)$ does not exist`,
            hint: R`On a straight piece the derivative is the slope. What happens where two pieces meet?`,
            why: [R`$x=1$ is on the segment from $(0,${y0})$ to $(2,${y1})$, slope $\frac{${y1}-${f.par(y0)}}{2}=${f.frac(y1 - y0, 2)}$.`, R`$x=3$ is on the segment from $(2,${y1})$ to $(5,${y2})$, slope $\frac{${y2}-${f.par(y1)}}{3}=${f.frac(y2 - y1, 3)}$.`, R`At $x=5$ the slope is $${f.frac(y2 - y1, 3)}$ on the left and $${f.frac(y3 - y2, 2)}$ on the right. They differ, so $f$ has a corner and $f'(5)$ does not exist.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.nz(-5, 5), c = r.nz(-3, 3), m = 2 * a * c + b, k = a * c * c + b * c - m * c;
          return {
            lv: 2, q: R`Find $m$ and $k$ so that $f(x)=\begin{cases}${f.poly([a, b, 0])} & x\le ${c}\\ mx+k & x>${c}\end{cases}$ is differentiable everywhere.`,
            a: [m, k], labels: ["m", "k"], v: [num.d((x) => a * x * x + b * x, c), a * c * c + b * c - c * num.d((x) => a * x * x + b * x, c)],
            hint: R`You need two conditions at $x=${c}$: the pieces meet, and their slopes agree.`,
            why: [R`Slopes agree: the left piece has derivative $${f.poly([2 * a, b])}$, which at $x=${c}$ is $${m}$. So $m=${m}$.`, R`Pieces meet: at $x=${c}$ the left piece equals $${a * c * c + b * c}$, so $${m}\cdot${f.par(c)}+k=${a * c * c + b * c}$.`, R`That gives $k=${a * c * c + b * c}-${f.par(m * c)}=${k}$. The line is the tangent to the parabola at the join.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), L = r.nz(-5, 6), p = r.int(2, 5), q = r.int(1, 4);
          return {
            lv: 3, q: R`$f$ is differentiable at $${a}$ with $f'(${a})=${L}$. Find $\displaystyle\lim_{h\to0}\frac{f(${a}+${p}h)-f(${a}-${f.co(q)}h)}{h}$.`,
            a: (p + q) * L, v: ((g) => num.d((h) => g(a + p * h) - g(a - q * h), 0))((x) => 3 + L * (x - a) + 2 * (x - a) ** 2),
            hint: R`Add and subtract $f(${a})$ in the numerator, then split into two derivative limits.`,
            why: [R`Split: $\frac{f(${a}+${p}h)-f(${a})}{h}-\frac{f(${a}-${f.co(q)}h)-f(${a})}{h}$.`, R`With $u=${p}h$ the first part is $${p}\cdot\frac{f(${a}+u)-f(${a})}{u}\to${p}\cdot${f.par(L)}=${p * L}$.`, R`With $u=-${f.co(q)}h$ the second tends to $-${q}\cdot${f.par(L)}=${-q * L}$.`, R`Subtract: $${p * L}-${f.par(-q * L)}=${(p + q) * L}$.`],
          };
        },
        {
          lv: 3, q: R`Let $f(x)=x^2\sin\frac1x$ for $x\ne0$ and $f(0)=0$. What is true about $f'(0)$?`,
          mc: [R`$f'(0)=0$, even though $\displaystyle\lim_{x\to0}f'(x)$ does not exist`, R`$f'(0)$ does not exist, because $\sin\frac1x$ has no limit at $0$`, R`$f'(0)$ does not exist, because $f$ is not continuous at $0$`, R`$f'(0)=1$, because $\frac{\sin u}{u}\to1$`],
          hint: R`Go back to the definition: $\frac{f(h)-f(0)}{h}$.`,
          why: [R`$\frac{f(h)-f(0)}{h}=h\sin\frac1h$, and $|h\sin\frac1h|\le|h|\to0$. So $f'(0)=0$.`, R`Away from $0$, $f'(x)=2x\sin\frac1x-\cos\frac1x$. The cosine term keeps oscillating, so $\lim_{x\to0}f'(x)$ does not exist.`, R`So a derivative can exist at every point without being continuous.`],
        },
      ],
    },

    rules: {
      guide: {
        ideas: [
          R`**Power:** $(x^n)'=nx^{n-1}$ for every real $n$. Rewrite roots and fractions as powers first: $\sqrt x=x^{1/2}$, $\frac1{x^3}=x^{-3}$.`,
          R`**Product:** $(fg)'=f'g+fg'$.`,
          R`**Quotient:** $\displaystyle\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$.`,
          R`$(e^x)'=e^x$, $(a^x)'=a^x\ln a$, $(\ln x)'=\frac1x$.`,
          R`$(\sin x)'=\cos x$, $(\cos x)'=-\sin x$, $(\tan x)'=\sec^2x$, $(\sec x)'=\sec x\tan x$.`,
        ],
        approach: [
          R`Simplify before differentiating. $\frac{x^3+1}{x}=x^2+x^{-1}$ needs no quotient rule.`,
          R`Name the outermost operation: a sum, a product or a quotient? Apply that rule first.`,
          R`Write $f,f',g,g'$ separately, then substitute. For a value at a point, plug in before simplifying.`,
          R`Horizontal tangent means $f'=0$. Parallel to $y=mx+b$ means $f'=m$.`,
        ],
        ex: {
          q: R`Differentiate $y=\dfrac{x^2}{x+1}$.`,
          s: [R`$f=x^2$, $f'=2x$, $g=x+1$, $g'=1$.`, R`$y'=\dfrac{2x(x+1)-x^2\cdot1}{(x+1)^2}$.`, R`Simplify the top: $2x^2+2x-x^2=x^2+2x$.`],
          a: R`$y'=\dfrac{x^2+2x}{(x+1)^2}$`,
        },
        traps: [
          R`$(fg)'\ne f'g'$. Test it on $x\cdot x$: the derivative is $2x$, not $1$.`,
          R`In the quotient rule the order matters. It starts with $f'g$.`,
          R`The power rule is for $x^n$. For $2^x$ the variable is in the exponent, and the derivative is $2^x\ln2$.`,
        ],
        fig: fig.plot({ x: [-3, 3], y: [-5, 5], fns: [{ f: (x) => x ** 3 - 3 * x, label: "f", at: 2.15 }, { f: (x) => 3 * x * x - 3, c: 2, dash: true, label: "f ′", at: -1.5 }], pts: [[-1, 2, "", { c: 1 }], [1, -2, "", { c: 1 }], [-1, 0, ""], [1, 0, ""]] }),
        figcap: R`$f=x^3-3x$ has horizontal tangents exactly where $f'=3x^2-3$ is zero.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 6), n = r.int(3, 5), b = r.nz(-5, 5), m = r.int(1, 3), c = r.pick([4, 6, 8, 10]), A = `${a * n}x^${n - 1}+${-b * m}/x^${m + 1}+${c / 2}/sqrt(x)`;
          return {
            q: R`Differentiate $f(x)=${a}x^{${n}}${st(b, `x^{-${m}}`)}+${c}\sqrt{x}$.`, a: A, dom: "pos", v: (x) => num.d((u) => a * u ** n + b * u ** -m + c * Math.sqrt(u), x),
            hint: R`Use $(x^n)'=nx^{n-1}$ on each term, with $\sqrt x=x^{1/2}$.`,
            why: [R`$(${a}x^{${n}})'=${a * n}x^{${n - 1}}$.`, R`$(${f.co(b)}x^{-${m}})'=${f.co(-b * m)}x^{-${m + 1}}$: the exponent goes **down** to $-${m + 1}$.`, R`$(${c}x^{1/2})'=${c / 2}x^{-1/2}=\frac{${c / 2}}{\sqrt x}$.`, R`Total: $f'(x)=${T(A)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 5), [g, gt, dg, dt] = r.pick([["e^x", "e^x", "e^x", "e^x"], ["sin(x)", "\\sin x", "cos(x)", "\\cos x"], ["cos(x)", "\\cos x", "-sin(x)", "-\\sin x"], ["ln(x)", "\\ln x", "(1/x)", "\\frac1x"]]);
          const c = r.int(2, 5), A = g === "ln(x)" ? `${c * n}x^${n - 1}*ln(x)+${c}x^${n - 1}` : `${c * n}x^${n - 1}*${g}${dg[0] === "-" ? "-" : "+"}${c}x^${n}*${dg.replace("-", "")}`;
          return {
            q: R`Differentiate $y=${c}x^{${n}}\,${gt}$.`, a: A, dom: "pos", v: (x) => num.d((u) => V(`${c}x^${n}*${g}`, { x: u }), x),
            hint: R`It's a product: $f=${c}x^{${n}}$ and $g=${gt}$.`,
            why: [R`$f=${c}x^{${n}}$, $f'=${c * n}x^{${n - 1}}$, $g=${gt}$, $g'=${dt}$.`, R`$f'g+fg'=${c * n}x^{${n - 1}}\cdot ${gt}+${c}x^{${n}}\cdot\left(${dt}\right)$.`, R`So $y'=${T(A)}$.`],
          };
        },
        (r) => {
          let a, b, c, d;
          do { a = r.int(1, 6); b = r.nz(-6, 6); c = r.int(1, 5); d = r.nz(-6, 6); } while (a * d === b * c || f.gcd(c, d) > 1);
          const D = a * d - b * c, A = `${D}/(${c}x+${d})^2`;
          return {
            q: R`Differentiate $y=\dfrac{${f.poly([a, b])}}{${f.poly([c, d])}}$ and simplify.`, a: A, at: [6.6, 7.1, 8.7], v: (x) => num.d((u) => (a * u + b) / (c * u + d), x),
            hint: R`$\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$ with $f'=${a}$ and $g'=${c}$.`,
            why: [R`Numerator: $${a}(${f.poly([c, d])})-${c}(${f.poly([a, b])})$.`, R`The $x$ terms cancel: $${a}\cdot${f.par(d)}-${c}\cdot${f.par(b)}=${D}$.`, R`$y'=${T(A)}$.`],
          };
        },
        (r) => {
          const F = r.nz(-5, 6), G = r.pick([-3, -2, -1, 1, 2, 3]), p = r.nz(-5, 5), q = r.nz(-5, 5), a = r.int(1, 5), P = p * G + F * q, Q = p * G - F * q;
          return {
            lv: 2, q: R`At $x=${a}$: $f=${F}$, $f'=${p}$, $g=${G}$, $g'=${q}$. Find $(fg)'(${a})$ and $\left(\dfrac fg\right)'(${a})$.`,
            a: [P, f.fr(Q, G * G)], labels: [`(fg)'(${a})`, `(f/g)'(${a})`], v: [num.d((x) => (F + p * x) * (G + q * x), 0), num.d((x) => (F + p * x) / (G + q * x), 0, 1e-4)],
            hint: R`Plug the four numbers straight into $f'g+fg'$ and $\frac{f'g-fg'}{g^2}$.`,
            why: [R`$f'g+fg'=${p}\cdot${f.par(G)}+${f.par(F)}\cdot${f.par(q)}=${P}$.`, R`$\frac{f'g-fg'}{g^2}=\frac{${p * G}-${f.par(F * q)}}{${G * G}}=${f.frac(Q, G * G)}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), n = r.int(10, 60), [g, t, a, w] = r.pick([
            ["x*e^x", "xe^x", `(x+${n})*e^x`, [R`$f'=(x+1)e^x$, $f''=(x+2)e^x$, $f'''=(x+3)e^x$: each derivative adds another $e^x$.`, R`So $f^{(n)}(x)=(x+n)e^x$, and here $n=${n}$.`]],
            ["sin(x)", `${k}\\sin x`, `${k}*${["sin(x)", "cos(x)", "(-sin(x))", "(-cos(x))"][n % 4]}`, [R`The derivatives of $\sin x$ repeat with period 4: $\cos x,\,-\sin x,\,-\cos x,\,\sin x$.`, R`$${n}=4\cdot${Math.floor(n / 4)}+${n % 4}$, so take ${["the function itself", "one derivative", "two derivatives", "three derivatives"][n % 4]} and multiply by $${k}$: $${["", "", "-", "-"][n % 4]}${k}\\${["sin", "cos", "sin", "cos"][n % 4]} x$.`]],
          ]);
          return { lv: 2, q: R`Find the derivative of order $${n}$, $f^{(${n})}(x)$, for $f(x)=${t}$.`, a, hint: R`Compute the first few derivatives and look for the pattern.`, why: w };
        },
        (r) => {
          const p = r.int(-4, 2), q = p + r.pick([2, 4]), s = r.int(1, 2), b = (-3 * s * (p + q)), c = 6 * s * p * q / 1, k = r.int(-6, 6), C = [2 * s, b, c, k];
          return {
            lv: 2, q: R`At which $x$ does $y=${f.poly(C)}$ have a horizontal tangent? List all values.`, set: [p, q], v: near(num.d((x) => f.polyV(C, x), p), 0) && near(num.d((x) => f.polyV(C, x), q), 0),
            hint: R`Solve $y'=0$.`,
            why: [R`$y'=${f.poly([6 * s, 2 * b, c])}$.`, R`Factor: $y'=${6 * s}(${f.poly([1, -p])})(${f.poly([1, -q])})$.`, R`It is zero at $x=${p}$ and $x=${q}$.`],
          };
        },
        (r) => {
          const u = r.int(-3, 2), w = u + r.pick([2, 4, 6]), a = (u + w) / 2, b = u * w;
          return {
            lv: 3, q: R`Two tangent lines to $y=x^2$ pass through the point $(${a},${b})$, which is not on the curve. At which $x$-values do they touch the parabola?`, set: [u, w],
            v: [u, w].every((t) => near(t * t + num.d((x) => x * x, t) * (a - t), b)),
            hint: R`Call the contact point $(t,t^2)$. The tangent there must go through $(${a},${b})$.`,
            why: [R`The tangent at $(t,t^2)$ is $y=t^2+2t(x-t)=2tx-t^2$.`, R`It passes through $(${a},${b})$ when $${b}=${a === 0 ? "0" : f.co(2 * a) + "t"}-t^2$, so $${f.poly([1, -2 * a, b], "t")}=0$.`, R`Factor: $(${f.poly([1, -u], "t")})(${f.poly([1, -w], "t")})=0$, so $t=${u}$ or $t=${w}$.`],
            whyfig: fig.plot({ x: [Math.min(u, -1) - 1, Math.max(w, 1) + 1], y: [Math.min(b, 0) - 3, Math.max(u * u, w * w) + 3], fns: [{ f: (x) => x * x }, { f: (x) => 2 * u * x - u * u, c: 2 }, { f: (x) => 2 * w * x - w * w, c: 2 }], pts: [[a, b, "", { c: 3 }], [u, u * u], [w, w * w]] }),
          };
        },
        {
          lv: 3, q: R`Someone "proves" $\left(\frac{1}{x}\right)'$ from the product rule. Which step is the first one that is wrong?`,
          keep: true, ans: 2,
          mc: [R`Let $g=\frac1x$, so $x\,g=1$ for $x\ne0$`, R`Differentiate both sides: $(xg)'=0$`, R`By the product rule, $(xg)'=1\cdot g'$, so $g'=0$`, R`Hence $g$ is constant on $(0,\infty)$`],
          hint: R`Apply $(fg)'=f'g+fg'$ with $f=x$ and compare.`,
          why: [R`The product rule gives $(xg)'=1\cdot g+x\,g'$, not $1\cdot g'$. The third line multiplied the two derivatives.`, R`Done properly, $g+xg'=0$, so $g'=-\frac gx=-\frac1{x^2}$, which is the right derivative.`],
        },
      ],
    },

    chain: {
      guide: {
        ideas: [
          R`**Chain rule:** $\big(f(g(x))\big)'=f'(g(x))\cdot g'(x)$. Differentiate the outside, leave the inside alone, then multiply by the derivative of the inside.`,
          R`**Implicit differentiation:** treat $y$ as a function of $x$. Then $(y^2)'=2yy'$ and $(xy)'=y+xy'$. Solve for $y'$.`,
          R`**Inverse functions:** if $g=f^{-1}$ then $g'(b)=\dfrac1{f'(g(b))}$.`,
          R`$(\arcsin x)'=\frac1{\sqrt{1-x^2}}$, $(\arctan x)'=\frac1{1+x^2}$, $(\ln|u|)'=\frac{u'}u$.`,
        ],
        approach: [
          R`Say what you'd compute **last** if you plugged in a number. That is the outside function.`,
          R`With several layers, work inwards and multiply: $\big(\sin^2(3x)\big)'=2\sin(3x)\cdot\cos(3x)\cdot3$.`,
          R`For curves like $x^2+xy+y^2=7$, differentiate every term, collect the $y'$ terms, and divide.`,
          R`For a variable base **and** exponent, take $\ln$ first: $y=x^x$ means $\ln y=x\ln x$.`,
        ],
        ex: [
          { q: R`Differentiate $y=e^{\sin(5x)}$.`, s: [R`Outside $e^u$, then $\sin v$, then $5x$.`, R`$y'=e^{\sin5x}\cdot\cos(5x)\cdot5$.`], a: R`$y'=5\cos(5x)\,e^{\sin(5x)}$` },
          { q: R`Find the slope of $x^2+xy+y^2=7$ at $(1,2)$.`, s: [R`Differentiate: $2x+y+xy'+2yy'=0$.`, R`$y'=-\frac{2x+y}{x+2y}$.`, R`At $(1,2)$: $-\frac{4}{5}$.`], a: R`$-\frac45$` },
        ],
        traps: [
          R`$(\sin(x^2))'=2x\cos(x^2)$, not $\cos(2x)$. The inside stays the same inside the outer derivative.`,
          R`In implicit problems, $xy$ needs the product rule.`,
          R`$(\sin^{-1}x)$ is $\arcsin x$, but $(\sin x)^{-1}=\csc x$. Their derivatives are unrelated.`,
        ],
        fig: fig.contour({ x: [-4, 4], y: [-3.6, 3.6], f: (x, y) => x * x + x * y + y * y, levels: [7], segs: [[-1.5, 4, 3.5, 0, { c: 2, w: 2 }]], pts: [[1, 2, "(1, 2)", { dx: 28 }]] }),
        figcap: R`The curve $x^2+xy+y^2=7$ isn't a function, but it still has a tangent of slope $-\frac45$ at $(1,2)$.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 5), b = r.nz(-7, 7), n = r.int(3, 8), k = r.int(0, 3);
          const C = [
            [`(${a}x+${b})^${n}`, `${a * n}(${a}x+${b})^${n - 1}`, R`u^{${n}}`, R`${a}x${f.sg(b)}`, R`${n}u^{${n - 1}}`, a],
            [`e^(${a}x^2)`, `${2 * a}x*e^(${a}x^2)`, "e^u", `${a}x^2`, "e^u", `${2 * a}x`],
            [`sin(x^${n})`, `${n}x^${n - 1}*cos(x^${n})`, R`\sin u`, `x^{${n}}`, R`\cos u`, `${n}x^{${n - 1}}`],
            [`cos(${a}x)^${n}`, `${-a * n}cos(${a}x)^${n - 1}*sin(${a}x)`, `u^{${n}}`, R`\cos(${a}x)`, `${n}u^{${n - 1}}`, R`-${a}\sin(${a}x)`],
          ][k];
          return {
            q: R`Differentiate $y=${T(C[0])}$.`, a: C[1], v: (x) => num.d((u) => V(C[0], { x: u }), x, 1e-4), at: [0.3, 0.6, 1.1],
            hint: R`Outside function $${C[2]}$, inside $u=${C[3]}$.`,
            why: [R`Outside: $${C[2]}$ with derivative $${C[4]}$. Inside: $u=${C[3]}$ with derivative $${C[5]}$.`, R`Multiply, putting $u$ back: $y'=${T(C[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 6), k = r.int(0, 2);
          const C = [
            [`ln(x^2+${a})`, `2x/(x^2+${a})`, [R`$(\ln u)'=\frac{u'}{u}$ with $u=x^2+${a}$ and $u'=2x$.`]],
            [`sqrt(${b}x^2+${a})`, `${b}x/sqrt(${b}x^2+${a})`, [R`$(\sqrt u)'=\frac{u'}{2\sqrt u}$ with $u=${b}x^2+${a}$ and $u'=${2 * b}x$.`, R`The $2$ cancels: $\frac{${2 * b}x}{2\sqrt{u}}=\frac{${b}x}{\sqrt u}$.`]],
            [`arctan(${b}x)`, `${b}/(1+${b * b}x^2)`, [R`$(\arctan u)'=\frac{u'}{1+u^2}$ with $u=${b}x$ and $u'=${b}$.`, R`Note $u^2=(${b}x)^2=${b * b}x^2$, with the $${b}$ squared too.`]],
          ][k];
          return { q: R`Differentiate $y=${T(C[0])}$.`, a: C[1], v: (x) => num.d((u) => V(C[0], { x: u }), x), hint: [R`$(\ln u)'=u'/u$.`, R`Write the root as a power $\frac12$.`, R`$(\arctan u)'=\frac{u'}{1+u^2}$.`][k], why: [...C[2], R`So $y'=${T(C[1])}$.`] };
        },
        (r) => {
          const b = r.int(2, 4), fa = r.int(5, 9), ga = b, fp = r.nz(-4, 5), gp = r.nz(-5, 5), fb = r.int(5, 9), gb = r.int(5, 9), gpb = r.nz(-5, 5);
          let fpb;
          do { fpb = r.nz(-5, 5); } while (fpb === fp);
          return {
            q: R`Use the table to find $h'(1)$ for $h(x)=f(g(x))$ and $k'(1)$ for $k(x)=g(x)^2$.` + f.table(["x", "f(x)", "f'(x)", "g(x)", "g'(x)"], [[1, fa, fp, ga, gp], [b, fb, fpb, gb, gpb]]),
            a: [fpb * gp, 2 * ga * gp], labels: ["h'(1)", "k'(1)"], v: ((g, F) => [num.d((x) => F(g(x)), 1), num.d((x) => g(x) ** 2, 1)])((x) => ga + gp * (x - 1), (u) => fb + fpb * (u - b) + (u - b) ** 2),
            hint: R`$h'(1)=f'(g(1))\cdot g'(1)$. Which row gives $f'(g(1))$?`,
            why: [R`$g(1)=${ga}$, so $f'$ is read from the row $x=${b}$: $f'(${b})=${fpb}$, not $f'(1)=${fp}$.`, R`$h'(1)=f'(${b})\,g'(1)=${fpb}\cdot${f.par(gp)}=${fpb * gp}$.`, R`$k'(1)=2g(1)g'(1)=2\cdot${ga}\cdot${f.par(gp)}=${2 * ga * gp}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), k = r.nz(-5, 5), A = `x^${n - 1}*e^(${k}x)*(${n}+${k}x)`;
          return {
            lv: 2, q: R`Let $f(x)=x^{${n}}e^{${f.co(k)}x}$. Find $f'(x)$, and the nonzero $x$ where $f'(x)=0$.`, a: [A, f.fr(-n, k)], labels: ["f'(x)", "x"],
            v: near(V(A, { x: 0.7 }), num.d((x) => x ** n * Math.exp(k * x), 0.7)) && near(num.d((x) => x ** n * Math.exp(k * x), -n / k), 0, 1e-4),
            hint: R`Product rule first. The chain rule gives $(e^{${f.co(k)}x})'=${f.co(k)}e^{${f.co(k)}x}$.`,
            why: [R`$f'(x)=${T(`${n}x^${n - 1}*e^(${k}x)+${k}x^${n}*e^(${k}x)`)}$.`, R`Factor out $x^{${n - 1}}e^{${f.co(k)}x}$: $f'(x)=x^{${n - 1}}e^{${f.co(k)}x}(${T(`${n}+${k}x`)})$.`, R`$e^{${f.co(k)}x}$ is never $0$, so the nonzero root comes from $${T(`${n}+${k}x`)}=0$: $x=${f.frac(-n, k)}$.`],
          };
        },
        (r) => {
          let p, q, k;
          do { k = r.pick([-1, 1]); p = r.nz(-3, 3); q = r.nz(-3, 3); } while (k * p + 2 * q === 0 || 2 * p + k * q === 0);
          const C = p * p + k * p * q + q * q, n = -(2 * p + k * q), d = k * p + 2 * q, m = n / d, s = k > 0 ? "+" : "-", L = Math.sqrt(C) * 1.25 + 0.6;
          return {
            lv: 2, q: R`Find the slope of the tangent to $x^2${s}xy+y^2=${C}$ at $(${p},${q})$.`, a: f.fr(n, d),
            fig: fig.contour({ x: [-L * 1.3, L * 1.3], y: [-L, L], f: (x, y) => x * x + k * x * y + y * y, levels: [C], pts: [[p, q, `(${p}, ${q})`, { dx: p > 0 ? 24 : -24 }]] }),
            v: (() => { const y = (x) => { let t = q; for (let i = 0; i < 40; i++) t -= (x * x + k * x * t + t * t - C) / (k * x + 2 * t); return t; }; return num.d(y, p, 1e-4); })(),
            hint: R`Differentiate both sides in $x$. Remember $(xy)'=y+xy'$.`,
            why: [R`$2x${s}(y+xy')+2yy'=0$.`, R`Collect $y'$: $(2y${s}x)\,y'=-(2x${s}y)$.`, R`At $(${p},${q})$: $${f.par(d)}\,y'=${n}$, so $y'=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(-5, 5), p = r.nz(-2, 2), v = p ** 3 + a * p + b, g = (y) => { let t = p; for (let i = 0; i < 60; i++) t -= (t ** 3 + a * t + b - y) / (3 * t * t + a); return t; };
          return {
            lv: 2, q: R`$f(x)=${f.poly([1, 0, a, b])}$ is one-to-one. Find $(f^{-1})'(${v})$.`, a: f.fr(1, 3 * p * p + a), v: num.d(g, v),
            hint: R`First find the $x$ with $f(x)=${v}$. Try small whole numbers.`,
            why: [R`$f(${p})=${v}$, so $f^{-1}(${v})=${p}$.`, R`$f'(x)=3x^2+${a}$, so $f'(${p})=${3 * p * p + a}$.`, R`$(f^{-1})'(${v})=\frac{1}{f'(${p})}=\frac1{${3 * p * p + a}}$. (Plugging $${v}$ itself into $\frac{1}{f'}$ is the usual mistake.)`],
          };
        },
        (r) => {
          const k = r.int(2, 5), z = r.int(0, 2);
          const C = [
            [`x^(${k}x)`, `${k}x^(${k}x)*(ln(x)+1)`, R`$\ln y=${k}x\ln x$.`, R`$\frac{y'}{y}=${k}\ln x+${k}x\cdot\frac1x=${k}(\ln x+1)$.`],
            [`x^(x^${k})`, `x^(x^${k})*(${k}x^${k - 1}*ln(x)+x^${k - 1})`, R`$\ln y=x^{${k}}\ln x$.`, R`$\frac{y'}{y}=${k}x^{${k - 1}}\ln x+x^{${k}}\cdot\frac1x$.`],
            [`x^(${k}*sin(x))`, `x^(${k}*sin(x))*(${k}*cos(x)*ln(x)+${k}*sin(x)/x)`, R`$\ln y=${k}\sin x\,\ln x$.`, R`$\frac{y'}{y}=${k}\cos x\ln x+\frac{${k}\sin x}{x}$.`],
          ][z];
          return { lv: 3, q: R`Find $y'$ for $y=${T(C[0])}$, $x>0$.`, a: C[1], dom: "pos", at: [0.6, 0.9, 1.2], v: (x) => num.d((u) => V(C[0], { x: u }), x, 1e-4), hint: R`Take $\ln$ of both sides, then differentiate implicitly.`, why: [C[2], C[3], R`Multiply by $y$: $y'=${T(C[1])}$.`] };
        },
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10]]), s = r.pick([1, -1]), q = s * b;
          return {
            lv: 3, q: R`On the circle $x^2+y^2=${c * c}$, find $\dfrac{d^2y}{dx^2}$ at $(${a},${q})$.`, a: f.fr(-c * c, q ** 3), v: num.d((x) => num.d((u) => s * Math.sqrt(c * c - u * u), x), a, 1e-2),
            hint: R`First get $y'=-\frac xy$. Differentiate that again with the quotient rule and substitute for $y'$.`,
            why: [R`$2x+2yy'=0$ gives $y'=-\frac xy$.`, R`$y''=-\frac{y-xy'}{y^2}=-\frac{y+x^2/y}{y^2}=-\frac{x^2+y^2}{y^3}=-\frac{${c * c}}{y^3}$.`, R`At $y=${q}$: $-\frac{${c * c}}{${q ** 3}}=${f.frac(-c * c, q ** 3)}$. ${s > 0 ? "Negative: the top half is concave down." : "Positive: the bottom half is concave up."}`],
          };
        },
      ],
    },

    related: {
      guide: {
        ideas: [
          R`**Related rates:** if quantities are tied by an equation, differentiating it in $t$ ties their rates. Every variable gets a chain-rule factor: $(r^3)'=3r^2\frac{dr}{dt}$.`,
          R`**Linear approximation:** near $a$, $f(x)\approx L(x)=f(a)+f'(a)(x-a)$.`,
          R`**Differentials:** a small change $dx$ produces $dy=f'(x)\,dx$. Relative error is $\frac{dy}{y}$.`,
          R`If $f''>0$ near $a$ the curve lies above its tangent, so $L$ underestimates. If $f''<0$ it overestimates.`,
        ],
        approach: [
          R`Draw it. Name every changing quantity with a letter, and list the known rates with signs (shrinking is negative).`,
          R`Write one equation linking the quantities. Use similar triangles to remove extra variables.`,
          R`Differentiate in $t$ **before** plugging in the instant's numbers.`,
          R`To approximate, pick an $a$ close to $x$ where $f(a)$ is easy.`,
        ],
        ex: {
          q: R`A 5 m ladder slides down a wall. Its foot moves away at 2 m/s. How fast is the top falling when the foot is 3 m out?`,
          s: [R`$x^2+y^2=25$, with $\frac{dx}{dt}=2$. At this instant $x=3$, $y=4$.`, R`Differentiate: $2x\frac{dx}{dt}+2y\frac{dy}{dt}=0$.`, R`$\frac{dy}{dt}=-\frac{x}{y}\frac{dx}{dt}=-\frac34\cdot2=-\frac32$.`],
          a: R`Falling at $\frac32$ m/s`,
          fig: shape({ pts: { O: [0, 0], A: [3, 0], B: [0, 4] }, polys: ["OAB"], right: ["AOB"], sides: { OA: "x = 3", OB: "y = 4", AB: "5" } }),
        },
        traps: [
          R`Plugging in the instant's values before differentiating turns variables into constants, and their rates vanish.`,
          R`Watch signs. "Draining at 3" means $\frac{dV}{dt}=-3$.`,
          R`In a cone, $r$ and $h$ both change. Eliminate one with similar triangles first.`,
        ],
        fig: fig.plot({ x: [0, 9], y: [0, 3.6], fns: [{ f: Math.sqrt, label: "√x", at: 1.2 }, { f: (x) => 2 + (x - 4) / 4, c: 2, label: "L(x)", at: 7.6 }], pts: [[4, 2, "a = 4", { dy: 14, dx: 18 }]] }),
        figcap: R`$\sqrt x$ is concave down, so its tangent line at $4$ overestimates everywhere else.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 1), n = k ? r.int(2, 4) : r.int(3, 10), d = r.pick(k ? [-1, 1] : [-2, -1, 1, 2]), p = k ? 3 : 2, N = n ** p, D = p * n ** (p - 1);
          const A = f.fr(n * D + d, D), rt = k ? R`\sqrt[3]` : R`\sqrt`;
          return {
            q: R`Use the linear approximation of $${rt}{x}$ at $x=${N}$ to estimate $${rt}{${N + d}}$. Give the exact fraction.`, a: A, v: n + d * num.d((x) => Math.pow(x, 1 / p), N),
            hint: R`$L(x)=f(a)+f'(a)(x-a)$ with $a=${N}$.`, exact: true,
            why: [R`$f(${N})=${n}$ and $f'(x)=${k ? R`\frac{1}{3x^{2/3}}` : R`\frac1{2\sqrt x}`}$, so $f'(${N})=\frac1{${D}}$.`, R`$L(${N + d})=${n}${f.sg(d)}\cdot\frac1{${D}}=${f.frac(n * D + d, D)}$.`, R`That is about $${f.num(n + d / D, 5)}$. The true value is $${f.num(Math.pow(N + d, 1 / p), 5)}\ldots$, slightly smaller because the root curve is concave down.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15]]), v = r.int(1, 4);
          return {
            q: R`A ${c} ft ladder leans on a vertical wall. Its foot slides away from the wall at $${v}$ ft/s. Find $\frac{dy}{dt}$, where $y$ is the height of the top, when the foot is ${a} ft from the wall.`,
            fig: shape({ pts: { O: [0, 0], A: [a, 0], B: [0, b] }, polys: ["OAB"], right: ["AOB"], sides: { OA: "x", OB: "y", AB: String(c) }, h: 180 }),
            a: f.fr(-a * v, b), v: num.d((t) => Math.sqrt(c * c - (a + v * t) ** 2), 0),
            hint: R`$x^2+y^2=${c * c}$. Differentiate with respect to $t$.`,
            why: [R`$2x\frac{dx}{dt}+2y\frac{dy}{dt}=0$, so $\frac{dy}{dt}=-\frac xy\frac{dx}{dt}$.`, R`When $x=${a}$, $y=\sqrt{${c * c}-${a * a}}=${b}$.`, R`$\frac{dy}{dt}=-\frac{${a}}{${b}}\cdot${v}=${f.frac(-a * v, b)}$ ft/s. The minus sign says the top is coming down.`],
          };
        },
        (r) => {
          const [R0, H] = r.pick([[2, 4], [3, 6], [3, 9], [4, 8], [2, 6], [5, 10]]), m = H / R0, h = r.int(2, H - 1), Q = r.int(2, 12), n = Q * m * m, d = h * h;
          return {
            lv: 2, q: R`Water runs into an upside-down cone of radius ${R0} m and height ${H} m at $${Q}$ m$^3$/min. How fast is the level rising when the water is ${h} m deep? (m/min, exact)`,
            fig: shape({ pts: { A: [-R0, H], B: [R0, H], V: [0, 0], C: [(-R0 * h) / H, h], D: [(R0 * h) / H, h], M: [0, H] }, polys: [["V", "C", "D"]], segs: [["A", "V", { c: 0 }], ["B", "V", { c: 0 }], ["A", "B", { c: 0 }]], h: 190 }),
            a: `${n / f.gcd(n, d)}/(${d / f.gcd(n, d)}*pi)`, v: 1 / num.d((y) => (Math.PI / 3) * (y / m) ** 2 * y, h) * Q,
            hint: R`Similar triangles: $\frac rh=\frac{${R0}}{${H}}$. Write $V$ in terms of $h$ alone.`,
            why: [R`$r=\frac h{${m}}$, so $V=\frac13\pi r^2h=\frac{\pi h^3}{${3 * m * m}}$.`, R`$\frac{dV}{dt}=\frac{\pi h^2}{${m * m}}\frac{dh}{dt}$.`, R`At $h=${h}$: $${Q}=\frac{${d}\pi}{${m * m}}\frac{dh}{dt}$, so $\frac{dh}{dt}=\frac{${Q}\cdot${m * m}}{${d}\pi}\approx${f.num(n / d / Math.PI, 3)}$ m/min.`],
          };
        },
        (r) => {
          const R0 = r.int(2, 8), V1 = r.pick([4, 8, 12, 16, 20, 24, 36]);
          return {
            lv: 2, q: R`Air enters a spherical balloon at $${V1}\pi$ cm$^3$/s. When the radius is ${R0} cm, find $\frac{dr}{dt}$ and the rate $\frac{dS}{dt}$ at which the surface area grows.`,
            a: [f.fr(V1, 4 * R0 * R0), f.fr(2 * V1, R0) + "*pi"], labels: [R`\frac{dr}{dt}`, R`\frac{dS}{dt}`],
            v: (() => { const rad = (t) => Math.cbrt(R0 ** 3 + (3 * V1 * t) / 4); return [num.d(rad, 0), num.d((t) => 4 * Math.PI * rad(t) ** 2, 0)]; })(),
            hint: R`$V=\frac43\pi r^3$ and $S=4\pi r^2$.`,
            why: [R`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$, so $${V1}\pi=${4 * R0 * R0}\pi\frac{dr}{dt}$ and $\frac{dr}{dt}=${f.frac(V1, 4 * R0 * R0)}$ cm/s.`, R`$\frac{dS}{dt}=8\pi r\frac{dr}{dt}=8\pi\cdot${R0}\cdot${f.frac(V1, 4 * R0 * R0)}=${T(f.fr(2 * V1, R0) + "*pi")}$ cm$^2$/s.`],
          };
        },
        (r) => {
          const H = r.int(4, 7), h = r.pick([1, 2]), v = r.int(1, 5);
          return {
            lv: 2, q: R`A ${h} m tall robot rolls away from a ${H} m lamp post at $${v}$ m/s. How fast does its shadow lengthen, and how fast does the tip of the shadow move along the ground?`,
            fig: shape({ pts: { A: [0, 0], B: [0, H], C: [(H * 4) / (H - h), 0], D: [4, 0], E: [4, h] }, polys: [["A", "B", "C"]], segs: [["D", "E"]], sides: { AB: H + " m", AD: "x", DC: "s" }, h: 170 }),
            a: [f.fr(h * v, H - h), f.fr(H * v, H - h)], labels: [R`\text{shadow}`, R`\text{tip}`], v: (() => { const s = (t) => { const x = 3 + v * t, tip = x / (1 - h / H); return [tip - x, tip]; }; return [num.d((t) => s(t)[0], 0), num.d((t) => s(t)[1], 0)]; })(),
            hint: R`Similar triangles: $\frac{${H}}{x+s}=\frac{${h}}{s}$.`,
            why: [R`$${H}s=${f.co(h)}(x+s)$ gives $s=${h === H - h ? "" : f.frac(h, H - h)}x$.`, R`$\frac{ds}{dt}=${f.frac(h, H - h)}\cdot${v}=${f.frac(h * v, H - h)}$ m/s.`, R`The tip is at $x+s$, so it moves at $${v}+${f.frac(h * v, H - h)}=${f.frac(H * v, H - h)}$ m/s. Neither rate depends on $x$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), p = r.pick([0.5, 1, 1.5, 2]), [nm, t] = { 2: ["area of a circle", R`A=\pi r^2`], 3: ["volume of a sphere", R`V=\frac43\pi r^3`], 4: ["flow through a narrow tube (proportional to $r^4$)", "Q=kr^4"] }[n], L = t[0];
          return {
            lv: 2, q: R`A radius is measured with a possible error of $${p}\%$. Use differentials to estimate the percentage error in the ${nm} computed from it.`, a: f.num(n * p), v: 100 * (num.d((x) => x ** n, 1) * p / 100),
            hint: R`Work out $\frac{d${L}}{${L}}$ for $${t}$.`,
            why: [R`$${t}$, so $\frac{d${L}}{${L}}=${n}\,\frac{dr}{r}$: the constants cancel and the power comes down.`, R`$${n}\times${p}\%=${f.num(n * p)}\%$.`],
          };
        },
        (r) => {
          const [x, y, z] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [12, 5, 13], [8, 6, 10]]);
          let u, w;
          do { u = r.int(20, 60); w = r.int(20, 60); } while (x * u === y * w);
          const n = -x * u + y * w;
          return {
            lv: 3, q: R`Car A is ${x} km east of a junction, driving towards it at $${u}$ km/h. Car B is ${y} km north of it, driving away at $${w}$ km/h. Find the rate of change (km/h) of the distance $z$ between them.`, a: f.fr(n, z),
            v: num.d((t) => Math.hypot(x - u * t, y + w * t), 0, 1e-4),
            hint: R`$z^2=x^2+y^2$, with $\frac{dx}{dt}=-${u}$ and $\frac{dy}{dt}=+${w}$.`,
            why: [R`$z=\sqrt{${x}^2+${y}^2}=${z}$, and $z\frac{dz}{dt}=x\frac{dx}{dt}+y\frac{dy}{dt}$.`, R`$${z}\frac{dz}{dt}=${x}(-${u})+${y}(${w})=${n}$.`, R`$\frac{dz}{dt}=${f.frac(n, z)}$ km/h, so the cars are getting ${n < 0 ? "closer" : "farther apart"}.`],
          };
        },
        (r) => {
          const d = r.pick([3, 4, 6, 8, 12]), k = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13]]), D = d * k[0], h = d * k[1], v = r.int(2, 9) * d, n = v * D, m = (d * k[2]) ** 2;
          return {
            lv: 3, q: R`A rocket rises vertically at $${v}$ m/s, filmed from ${D} m away at ground level. How fast, in radians per second, must the camera's elevation angle $\theta$ increase when the rocket is ${h} m up?`,
            fig: shape({ pts: { C: [0, 0], L: [k[0], 0], R: [k[0], k[1]] }, polys: ["CLR"], right: ["CLR"], sides: { CL: D + " m", LR: "h" }, angles: { LCR: "θ" }, h: 180 }),
            a: f.fr(n, m), v: num.d((t) => Math.atan((h + v * t) / D), 0),
            hint: R`$\tan\theta=\frac{h}{${D}}$.`,
            why: [R`$\sec^2\theta\,\frac{d\theta}{dt}=\frac1{${D}}\frac{dh}{dt}=\frac{${v}}{${D}}$.`, R`The distance to the rocket is $${d * k[2]}$ m, so $\cos^2\theta=\left(\frac{${D}}{${d * k[2]}}\right)^2=${f.frac(k[0] ** 2, k[2] ** 2)}$.`, R`$\frac{d\theta}{dt}=\frac{${v}}{${D}}\cdot${f.frac(k[0] ** 2, k[2] ** 2)}=${f.frac(n, m)}$ rad/s.`],
          };
        },
      ],
    },

    extrema: {
      guide: {
        ideas: [
          R`A **critical point** is an interior point where $f'=0$ or $f'$ doesn't exist. Every local extremum is at a critical point, but not every critical point is an extremum.`,
          R`**Extreme Value Theorem:** a continuous $f$ on $[a,b]$ has an absolute max and min, each at a critical point or an endpoint.`,
          R`$f'>0$: increasing. $f''>0$: concave up. An **inflection point** is where $f''$ changes sign.`,
          R`**Mean Value Theorem:** $f$ continuous on $[a,b]$ and differentiable on $(a,b)$ gives some $c$ with $f'(c)=\frac{f(b)-f(a)}{b-a}$.`,
          R`**L'Hôpital:** for $\frac00$ or $\frac{\infty}{\infty}$, $\lim\frac fg=\lim\frac{f'}{g'}$ if the second limit exists.`,
        ],
        approach: [
          R`Factor $f'$, mark its zeros on a number line, and find the sign on each interval. $+$ to $-$ is a max, $-$ to $+$ is a min.`,
          R`On a closed interval skip the signs: compute $f$ at critical points and endpoints and compare.`,
          R`Do the same with $f''$ for concavity.`,
          R`For forms like $1^\infty$ or $0^0$, find the limit of $\ln y$ first, then exponentiate. Turn $0\cdot\infty$ into a fraction.`,
        ],
        ex: {
          q: R`Find the absolute extremes of $f(x)=x^3-3x$ on $[0,2]$.`,
          s: [R`$f'=3(x-1)(x+1)$. In $[0,2]$ the only critical point is $x=1$.`, R`$f(0)=0$, $f(1)=-2$, $f(2)=2$.`],
          a: R`Max $2$ at $x=2$, min $-2$ at $x=1$`,
        },
        traps: [
          R`$f'(c)=0$ doesn't force an extremum: $x^3$ at $0$. $f''(c)=0$ doesn't force an inflection: $x^4$ at $0$.`,
          R`If $f''(c)=0$ the second derivative test says nothing. Use the sign of $f'$.`,
          R`L'Hôpital is only for $\frac00$ and $\frac\infty\infty$, and it is not the quotient rule.`,
        ],
        fig: fig.plot({ x: [-2.2, 2.8], y: [-3, 5], fns: [{ f: (x) => x ** 3 - 3 * x + 1 }], pts: [[-1, 3, "max", { dy: -12, dx: 0 }], [1, -1, "min", { dy: 14, dx: 0 }], [0, 1, "inflection", { c: 3, dx: 40, dy: -4 }]] }),
        figcap: R`$f=x^3-3x+1$: $f'$ changes sign at $\pm1$, $f''=6x$ changes sign at $0$.`,
      },
      qs: [
        (r) => {
          const p = r.int(-4, 2), q = p + r.pick([2, 4]), s = r.pick([1, -1]), C = [2 * s, -3 * s * (p + q), 6 * s * p * q, r.int(-9, 9)], F = (x) => f.polyV(C, x), mx = s > 0 ? p : q, mn = s > 0 ? q : p;
          return {
            q: R`Where does $f(x)=${f.poly(C)}$ have its local maximum and local minimum? Give the $x$-values.`, a: [mx, mn], labels: [R`x_{\max}`, R`x_{\min}`],
            v: F(mx) > F(mx - 0.1) && F(mx) > F(mx + 0.1) && F(mn) < F(mn - 0.1) && F(mn) < F(mn + 0.1),
            hint: R`Factor $f'(x)=${f.poly([6 * s, -6 * s * (p + q), 6 * s * p * q])}$ and track its sign.`,
            why: [R`$f'(x)=${6 * s}(${f.poly([1, -p])})(${f.poly([1, -q])})$, zero at $${p}$ and $${q}$.`, R`$f'$ is ${s > 0 ? "positive" : "negative"} for $x<${p}$, ${s > 0 ? "negative" : "positive"} between the roots, and ${s > 0 ? "positive" : "negative"} for $x>${q}$.`, R`So $f'$ goes $+$ to $-$ at $x=${mx}$ (max) and $-$ to $+$ at $x=${mn}$ (min).`],
            whyfig: fig.plot({ x: [p - 1.5, q + 1.5], y: [Math.min(F(mn), F(mx)) - 6, Math.max(F(mn), F(mx)) + 6], fns: [{ f: F }], pts: [[mx, F(mx), "max", { dx: 0 }], [mn, F(mn), "min", { dx: 0, dy: 14 }]] }),
          };
        },
        (r) => {
          const k = r.int(1, 3), c = r.int(-5, 9), a = -r.int(1, 2) * k - r.int(0, 1), b = k + r.int(1, 3), F = (x) => x ** 3 - 3 * k * k * x + c, cand = [a, b, k, -k].filter((x) => x >= a && x <= b);
          const un = [...new Set(cand)].sort((x, y) => x - y), vs = un.map(F), M = Math.max(...vs), m = Math.min(...vs);
          return {
            q: R`Find the absolute maximum and minimum **values** of $f(x)=${f.poly([1, 0, -3 * k * k, c])}$ on $[${a},${b}]$.`, a: [M, m], labels: [R`\max`, R`\min`],
            v: (() => { let A = -1e9, B = 1e9; for (let i = 0; i <= 12000; i++) { const y = F(a + ((b - a) * i) / 12000); A = Math.max(A, y); B = Math.min(B, y); } return near(A, M, 1e-4) && near(B, m, 1e-4); })(),
            hint: R`Compare $f$ at the endpoints and at the critical points inside the interval.`,
            why: [R`$f'(x)=3x^2-${3 * k * k}=0$ at $x=\pm${k}$.${-k < a ? R` Only $x=${k}$ lies in $[${a},${b}]$.` : ""}`, R`Values: ${un.map((x) => `$f(${x})=${F(x)}$`).join(", ")}.`, R`The largest is $${M}$ and the smallest is $${m}$.`],
          };
        },
        (r) => {
          const z = r.int(0, 1), k = r.int(2, 5), n = r.int(z ? 1 : 2, 4);
          if (z) return {
            lv: 2, q: R`On which open interval is $f(x)=${n === 1 ? "" : n}x e^{-x/${k}}$ concave up?`, iv: `(${2 * k},inf)`, v: ((g) => { const d2 = (x) => num.d((y) => num.d(g, y, 1e-2), x, 1e-2); return d2(2 * k + 0.3) > 0 && d2(2 * k - 0.3) < 0; })((x) => n * x * Math.exp(-x / k)),
            hint: R`Find $f''$ and factor out the exponential.`,
            why: [R`$f'=${f.co(n)}e^{-x/${k}}\left(1-\frac x{${k}}\right)$.`, R`$f''=${f.co(n)}e^{-x/${k}}\left(-\frac{2}{${k}}+\frac{x}{${k * k}}\right)=\frac{${f.co(n)}e^{-x/${k}}}{${k * k}}(x-${2 * k})$.`, R`The exponential is positive, so $f''>0$ exactly when $x>${2 * k}$.`],
          };
          return {
            lv: 2, q: R`On which open interval is $f(x)=\dfrac{${n}x}{x^2+${k * k}}$ increasing?`, iv: `(${-k},${k})`, v: ((g) => num.d(g, 0) > 0 && num.d(g, k - 0.1) > 0 && num.d(g, k + 0.1) < 0 && num.d(g, -k - 0.1) < 0)((x) => (n * x) / (x * x + k * k)),
            hint: R`The sign of $f'$ is the sign of the numerator in the quotient rule.`,
            why: [R`$f'=\dfrac{${n}(x^2+${k * k})-${n}x\cdot2x}{(x^2+${k * k})^2}=\dfrac{${n}(${k * k}-x^2)}{(x^2+${k * k})^2}$.`, R`The denominator is always positive, so $f'>0$ when $x^2<${k * k}$.`, R`That is $-${k}<x<${k}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 3), w = r.int(2, 6), F = r.int(-5, 8), m = r.int(-3, 1), M = m + r.int(2, 5);
          return {
            lv: 2, q: R`$f$ is differentiable on $\R$ with $f(${a})=${F}$ and $${m}\le f'(x)\le ${M}$ for all $x$. What are the smallest and largest possible values of $f(${a + w})$?`,
            a: [F + m * w, F + M * w], labels: [R`\text{smallest}`, R`\text{largest}`],
            hint: R`Mean Value Theorem on $[${a},${a + w}]$.`,
            why: [R`For some $c$, $\frac{f(${a + w})-f(${a})}{${w}}=f'(c)$, so $f(${a + w})=${F}+${w}f'(c)$.`, R`Since $${m}\le f'(c)\le${M}$: $${F}${f.sg(w * m)}\le f(${a + w})\le${F}${f.sg(w * M)}$.`, R`So $f(${a + w})$ is between $${F + m * w}$ and $${F + M * w}$. Straight lines with slopes $${m}$ and $${M}$ reach both ends.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), b = r.int(2, 5), z = r.int(0, 3);
          const C = [
            [R`\lim_{x\to0}\frac{e^{${a}x}-1-${a}x}{x^2}`, f.fr(a * a, 2), (Math.exp(a * 1e-3) - 1 - a * 1e-3) / 1e-6 - (a ** 3 * 1e-3) / 6 - (a ** 4 * 1e-6) / 24, [R`Form $\frac00$. L'Hôpital: $\frac{${a}e^{${a}x}-${a}}{2x}$, still $\frac00$.`, R`Again: $\frac{${a * a}e^{${a}x}}{2}\to ${f.frac(a * a, 2)}$.`]],
            [R`\lim_{x\to\infty}\left(1+\frac{${a}}{x}\right)^{${b}x}`, `e^${a * b}`, null, [R`Form $1^\infty$. Let $\ln y=${b}x\ln\left(1+\frac{${a}}x\right)=\frac{${b}\ln(1+${a}/x)}{1/x}$, which is $\frac00$.`, R`L'Hôpital (or $\ln(1+u)\approx u$) gives $\ln y\to${b}\cdot${a}=${a * b}$.`, R`Undo the log: $y\to e^{${a * b}}$.`]],
            [R`\lim_{x\to0}\frac{1-\cos(${a}x)}{${b}x^2}`, f.fr(a * a, 2 * b), (1 - Math.cos(a * 1e-3)) / (b * 1e-6), [R`Form $\frac00$. L'Hôpital: $\frac{${a}\sin(${a}x)}{${2 * b}x}$, still $\frac00$.`, R`Again: $\frac{${a * a}\cos(${a}x)}{${2 * b}}\to${f.frac(a * a, 2 * b)}$.`]],
            [R`\lim_{x\to0^+}(1+${a}x)^{${b}/x}`, `e^${a * b}`, null, [R`Form $1^\infty$. $\ln y=\frac{${b}\ln(1+${a}x)}{x}$, which is $\frac00$.`, R`L'Hôpital: $\frac{${b}\cdot\frac{${a}}{1+${a}x}}{1}\to${a * b}$.`, R`Undo the log: $y\to e^{${a * b}}$.`]],
          ][z];
          return { lv: 2, q: R`Evaluate $\displaystyle${C[0]}$.`, a: C[1], ...(C[2] === null ? { v: near(b * Math.log(1 + a * 1e-8) / 1e-8, Math.log(V(C[1])), 1e-5) } : near(C[2], V(C[1]), 1e-4) ? { v: true } : { v: false }), why: C[3], hint: z % 2 ? R`The form is $1^\infty$. Take a logarithm.` : R`Check the form, then use L'Hôpital. You may need it twice.` };
        },
        (r) => {
          const p = r.int(-2, 0), q = p + r.int(1, 2), s = q + r.int(1, 2), g = (x) => 0.35 * (x - p) * (x - q) ** 2 * (x - s);
          return {
            lv: 2, q: R`This is the graph of the **derivative** $f'$, with zeros at $${p}$, $${q}$ and $${s}$. Which statements about $f$ are true?`,
            fig: fig.plot({ x: [p - 1, s + 1], y: [-2, 2.5], step: [1, 1], fns: [{ f: g, label: "f ′", at: s + 0.5 }], pts: [[p, 0], [q, 0], [s, 0]] }),
            multi: [[R`$f$ has a local maximum at $x=${p}$`, true], [R`$f$ has a local minimum at $x=${s}$`, true], [R`$f$ has a local extremum at $x=${q}$`, false], [R`$f$ is decreasing on $(${p},${q})$`, true], [R`$f$ is concave up at $x=${p}$`, false]],
            v: num.d(g, p) < 0 && num.d(g, s) > 0 && g((p + q) / 2) < 0 && g((q + s) / 2) < 0,
            hint: R`Read signs off the graph: above the axis means $f$ increases.`,
            why: [R`$f'$ goes $+$ to $-$ at $${p}$ (local max) and $-$ to $+$ at $${s}$ (local min).`, R`At $${q}$ the graph touches the axis but stays below it, so $f$ keeps decreasing and there is no extremum.`, R`Concavity is the slope of this graph. At $${p}$ it is falling, so $f''<0$ and $f$ is concave down there.`],
          };
        },
        (r) => {
          const p = r.int(-4, -1), q = r.int(1, 3), s = q + r.int(1, 3), par = r.pick(["p", "q", "s"]), e = { p: par === "p" ? 2 : 1, q: par === "q" ? 2 : 1, s: par === "s" ? 2 : 1 }, rt = { p, q, s };
          const fac = (k) => `(${f.poly([1, -rt[k]])})${e[k] > 1 ? "^2" : ""}`, ans = ["p", "q", "s"].filter((k) => e[k] === 1).map((k) => rt[k]);
          const g = (x) => (x - p) ** e.p * (x - q) ** e.q * (x - s) ** e.s;
          return {
            lv: 3, q: R`$f''(x)=${fac("p")}${fac("q")}${fac("s")}$. At which $x$ does the graph of $f$ have inflection points?`, set: ans,
            v: ans.every((x) => g(x - 0.1) * g(x + 0.1) < 0) && g(rt[par] - 0.1) * g(rt[par] + 0.1) > 0,
            hint: R`$f''=0$ is not enough. Where does $f''$ change sign?`,
            why: [R`$f''$ is zero at $${p}$, $${q}$ and $${s}$.`, R`$${fac(par)}$ is squared, so it never goes negative and $f''$ has the same sign on both sides of $${rt[par]}$. No inflection there.`, R`The other factors change sign, at $x=${ans[0]}$ and $x=${ans[1]}$.`],
          };
        },
        {
          lv: 3, q: R`Which statements are true for every twice-differentiable $f$ on $\R$?`,
          multi: [[R`If $f(0)=f(2)$, then $f'(c)=0$ for some $c\in(0,2)$`, true], [R`If $f'(x)=0$ for all $x$, then $f$ is constant`, true], [R`If $f''(c)=0$, then $f$ has an inflection point at $c$`, false], [R`If $f'(c)=0$ and $f''(c)>0$, then $f(c)$ is the absolute minimum`, false], [R`If $f''>0$ everywhere and $f'(c)=0$, then $f(c)$ is the absolute minimum`, true]],
          hint: R`Test the suspicious ones on $x^4$ and on a cubic.`,
          why: [R`The first two are Rolle's theorem and a consequence of the Mean Value Theorem.`, R`$x^4$ has $f''(0)=0$ with no inflection. $x^3-3x$ has a local min at $1$ but is unbounded below.`, R`If $f''>0$ everywhere, $f'$ is increasing, so it is negative before $c$ and positive after. That makes $f(c)$ the absolute minimum.`],
        },
      ],
    },

    optimize: {
      guide: {
        ideas: [
          R`An optimization problem has an **objective** (what to make largest or smallest) and usually a **constraint** (an equation tying the variables).`,
          R`On a closed interval, the answer is at a critical point or an endpoint: compare values.`,
          R`On an open interval, if there is only **one** critical point and it is a local min (or max), it is the absolute min (or max).`,
          R`Minimizing a distance is the same as minimizing its square.`,
        ],
        approach: [
          R`Draw and label. Write the objective as a formula.`,
          R`Use the constraint to get the objective in **one** variable, and write down which values of it make sense.`,
          R`Differentiate, set equal to zero, solve.`,
          R`Justify: check endpoints, or the sign of the first or second derivative. Then answer what was asked (a length? an area? a cost?).`,
        ],
        ex: {
          q: R`A rectangle has two corners on the $x$-axis and two on $y=12-x^2$. Find its largest area.`,
          s: [R`If the right corner is at $x$, the area is $A=2x(12-x^2)=24x-2x^3$ for $0\le x\le\sqrt{12}$.`, R`$A'=24-6x^2=0$ at $x=2$.`, R`$A=0$ at both ends, so $x=2$ gives the max: $A=4\cdot8$.`],
          a: R`$32$`,
          fig: fig.plot({ x: [-4, 4], y: [-1, 13], fns: [{ f: (x) => 12 - x * x }], polys: [{ pts: [[-2, 0], [2, 0], [2, 8], [-2, 8]], c: 2 }], h: 200 }),
        },
        traps: [
          R`Don't differentiate while two variables are still present. Substitute the constraint first.`,
          R`A critical point outside the allowed interval doesn't count. Then an endpoint wins.`,
          R`Answering with $x$ when the question wants the maximum area.`,
        ],
      },
      qs: [
        (r) => {
          const n = r.int(1, 3), L = 4 * (n + 1) * r.int(5, 20), w = L / (2 * (n + 1)), A = (w * L) / 2;
          return {
            q: R`A farmer has ${L} m of fence for a rectangular field along a straight river (no fence on the river side).${n > 1 ? ` The field is also split by ${n - 1} inner fence${n > 2 ? "s" : ""} perpendicular to the river.` : ""} What is the largest total area, in m$^2$?`, a: A,
            fig: fig.draw(300, 150, [fig.P.line(10, 30, 290, 30, { c: 1, w: 5 }), fig.P.text(150, 14, "river", { c: 1 }), fig.P.poly([[50, 32], [50, 130], [250, 130], [250, 32]], { open: true, c: 2 }), ...Array.from({ length: n - 1 }, (_, i) => fig.P.line(50 + (200 * (i + 1)) / n, 32, 50 + (200 * (i + 1)) / n, 130, { c: 2 })), fig.P.text(38, 80, "x"), fig.P.text(150, 142, "y")]),
            v: (() => { let b = 0; for (let x = 0; x <= L; x += 0.5) b = Math.max(b, x * (L - (n + 1) * x)); return b; })(),
            hint: R`Let $x$ be each side perpendicular to the river. There are ${n + 1} of them.`,
            why: [R`$${n + 1}x+y=${L}$, so $A=x(${L}-${n + 1}x)=${L}x-${n + 1}x^2$.`, R`$A'=${L}-${2 * (n + 1)}x=0$ gives $x=${w}$, and $y=${L / 2}$.`, R`$A''<0$, so this is the maximum: $${w}\cdot${L / 2}=${A}$ m$^2$.`],
          };
        },
        (r) => {
          const k = r.int(1, 6), s = 6 * k;
          return {
            q: R`Equal squares of side $x$ are cut from the corners of a ${s} cm by ${s} cm card, and the sides are folded up to make an open box. Find the $x$ that gives the largest volume, and that volume.`,
            fig: fig.draw(230, 180, [fig.P.rect(45, 15, 150, 150, { c: 1 }), ...[[45, 15], [165, 15], [45, 135], [165, 135]].map(([x, y]) => fig.P.rect(x, y, 30, 30, { c: 2, fill: true })), fig.P.rect(75, 45, 90, 90, { c: 1, dash: true }), fig.P.text(60, 30, "x"), fig.P.text(212, 90, s)]),
            a: [k, 16 * k ** 3], labels: ["x", "V"], v: (() => { let b = [0, 0]; for (let i = 0; i <= 3000; i++) { const x = (i * s) / 6000, v = x * (s - 2 * x) ** 2; if (v > b[1]) b = [x, v]; } return near(b[0], k, 1e-2) && near(b[1], 16 * k ** 3, 1e-4); })(),
            hint: R`$V=x(${s}-2x)^2$ for $0\le x\le${s / 2}$.`,
            why: [R`$V=x(${s}-2x)^2$ and $V'=(${s}-2x)^2-4x(${s}-2x)=(${s}-2x)(${s}-6x)$.`, R`Zeros: $x=${s / 2}$ (no box left, $V=0$) and $x=${k}$.`, R`$V=0$ at both ends, so $x=${k}$ wins: $V=${k}\cdot${4 * k}^2=${16 * k ** 3}$ cm$^3$.`],
          };
        },
        (r) => {
          const k = r.int(2, 9), V0 = 2 * k ** 3;
          return {
            lv: 2, q: R`A closed cylindrical can must hold $${V0}\pi$ cm$^3$. Find the radius and height that use the least metal (total surface area).`, a: [k, 2 * k], labels: ["r", "h"],
            v: ((S) => S(k) < S(k + 0.01) && S(k) < S(k - 0.01))((x) => 2 * Math.PI * x * x + (2 * Math.PI * V0) / x),
            hint: R`$\pi r^2h=${V0}\pi$ gives $h$. Put it into $S=2\pi r^2+2\pi rh$.`,
            why: [R`$h=\frac{${V0}}{r^2}$, so $S=2\pi r^2+\frac{${2 * V0}\pi}{r}$.`, R`$S'=4\pi r-\frac{${2 * V0}\pi}{r^2}=0$ gives $r^3=${V0 / 2}$, so $r=${k}$.`, R`$S''>0$ for $r>0$, so it is the minimum. Then $h=\frac{${V0}}{${k * k}}=${2 * k}$: height equals diameter.`],
          };
        },
        (r) => {
          const n = r.int(1, 12), a = f.fr(2 * n + 1, 2), N = f.sq(n);
          return {
            lv: 2, q: R`Find the point on $y=\sqrt x$ closest to $\left(${f.frac(2 * n + 1, 2)},0\right)$.`, a: [n, f.rootA(n)], labels: ["x", "y"],
            v: ((D) => D(n) < D(n + 0.01) && D(n) < D(n - 0.01))((x) => (x - n - 0.5) ** 2 + x),
            hint: R`Minimize the squared distance $D=(x-a)^2+(\sqrt x)^2$.`,
            why: [R`$D(x)=\left(x-${f.frac(2 * n + 1, 2)}\right)^2+x$.`, R`$D'=2x-${2 * n + 1}+1=0$ gives $x=${n}$. $D''=2>0$, so it is the minimum.`, R`$y=\sqrt{${n}}${N[0] > 1 ? "=" + f.root(n) : ""}$.`],
            whyfig: fig.plot({ x: [0, 2 * n + 2], y: [-0.5, Math.sqrt(2 * n + 2) + 0.6], fns: [{ f: Math.sqrt }], segs: [[n + 0.5, 0, n, Math.sqrt(n)]], pts: [[n + 0.5, 0], [n, Math.sqrt(n)]], h: 180 }),
          };
        },
        (r) => {
          const k = r.int(1, 5), c = r.int(1, 2), H = 3 * c * k * k;
          return {
            lv: 2, q: R`A rectangle has its base on the $x$-axis and its upper corners on $y=${H}-${f.co(c)}x^2$. Find the largest possible area.`, a: 4 * c * k ** 3,
            fig: fig.plot({ x: [-2 * k, 2 * k], y: [-0.08 * H, 1.1 * H], fns: [{ f: (x) => H - c * x * x }], polys: [{ pts: [[-0.7 * k, 0], [0.7 * k, 0], [0.7 * k, H - c * 0.49 * k * k], [-0.7 * k, H - c * 0.49 * k * k]], c: 2 }], h: 190 }),
            v: (() => { let b = 0; for (let i = 0; i <= 18000; i++) { const x = (i * k) / 10000; b = Math.max(b, 2 * x * (H - c * x * x)); } return b; })(),
            hint: R`With the right corner at $x$, the width is $2x$ and the height is $${H}-${f.co(c)}x^2$.`,
            why: [R`$A=2x(${H}-${f.co(c)}x^2)=${2 * H}x-${2 * c}x^3$.`, R`$A'=${2 * H}-${6 * c}x^2=0$ gives $x^2=${k * k}$, $x=${k}$.`, R`The height is $${H}-${c * k * k}=${2 * c * k * k}$, so $A=${2 * k}\cdot${2 * c * k * k}=${4 * c * k ** 3}$. The ends $x=0$ and $y=0$ give area $0$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), b = r.int(2, 4), m = k % 2 ? r.pick([2, 4]) : r.pick([1, 2, 4]), a = b * m, V0 = (m * k ** 3) / 2, h = V0 / (k * k);
          return {
            lv: 2, q: R`An open-topped box with a square base must hold ${V0} m$^3$. The base costs ${a} dollars per m$^2$ and the sides ${b} dollars per m$^2$. Find the base edge $x$ that minimizes the cost, and that cost in dollars.`,
            a: [k, 3 * a * k * k], labels: ["x", R`\text{cost}`], v: ((C) => near(C(k), 3 * a * k * k) && C(k) < C(k + 0.01) && C(k) < C(k - 0.01))((x) => a * x * x + (4 * b * V0) / x),
            hint: R`Cost $=${a}x^2+${b}\cdot4xh$, and $x^2h=${V0}$.`,
            why: [R`$h=\frac{${V0}}{x^2}$, so $C(x)=${f.co(a)}x^2+\frac{${4 * b * V0}}{x}$ for $x>0$.`, R`$C'=${2 * a}x-\frac{${4 * b * V0}}{x^2}=0$ gives $x^3=${k ** 3}$, so $x=${k}$ (and $h=${f.frac(m * k, 2)}$).`, R`$C''>0$, so this is the minimum: $C=${a}\cdot${k * k}+\frac{${4 * b * V0}}{${k}}=${3 * a * k * k}$ dollars.`],
          };
        },
        (r) => {
          const [s, u, d, num3] = r.pick([[3, 5, 4, 3], [4, 5, 3, 4], [5, 13, 12, 5]]), m = r.int(1, 4), off = d * m, x = num3 * m, L = x + r.int(2, 9);
          return {
            lv: 3, q: R`You are in a boat ${off} km from the nearest point $P$ of a straight shore. Your destination is ${L} km along the shore from $P$. You row at ${s} km/h and walk at ${u} km/h. How far from $P$ should you land to arrive soonest?`,
            fig: fig.draw(320, 130, [fig.P.line(10, 110, 310, 110, { c: 0, w: 3 }), fig.P.line(40, 20, 40, 110, { dash: true, c: 0 }), fig.P.line(40, 20, 150, 110, { c: 1 }), fig.P.line(150, 110, 290, 110, { c: 2, w: 4 }), fig.P.dot(40, 20, "boat", { dx: 24, dy: -4 }), fig.P.dot(40, 110, "P", { dy: 12, dx: 0 }), fig.P.dot(290, 110, "", {}), fig.P.text(95, 121, "x"), fig.P.text(22, 65, off)]),
            a: x, v: ((t) => t(x) < t(x + 0.01) && t(x) < t(x - 0.01))((z) => Math.hypot(off, z) / s + (L - z) / u),
            hint: R`Time $=\frac{\sqrt{${off * off}+x^2}}{${s}}+\frac{${L}-x}{${u}}$.`,
            why: [R`$T'(x)=\frac{x}{${s}\sqrt{${off * off}+x^2}}-\frac1{${u}}=0$.`, R`So $${u}x=${s}\sqrt{${off * off}+x^2}$. Square: $${u * u - s * s}x^2=${s * s * off * off}$, so $x=${x}$.`, R`$T'$ is negative before $${x}$ and positive after, and $${x}<${L}$, so this is the minimum. (The walking distance ${L} km doesn't affect the landing point.)`],
          };
        },
        (r) => {
          const L = r.pick([10, 20, 30, 40, 60, 100]);
          return {
            lv: 3, q: R`A ${L} cm wire is cut into at most two pieces. One is bent into a circle, the other into a square. How should it be cut to make the total enclosed area as **large** as possible?`,
            mc: [R`Don't cut it: use all ${L} cm for the circle`, R`Don't cut it: use all ${L} cm for the square`, R`Use $\frac{${L}\pi}{\pi+4}$ cm for the circle, where $A'=0$`, R`Cut it in half`],
            v: ((A) => [...Array(101).keys()].every((i) => A((L * i) / 100) <= A(L) + 1e-9))((x) => (x * x) / (4 * Math.PI) + ((L - x) / 4) ** 2),
            hint: R`Write the area in terms of the circle's share $x$. What is the sign of $A''$?`,
            why: [R`With $x$ cm for the circle, $A=\frac{x^2}{4\pi}+\frac{(${L}-x)^2}{16}$ on $[0,${L}]$.`, R`$A''=\frac1{2\pi}+\frac18>0$, so the point where $A'=0$ is the **minimum**. The maximum is at an endpoint.`, R`All circle: $\frac{${L * L}}{4\pi}\approx${f.num((L * L) / 4 / Math.PI, 1)}$. All square: $\frac{${L * L}}{16}=${f.num((L * L) / 16, 1)}$. The circle wins.`],
          };
        },
      ],
    },

    integrals: {
      guide: {
        ideas: [
          R`$\displaystyle\int_a^bf(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^nf(x_i)\,\Delta x$ is **signed** area: parts below the axis count as negative.`,
          R`**FTC, part 1:** if $f$ is continuous, $\displaystyle\frac{d}{dx}\int_a^xf(t)\,dt=f(x)$.`,
          R`**FTC, part 2:** $\displaystyle\int_a^bf(x)\,dx=F(b)-F(a)$ for any antiderivative $F$ of a continuous $f$.`,
          R`Integrating a rate gives net change: $\displaystyle\int_a^bv(t)\,dt$ is displacement, $\displaystyle\int_a^b|v(t)|\,dt$ is distance travelled.`,
          R`Average value of $f$ on $[a,b]$: $\displaystyle\frac1{b-a}\int_a^bf(x)\,dx$.`,
        ],
        approach: [
          R`Rewrite as powers, use $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\ne-1$ and $\int\frac1x\,dx=\ln|x|+C$. Check by differentiating.`,
          R`For $\frac{d}{dx}\int_a^{g(x)}f$, use $f(g(x))\,g'(x)$. A variable lower limit brings a minus sign.`,
          R`For total area or distance, find where the function changes sign and split there.`,
          R`To recognize a limit of sums, spot $\Delta x$ (usually $\frac{b-a}{n}$) and replace $x_i$ by $x$.`,
        ],
        ex: [
          { q: R`Compute $\displaystyle\int_1^3(x^2-2x)\,dx$.`, s: [R`$F(x)=\frac{x^3}3-x^2$.`, R`$F(3)-F(1)=(9-9)-\left(\frac13-1\right)=\frac23$.`], a: R`$\frac23$` },
          { q: R`Differentiate $\displaystyle\int_0^{x^2}\cos(t^3)\,dt$.`, s: [R`Evaluate the integrand at the upper limit: $\cos(x^6)$.`, R`Multiply by $(x^2)'=2x$.`], a: R`$2x\cos(x^6)$` },
        ],
        traps: [
          R`FTC part 2 needs the integrand continuous on all of $[a,b]$. It fails for $\frac1{x^2}$ on $[-1,1]$.`,
          R`Don't forget $+C$ on indefinite integrals, and never add it to definite ones.`,
          R`The integral of a product is not the product of integrals.`,
        ],
        fig: fig.plot({ x: [-0.3, 4.4], y: [-2.2, 4], fns: [{ f: (x) => x * x - 4 * x + 3, label: "v(t)", at: 4.1 }], area: [{ f: (x) => x * x - 4 * x + 3, a: 0, b: 1, c: 1 }, { f: (x) => x * x - 4 * x + 3, a: 1, b: 3, c: 2 }, { f: (x) => x * x - 4 * x + 3, a: 3, b: 4, c: 1 }], labels: [[0.33, 0.6, "+"], [2, -0.45, "−"], [3.72, 0.5, "+"]] }),
        figcap: R`The integral adds the areas with signs: $\frac43-\frac43+\frac43$.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 4), n = r.int(2, 4), b = r.nz(-6, 6), c = r.int(1, 5), A = `${a}x^${n + 1}+${b}*ln(abs(x))+${2 * c}x^(3/2)`;
          return {
            q: R`Find $\displaystyle\int\left(${a * (n + 1)}x^{${n}}${b < 0 ? "-" : "+"}\frac{${Math.abs(b)}}{x}+${3 * c}\sqrt x\right)dx$ for $x>0$.`, a: A, plusC: true, dom: "pos", v: (x) => a * (n + 1) * x ** n + b / x + 3 * c * Math.sqrt(x),
            hint: R`Integrate term by term. Write $\sqrt x=x^{1/2}$.`,
            why: [R`$\int${a * (n + 1)}x^{${n}}dx=\frac{${a * (n + 1)}}{${n + 1}}x^{${n + 1}}=${f.co(a)}x^{${n + 1}}$.`, R`$\int\frac{${b}}{x}dx=${f.co(b)}\ln|x|$, because the power rule would divide by $0$.`, R`$\int${3 * c}x^{1/2}dx=${3 * c}\cdot\frac23x^{3/2}=${2 * c}x^{3/2}$. Add them up, plus $C$.`],
          };
        },
        (r) => {
          const a = r.int(-2, 1), b = a + r.int(1, 3), p = r.int(1, 4), q = r.nz(-6, 6), c = r.nz(-6, 6), F = (x) => 2 * p * x ** 3 + 3 * q * x * x + 6 * c * x, n = F(b) - F(a);
          return {
            q: R`Evaluate $\displaystyle\int_{${a}}^{${b}}\left(${f.poly([p, q, c])}\right)dx$.`, a: f.fr(n, 6), v: num.int((x) => p * x * x + q * x + c, a, b),
            hint: R`Find an antiderivative $F$ and compute $F(${b})-F(${a})$.`,
            why: [R`$F(x)=${T(`${f.fr(p, 3)}*x^3+${f.fr(q, 2)}*x^2+${c}x`)}$.`, R`$F(${b})=${f.frac(F(b), 6)}$ and $F(${a})=${f.frac(F(a), 6)}$.`, R`Subtract: $F(${b})-F(${a})=${f.frac(n, 6)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), [g, G] = r.pick([["sin(U2)", (t) => Math.sin(t * t)], ["sqrt(1+U3)", (t) => Math.sqrt(1 + t ** 3)], ["e^(-U2)", (t) => Math.exp(-t * t)], ["1/(1+U4)", (t) => 1 / (1 + t ** 4)]]), low = r.bool(), a = r.int(0, 3), s = low ? -1 : 1, sub = (v, m) => g.replace(/U(\d)/, (_, p) => `${v}^${p * m}`);
          const A = `${s * n}x^${n - 1}*${g.startsWith("1/") ? "(" : ""}${sub("x", n)}${g.startsWith("1/") ? ")" : ""}`;
          return {
            lv: 2, q: R`Find $\displaystyle\frac{d}{dx}\int_{${low ? `x^{${n}}` : a}}^{${low ? a : `x^{${n}}`}}${T(sub("t", 1))}\,dt$.`, a: A, at: [0.6, 0.9, 1.2], v: (x) => s * num.d((u) => num.int(G, a, u ** n, 400), x),
            hint: low ? R`Swap the limits first. That changes the sign.` : R`FTC part 1 together with the chain rule.`,
            why: [...(low ? [R`Swapping limits gives $-\int_{${a}}^{x^{${n}}}$.`] : []), R`Evaluate the integrand at $t=x^{${n}}$: $${T(sub("x", n))}$.`, R`Multiply by $(x^{${n}})'=${n}x^{${n - 1}}$. The constant limit $${a}$ contributes nothing.`, R`Result: $${T(A)}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 1), a = r.int(1, 4), b = r.int(2, 5), p = r.int(2, 4);
          if (k) return {
            lv: 2, q: R`Evaluate $\displaystyle\lim_{n\to\infty}\sum_{i=1}^n\frac{${b}}{n}\left(${a}+\frac{${b}i}{n}\right)^{2}$.`, a: f.fr((a + b) ** 3 - a ** 3, 3), v: num.int((x) => x * x, a, a + b),
            hint: R`This is a Riemann sum with $\Delta x=\frac{${b}}n$ and $x_i=${a}+\frac{${b}i}{n}$.`,
            why: [R`$x_i$ runs from near $${a}$ up to $${a + b}$ and each term is $x_i^2\,\Delta x$.`, R`So the limit is $\int_{${a}}^{${a + b}}x^2\,dx=\frac{${a + b}^3-${a}^3}{3}$.`, R`$=\frac{${(a + b) ** 3}-${a ** 3}}{3}=${f.frac((a + b) ** 3 - a ** 3, 3)}$.`],
          };
          return {
            lv: 2, q: R`Evaluate $\displaystyle\lim_{n\to\infty}\frac{${a}}{n^{${p + 1}}}\left(1^{${p}}+2^{${p}}+\cdots+n^{${p}}\right)$.`, a: f.fr(a, p + 1), v: near((a * num.sum((i) => i ** p, 1, 20000)) / 20000 ** (p + 1), a / (p + 1), 1e-3),
            hint: R`Write each term as $\left(\frac in\right)^{${p}}\cdot\frac1n$.`,
            why: [R`The expression equals $${a === 1 ? "" : a}\sum_{i=1}^n\left(\frac in\right)^{${p}}\frac1n$.`, R`That is a Riemann sum for $x^{${p}}$ on $[0,1]$ with $\Delta x=\frac1n$.`, R`Limit: $${a}\int_0^1x^{${p}}dx=${f.frac(a, p + 1)}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 3), q = p + r.int(1, 2), b = q + r.int(0, 2), v = (t) => 6 * (t - p) * (t - q), S = (t) => 2 * t ** 3 - 3 * (p + q) * t * t + 6 * p * q * t, D = S(b), tot = Math.abs(S(p)) + Math.abs(S(q) - S(p)) + Math.abs(S(b) - S(q));
          return {
            lv: 2, q: R`A particle moves with velocity $v(t)=${f.poly([6, -6 * (p + q), 6 * p * q], "t")}$ m/s. Find its displacement and the total distance travelled for $0\le t\le${b}$.`,
            a: [D, tot], labels: [R`\text{displacement}`, R`\text{distance}`], v: [num.int(v, 0, b), num.int((t) => Math.abs(v(t)), 0, p) + num.int((t) => Math.abs(v(t)), p, q) + num.int((t) => Math.abs(v(t)), q, b)],
            hint: R`$v(t)=6(t-${p})(t-${q})$. The particle turns round where $v$ changes sign.`,
            why: [R`$s(t)=${f.poly([2, -3 * (p + q), 6 * p * q, 0], "t")}$ is an antiderivative with $s(0)=0$, so the displacement is $s(${b})=${D}$.`, R`It turns at $t=${p}$ and $t=${q}$, with $s(${p})=${S(p)}$ and $s(${q})=${S(q)}$.`, R`Distance: $${S(p)}+|${S(q)}-${S(p)}|${b > q ? `+|${D}-${f.par(S(q))}|` : ""}=${tot}$ m.`],
          };
        },
        (r) => {
          const h = r.int(1, 3), k = r.int(1, 3), g = (x) => (x < 2 ? h : x < 4 ? h - ((h + k) * (x - 2)) / 2 : -k + (k * (x - 4)) / 2), z = 2 + (2 * h) / (h + k), G6 = 2 * h + (h - k) - k;
          return {
            lv: 2, q: R`Let $g(x)=\displaystyle\int_0^xf(t)\,dt$, with $f$ as graphed (line segments through $(0,${h})$, $(2,${h})$, $(4,-${k})$, $(6,0)$). Find $g(6)$ and the $x$ in $[0,6]$ where $g$ is largest.`,
            fig: fig.plot({ x: [0, 6.4], y: [-k - 1, h + 1], step: [1, 1], fns: [{ f: g, to: 6, label: "f", at: 1 }], area: [{ f: g, a: 0, b: z }, { f: g, a: z, b: 6, c: 2 }], h: 200 }),
            a: [G6, f.fr(2 * h + 2 * (h + k), h + k)], labels: ["g(6)", "x"], v: near(num.int(g, 0, 2) + num.int(g, 2, 4) + num.int(g, 4, 6), G6) && near(g(z), 0) && near(V(f.fr(4 * h + 2 * k, h + k)), z),
            hint: R`$g'(x)=f(x)$, so $g$ rises while $f>0$. For $g(6)$ add signed areas.`,
            why: [R`Signed areas: $[0,2]$ gives $${2 * h}$. On $[2,4]$ the average height is $\frac{${h}-${k}}{2}$, giving $${h - k}$. On $[4,6]$ the triangle gives $-${k}$.`, R`$g(6)=${2 * h}${f.sg(h - k)}-${k}=${G6}$.`, R`$g'=f$ changes from $+$ to $-$ where the middle segment crosses zero: $${h}-\frac{${h + k}}{2}(x-2)=0$, so $x=${f.frac(4 * h + 2 * k, h + k)}$.`],
          };
        },
        (r) => {
          const z = r.int(0, 2), b = r.int(2, 6), k = r.int(1, 6);
          const C = [
            [`${f.poly([3 * k, 0, 0])}`, `[0,${b}]`, k * b * b, (x) => 3 * k * x * x, b, [R`$\frac1{${b}}\int_0^{${b}}${3 * k}x^2dx=\frac{1}{${b}}\cdot${k}\cdot${b}^3$.`, R`$=${k}\cdot${b * b}=${k * b * b}$.`]],
            [R`${k === 1 ? "" : k}\sin x`, R`[0,\pi]`, `${2 * k}/pi`, (x) => k * Math.sin(x), Math.PI, [R`$\int_0^\pi\sin x\,dx=-\cos\pi+\cos0=2$.`, R`So the average is $\frac1\pi\cdot${k}\cdot2=\frac{${2 * k}}\pi\approx${f.num((2 * k) / Math.PI, 3)}$.`]],
            [R`${6 * k}\sqrt x`, `[0,${b * b}]`, 4 * k * b, (x) => 6 * k * Math.sqrt(x), b * b, [R`$\int_0^{${b * b}}${6 * k}x^{1/2}dx=${4 * k}x^{3/2}\Big|_0^{${b * b}}=${4 * k}\cdot${b ** 3}$.`, R`Divide by the length $${b * b}$: $${4 * k}\cdot${b}=${4 * k * b}$.`]],
          ][z];
          return { q: R`Find the average value of $f(x)=${C[0]}$ on $${C[1]}$.`, a: C[2], v: near(num.int(C[3], 0, C[4], 20000) / C[4], V(C[2]), 1e-5), hint: R`Average value is $\frac1{b-a}\int_a^bf(x)\,dx$.`, why: C[5] };
        },
        {
          lv: 3, q: R`The graph of $\frac1{x^2}$ is above the axis, yet this computation gives a negative area. Which step is wrong?`,
          keep: true, ans: 1,
          mc: [R`$F(x)=-\frac1x$ satisfies $F'(x)=\frac1{x^2}$ for $x\ne0$`, R`So $\displaystyle\int_{-1}^1\frac{dx}{x^2}=F(1)-F(-1)$ by the Fundamental Theorem`, R`$F(1)-F(-1)=-1-1$`, R`$-1-1=-2$`],
          hint: R`What does the Fundamental Theorem need on $[-1,1]$?`,
          why: [R`The theorem needs the integrand to be continuous on the whole interval $[-1,1]$. Here $\frac1{x^2}$ blows up at $0$.`, R`The arithmetic in the later steps is fine, but they inherit the mistake. The integral is improper, and it diverges to $+\infty$.`],
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-5, 5), v0 = r.int(-5, 8), s0 = r.int(-5, 9), A = `${a}x^3+${b}x^2+${v0}x+${s0}`, F = (x) => a * x ** 3 + b * x * x + v0 * x + s0;
          return {
            q: R`Find $f(x)$ if $f''(x)=${f.poly([6 * a, 2 * b])}$, $f'(0)=${v0}$ and $f(0)=${s0}$.`, a: A, v: near(num.d((y) => num.d((u) => V(A, { x: u }), y, 1e-2), 1.3, 1e-2), 6 * a * 1.3 + 2 * b, 1e-4) && near(V(A, { x: 0 }), s0) && near(num.d((u) => V(A, { x: u }), 0), v0),
            hint: R`Integrate twice. Use $f'(0)$ to fix the first constant before integrating again.`,
            why: [R`$f'(x)=${f.poly([3 * a, 2 * b, 0])}+C$ with $C=f'(0)=${v0}$.`, R`$f(x)=${f.poly([a, b, v0, 0])}+D$ with $D=f(0)=${s0}$.`, R`So $f(x)=${T(A)}$.`],
          };
        },
      ],
    },
  });
})();
