/* Calculus II */
(function () {
  const { f, fig, num } = MQ, R = String.raw, T = MQ.tex, V = MQ.val;
  const near = (a, b, t = 1e-5) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const st = (c, v) => (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
  const pw = (n, v = "x") => (n === 0 ? "1" : n === 1 ? v : `${v}^{${n}}`);
  const inf = (g, a) => num.int((t) => g(a + t / (1 - t)) / (1 - t) ** 2, 0, 1, 4000);

  MQ.add("calc2", {
    subparts: {
      guide: {
        ideas: [
          R`**Substitution** undoes the chain rule: $\displaystyle\int f(g(x))\,g'(x)\,dx=\int f(u)\,du$ with $u=g(x)$, $du=g'(x)\,dx$.`,
          R`**Integration by parts** undoes the product rule: $\displaystyle\int u\,dv=uv-\int v\,du$.`,
          R`For a definite integral, change the limits along with the variable: $x=a$ becomes $u=g(a)$.`,
          R`With parts on $[a,b]$: $\displaystyle\int_a^bu\,dv=uv\Big|_a^b-\int_a^bv\,du$.`,
        ],
        approach: [
          R`Look for an inside function whose derivative is also there, up to a constant. If so, substitute.`,
          R`If it's a product of unlike things ($x\cdot e^x$, $x\cdot\ln x$), use parts. Choose $u$ as the first on this list that appears: logs, inverse trig, powers, trig, exponentials.`,
          R`A power $x^n$ against $e^x$ or a trig function takes $n$ rounds of parts.`,
          R`For $e^{ax}\cos bx$, do parts twice, get the original integral back, and solve for it.`,
        ],
        ex: [
          { q: R`Find $\displaystyle\int x\,e^{x^2}dx$.`, s: [R`$u=x^2$, $du=2x\,dx$, so $x\,dx=\frac12du$.`, R`$\frac12\int e^u\,du=\frac12e^u+C$.`], a: R`$\frac12e^{x^2}+C$` },
          { q: R`Find $\displaystyle\int x\,e^{x}dx$.`, s: [R`$u=x$, $dv=e^xdx$, so $du=dx$, $v=e^x$.`, R`$xe^x-\int e^xdx=xe^x-e^x+C$.`], a: R`$(x-1)e^x+C$` },
        ],
        traps: [
          R`After substituting, no $x$ may be left. If one is, rewrite it in terms of $u$.`,
          R`$\int\ln x\,dx$ is a parts problem with $u=\ln x$, $dv=dx$. It is not $\frac1x$.`,
          R`Don't switch $u$ and $dv$ between the two rounds of parts. You'd undo the first round and get $0=0$.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(2, 7), n = r.int(3, 6), k = r.int(2, 5), z = r.int(0, 3);
          const C = [
            [`x*(x^2+${a})^${n}`, `(x^2+${a})^${n + 1}/${2 * (n + 1)}`, `x^2+${a}`, "2x\\,dx", R`\frac12\int u^{${n}}du=\frac{u^{${n + 1}}}{${2 * (n + 1)}}`],
            [`x^2/(x^3+${a})`, `ln(abs(x^3+${a}))/3`, `x^3+${a}`, "3x^2\\,dx", R`\frac13\int\frac{du}u=\frac13\ln|u|`],
            [`ln(x)^${n}/x`, `ln(x)^${n + 1}/${n + 1}`, "\\ln x", "\\frac1x\\,dx", R`\int u^{${n}}du=\frac{u^{${n + 1}}}{${n + 1}}`],
            [`cos(x)*e^(${k}sin(x))`, `e^(${k}sin(x))/${k}`, `${k}\\sin x`, `${k}\\cos x\\,dx`, R`\frac1{${k}}\int e^udu=\frac1{${k}}e^u`],
          ][z];
          return {
            q: R`Find $\displaystyle\int ${T(C[0])}\,dx$${z === 2 ? " for $x>0$" : ""}.`, a: C[1], plusC: true, dom: "pos", v: (x) => V(C[0], { x }),
            hint: R`Which part has its derivative sitting next to it? Let $u$ be that part.`,
            why: [R`Let $u=${C[2]}$, so $du=${C[3]}$.`, R`The integral becomes $${C[4]}+C$.`, R`Put $u$ back: $${T(C[1])}+C$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 6, 10], [6, 8, 10], [12, 5, 13]]), z = r.bool();
          const n = z ? c - b : c ** 3 - b ** 3, d = z ? 1 : 3;
          return {
            q: R`Evaluate $\displaystyle\int_0^{${a}}${z ? R`\frac{x}{\sqrt{x^2+${b * b}}}` : R`x\sqrt{x^2+${b * b}}`}\,dx$.`, a: f.fr(n, d), v: num.int((x) => (z ? x / Math.sqrt(x * x + b * b) : x * Math.sqrt(x * x + b * b)), 0, a),
            hint: R`$u=x^2+${b * b}$. Change the limits too.`,
            why: [R`$u=x^2+${b * b}$, $x\,dx=\frac12du$. Limits: $x=0\to u=${b * b}$, $x=${a}\to u=${c * c}$.`, z ? R`$\frac12\int_{${b * b}}^{${c * c}}u^{-1/2}du=\sqrt u\,\Big|_{${b * b}}^{${c * c}}$.` : R`$\frac12\int_{${b * b}}^{${c * c}}u^{1/2}du=\frac13u^{3/2}\Big|_{${b * b}}^{${c * c}}$.`, z ? R`$=${c}-${b}=${n}$.` : R`$=\frac{${c ** 3}-${b ** 3}}{3}=${f.frac(n, 3)}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 6), c = r.int(1, 4), z = r.int(0, 2);
          const C = [
            [`${c}x*e^(${k}x)`, `${f.fr(c, k)}*x*e^(${k}x)-${f.fr(c, k * k)}*e^(${k}x)`, `e^{${k}x}`, R`\frac1{${k}}e^{${k}x}`, "-", R`\frac1{${k}}e^{${k}x}`],
            [`${c}x*cos(${k}x)`, `${f.fr(c, k)}*x*sin(${k}x)+${f.fr(c, k * k)}*cos(${k}x)`, R`\cos(${k}x)`, R`\frac1{${k}}\sin(${k}x)`, "-", R`\frac1{${k}}\sin(${k}x)`],
            [`${c}x*sin(${k}x)`, `-${f.fr(c, k)}*x*cos(${k}x)+${f.fr(c, k * k)}*sin(${k}x)`, R`\sin(${k}x)`, R`-\frac1{${k}}\cos(${k}x)`, "+", R`\frac1{${k}}\cos(${k}x)`],
          ][z], cc = c === 1 ? "" : c;
          return {
            q: R`Find $\displaystyle\int ${T(C[0])}\,dx$.`, a: C[1], plusC: true, v: (x) => V(C[0], { x }),
            hint: R`Parts with $u=${cc}x$.`,
            why: [R`$u=${cc}x$, $dv=${C[2]}\,dx$, so $du=${cc}\,dx$ and $v=${C[3]}$.`, R`$uv-\int v\,du=${cc}x\left(${C[3]}\right)${C[4]}${cc}\int ${C[5]}\,dx$.`, R`Integrate once more: $${T(C[1])}+C$.`],
          };
        },
        (r) => {
          const n = r.int(1, 5), m = n + 1, d = r.bool(), b = r.int(2, 4);
          if (d) return {
            lv: 2, q: R`Evaluate $\displaystyle\int_1^{e^{${b}}}${n === 1 ? "x" : `x^{${n}}`}\ln x\,dx$.`, a: `(${b * m - 1}*e^(${b * m})+1)/${m * m}`, v: near(num.int((t) => t * Math.exp(m * t), 0, b), V(`(${b * m - 1}*e^(${b * m})+1)/${m * m}`)),
            hint: R`Parts with $u=\ln x$ and $dv=${n === 1 ? "x" : `x^{${n}}`}\,dx$.`,
            why: [R`An antiderivative is $\frac{x^{${m}}}{${m}}\ln x-\int\frac{x^{${m}}}{${m}}\cdot\frac1x\,dx=\frac{x^{${m}}}{${m}}\ln x-\frac{x^{${m}}}{${m * m}}$.`, R`At $x=e^{${b}}$ we have $\ln x=${b}$ and $x^{${m}}=e^{${b * m}}$: $\frac{${b}e^{${b * m}}}{${m}}-\frac{e^{${b * m}}}{${m * m}}=\frac{${b * m - 1}e^{${b * m}}}{${m * m}}$.`, R`At $x=1$ it is $-\frac1{${m * m}}$. Subtract: $\frac{${b * m - 1}e^{${b * m}}+1}{${m * m}}$.`],
          };
          return {
            lv: 2, q: R`Find $\displaystyle\int ${n === 1 ? "x" : `x^{${n}}`}\ln x\,dx$ for $x>0$.`, a: `x^${m}*ln(x)/${m}-x^${m}/${m * m}`, plusC: true, dom: "pos", v: (x) => x ** n * Math.log(x),
            hint: R`Let $u=\ln x$. Its derivative is simpler than it is.`,
            why: [R`$u=\ln x$, $dv=x^{${n}}dx$, so $du=\frac1xdx$, $v=\frac{x^{${m}}}{${m}}$.`, R`$\frac{x^{${m}}}{${m}}\ln x-\int\frac{x^{${n}}}{${m}}dx$.`, R`$=\frac{x^{${m}}}{${m}}\ln x-\frac{x^{${m}}}{${m * m}}+C$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 4), b = r.int(1, 5), d = a * a + b * b, cs = r.bool(), A = cs ? `e^(${a}x)*(${a}cos(${b}x)+${b}sin(${b}x))/${d}` : `e^(${a}x)*(${a}sin(${b}x)-${b}cos(${b}x))/${d}`, E = `e^{${f.co(a)}x}`, B = f.co(b) + "x", A2 = a * a === 1 ? "" : `${a * a}`;
          return {
            lv: 2, q: R`Find $\displaystyle\int ${E}\,${cs ? "\\cos" : "\\sin"}(${B})\,dx$.`, a: A, plusC: true, v: (x) => Math.exp(a * x) * (cs ? Math.cos(b * x) : Math.sin(b * x)),
            hint: R`Call it $I$. Two rounds of parts bring $I$ back.`,
            why: [
              R`Take $u=${E}$ both times. Multiply the result by $${b * b}$ to clear fractions:`,
              cs ? R`$${f.co(b * b)}I=${f.co(b)}${E}\sin(${B})${st(a, E)}\cos(${B})-${A2}I$.` : R`$${f.co(b * b)}I=-${f.co(b)}${E}\cos(${B})${st(a, E)}\sin(${B})-${A2}I$.`,
              R`Move $${A2}I$ across: $${d}I=${T(cs ? `e^(${a}x)*(${a}cos(${b}x)+${b}sin(${b}x))` : `e^(${a}x)*(${a}sin(${b}x)-${b}cos(${b}x))`)}$.`, R`Divide by $${d}$ and add $C$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), z = r.bool(), A = z ? `x*arctan(${k}x)-ln(1+${k * k}x^2)/${2 * k}` : `2*(${k}*sqrt(x)-1)*e^(${k}sqrt(x))/${k * k}`;
          return z ? {
            lv: 2, q: R`Find $\displaystyle\int\arctan(${k}x)\,dx$.`, a: A, plusC: true, v: (x) => Math.atan(k * x),
            hint: R`Parts with $dv=dx$.`,
            why: [R`$u=\arctan(${k}x)$, $dv=dx$, so $du=\frac{${k}}{1+${k * k}x^2}dx$, $v=x$.`, R`$x\arctan(${k}x)-\int\frac{${k}x}{1+${k * k}x^2}dx$.`, R`For the last integral $w=1+${k * k}x^2$, $dw=${2 * k * k}x\,dx$, giving $\frac{1}{${2 * k}}\ln(1+${k * k}x^2)$.`, R`Total: $${T(A)}+C$.`],
          } : {
            lv: 3, q: R`Find $\displaystyle\int e^{${k}\sqrt x}\,dx$ for $x>0$.`, a: A, plusC: true, dom: "pos", v: (x) => Math.exp(k * Math.sqrt(x)),
            hint: R`Substitute $t=\sqrt x$ first.`,
            why: [R`$t=\sqrt x$ means $x=t^2$, $dx=2t\,dt$. The integral is $\int2t\,e^{${k}t}dt$.`, R`Parts with $u=2t$: $\frac{2t}{${k}}e^{${k}t}-\frac{2}{${k * k}}e^{${k}t}=\frac{2(${k}t-1)}{${k * k}}e^{${k}t}$.`, R`Put $t=\sqrt x$ back: $${T(A)}+C$.`],
          };
        },
        (r) => {
          const b = r.int(2, 5), f0 = r.int(-5, 8), fb = r.int(-5, 8), p = r.nz(-5, 6);
          return {
            lv: 3, q: R`$f''$ is continuous, $f(0)=${f0}$, $f(${b})=${fb}$ and $f'(${b})=${p}$. Evaluate $\displaystyle\int_0^{${b}}x\,f''(x)\,dx$.`, a: b * p - fb + f0,
            v: ((A, B) => num.int((x) => x * (2 * A + 6 * B * x), 0, b))(...(() => { const B = (p * b - 2 * (fb - f0) + 0) / b ** 3, A = (fb - f0 - B * b ** 3) / (b * b); return [A, B]; })()),
            hint: R`Parts with $u=x$ and $dv=f''(x)\,dx$.`,
            why: [R`$v=f'(x)$, so the integral is $x f'(x)\Big|_0^{${b}}-\int_0^{${b}}f'(x)\,dx$.`, R`First part: $${b}\cdot f'(${b})-0=${b * p}$.`, R`Second part: $f(${b})-f(0)=${fb}-${f.par(f0)}=${fb - f0}$.`, R`$${b * p}-${f.par(fb - f0)}=${b * p - fb + f0}$. The value $f'(0)$ was never needed.`],
          };
        },
        {
          lv: 3, q: R`This argument "shows" $0=1$. Which step is the one that doesn't follow?`, keep: true, ans: 3,
          mc: [R`In $\int\frac1x\,dx$ take $u=\frac1x$, $dv=dx$`, R`Then $du=-\frac1{x^2}dx$, $v=x$, and $uv=1$`, R`So $\int\frac1x\,dx=1+\int\frac1x\,dx$`, R`Subtract $\int\frac1x\,dx$ from both sides to get $0=1$`],
          hint: R`What kind of object is an indefinite integral?`,
          why: [R`$\int\frac1x\,dx$ stands for a whole family of functions that differ by constants, so the two sides may use different members.`, R`The third line is true: shifting the family by $1$ gives the same family. Cancelling the two as if they were one fixed function is the error.`, R`With limits the paradox disappears, since $uv\big|_a^b=1-1=0$.`],
        },
      ],
    },

    trigint: {
      guide: {
        ideas: [
          R`$\sin^2x+\cos^2x=1$ and $1+\tan^2x=\sec^2x$.`,
          R`Half-angle: $\sin^2x=\frac{1-\cos2x}2$, $\cos^2x=\frac{1+\cos2x}2$. Also $\sin2x=2\sin x\cos x$.`,
          R`$\int\tan x\,dx=\ln|\sec x|+C$, $\int\sec x\,dx=\ln|\sec x+\tan x|+C$.`,
          R`Trig substitution: $\sqrt{a^2-x^2}$ uses $x=a\sin\theta$. $\sqrt{a^2+x^2}$ uses $x=a\tan\theta$. $\sqrt{x^2-a^2}$ uses $x=a\sec\theta$.`,
        ],
        approach: [
          R`$\sin^mx\cos^nx$ with an odd power: peel off one factor of the odd one, convert the rest, and let $u$ be the other function.`,
          R`Both powers even: use the half-angle formulas.`,
          R`$\tan^mx\sec^nx$ with $n$ even: save $\sec^2x$, let $u=\tan x$. With $m$ odd: save $\sec x\tan x$, let $u=\sec x$.`,
          R`After a trig substitution, draw the right triangle to convert back to $x$. If there's a linear term, complete the square first.`,
        ],
        ex: {
          q: R`Find $\displaystyle\int\frac{dx}{(x^2+1)^{3/2}}$.`,
          s: [R`$x=\tan\theta$, $dx=\sec^2\theta\,d\theta$, and $(x^2+1)^{3/2}=\sec^3\theta$.`, R`The integral is $\int\cos\theta\,d\theta=\sin\theta+C$.`, R`In a right triangle with opposite side $x$ and adjacent side $1$, the hypotenuse is $\sqrt{x^2+1}$, so $\sin\theta=\frac{x}{\sqrt{x^2+1}}$.`],
          a: R`$\dfrac{x}{\sqrt{x^2+1}}+C$`,
        },
        traps: [
          R`Don't forget $dx$ when substituting: $x=a\sin\theta$ gives $dx=a\cos\theta\,d\theta$.`,
          R`$\int\sin^2x\,dx$ is not $\frac{\sin^3x}3$. That would need an extra $\cos x$.`,
          R`If there's an $x$ outside the root, as in $x\sqrt{a^2-x^2}$, plain substitution is faster.`,
        ],
        fig: fig.shape({ pts: { A: [0, 0], B: [4, 0], C: [4, 3] }, polys: ["ABC"], right: ["ABC"], sides: { AB: "a", BC: "x", AC: "√(a²+x²)" }, angles: { BAC: "θ" }, hide: ["A", "B", "C"], h: 180 }),
        figcap: R`The triangle for $x=a\tan\theta$. Read $\sin\theta$, $\cos\theta$, $\sec\theta$ off the sides.`,
      },
      qs: [
        (r) => {
          const n = r.int(2, 6), s = r.bool(), [u, w] = s ? ["\\sin", "\\cos"] : ["\\cos", "\\sin"], uu = u.slice(1), A = s ? `${uu}(x)^${n + 1}/${n + 1}-${uu}(x)^${n + 3}/${n + 3}` : `-${uu}(x)^${n + 1}/${n + 1}+${uu}(x)^${n + 3}/${n + 3}`;
          return {
            q: R`Find $\displaystyle\int${u}^{${n}}x\,${w}^3x\,dx$.`, a: A, plusC: true, v: (x) => (s ? Math.sin(x) ** n * Math.cos(x) ** 3 : Math.cos(x) ** n * Math.sin(x) ** 3),
            hint: R`$${w} x$ has an odd power. Save one factor of it and convert the other two.`,
            why: [R`$${w}^3x=(1-${u}^2x)\,${w} x$.`, R`Let $u=${u} x$, $du=${s ? "" : "-"}${w} x\,dx$: the integral is $${s ? "" : "-"}\int u^{${n}}(1-u^2)\,du$.`, R`$=${s ? "" : "-"}\left(\frac{u^{${n + 1}}}{${n + 1}}-\frac{u^{${n + 3}}}{${n + 3}}\right)+C$ with $u=${u} x$.`],
          };
        },
        (r) => {
          const k = r.int(1, 6), s = r.bool(), K = f.co(k) + "x", A = `x/2${s ? "-" : "+"}sin(${2 * k}x)/${4 * k}`;
          return {
            q: R`Find $\displaystyle\int${s ? "\\sin" : "\\cos"}^2(${K})\,dx$.`, a: A, plusC: true, v: (x) => (s ? Math.sin(k * x) : Math.cos(k * x)) ** 2,
            hint: R`The power is even, so use a half-angle formula.`,
            why: [R`$${s ? "\\sin" : "\\cos"}^2(${K})=\frac{1${s ? "-" : "+"}\cos(${2 * k}x)}{2}$. The angle doubles.`, R`$\int\frac12\,dx=\frac x2$ and $\int\frac12\cos(${2 * k}x)\,dx=\frac{\sin(${2 * k}x)}{${4 * k}}$.`, R`So the answer is $${T(A)}+C$.`],
          };
        },
        (r) => {
          const n = r.int(1, 6), z = r.bool(), A = z ? `tan(x)^${n + 1}/${n + 1}+tan(x)^${n + 3}/${n + 3}` : `sec(x)^${n + 3}/${n + 3}-sec(x)^${n + 1}/${n + 1}`;
          return {
            lv: 2, q: z ? R`Find $\displaystyle\int\tan^{${n}}x\,\sec^4x\,dx$.` : R`Find $\displaystyle\int\tan^3x\,\sec^{${n + 1}}x\,dx$.`, a: A, plusC: true, at: [0.4, 0.8, 1.1], v: (x) => (z ? Math.tan(x) ** n / Math.cos(x) ** 4 : Math.tan(x) ** 3 / Math.cos(x) ** (n + 1)),
            hint: z ? R`Save $\sec^2x$ for $du$ and write the rest in $\tan x$.` : R`Save $\sec x\tan x$ for $du$ and write the rest in $\sec x$.`,
            why: z ? [R`$\sec^4x=(1+\tan^2x)\sec^2x$. Let $u=\tan x$, $du=\sec^2x\,dx$.`, R`$\int u^{${n}}(1+u^2)\,du=\frac{u^{${n + 1}}}{${n + 1}}+\frac{u^{${n + 3}}}{${n + 3}}+C$.`, R`Put $u=\tan x$ back.`]
              : [R`Let $u=\sec x$, $du=\sec x\tan x\,dx$, and $\tan^2x=u^2-1$.`, R`What's left is $\int(u^2-1)u^{${n}}du=\frac{u^{${n + 3}}}{${n + 3}}-\frac{u^{${n + 1}}}{${n + 1}}+C$.`, R`Put $u=\sec x$ back.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), p = r.nz(-5, 5), z = r.int(0, 3), sh = f.poly([1, p]), q = R`Which substitution turns $\displaystyle\int`, o = (s) => R`$x=${s}$`;
          const all = [R`${a}\sin\theta`, R`${a}\tan\theta`, R`${a}\sec\theta`], rt = [R`\sqrt{${a * a}-x^2}`, R`\sqrt{x^2+${a * a}}`, R`\sqrt{x^2-${a * a}}`];
          const id = [R`${a * a}-${a * a}\sin^2\theta=${a * a}\cos^2\theta`, R`${a * a}\tan^2\theta+${a * a}=${a * a}\sec^2\theta`, R`${a * a}\sec^2\theta-${a * a}=${a * a}\tan^2\theta`];
          if (z < 3) return {
            q: q + R`\frac{dx}{x^2${rt[z]}}$ into a trig integral with no square root?`, mc: [o(all[z]), ...all.filter((_, i) => i !== z).map(o), o(R`${a * a}${["\\sin", "\\tan", "\\sec"][z]}\theta`)],
            hint: R`Which identity makes the inside of the root a perfect square?`,
            why: [R`Put $x=${all[z]}$ under the root: $${id[z]}$.`, R`The square root of that is a single trig function. With $${a * a}$ in place of $${a}$ the constants wouldn't match.`],
          };
          return {
            lv: 2, q: q + R`\frac{dx}{\sqrt{${f.poly([1, 2 * p, p * p + a * a])}}}$ into a trig integral with no square root?`,
            mc: [R`$${sh}=${a}\tan\theta$`, R`$x=${a}\tan\theta$`, R`$${sh}=${a}\sin\theta$`, R`$${sh}=${a}\sec\theta$`],
            hint: R`Complete the square first.`,
            why: [R`$${f.poly([1, 2 * p, p * p + a * a])}=(${sh})^2+${a * a}$.`, R`That is (something)$^2+a^2$ with $a=${a}$, so the something is $${a}\tan\theta$.`],
          };
        },
        (r) => {
          const a = r.pick([2, 4, 6, 8]), z = r.bool(), A = z ? `${f.fr(a * a, 12)}*pi+${f.fr(a * a, 8)}*sqrt(3)` : `${f.fr(a * a, 8)}*pi+${f.fr(a * a, 4)}`, up = z ? a / 2 : a / Math.SQRT2, h = a / 2;
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^{${z ? a / 2 : f.co(a / 2) + "\\sqrt2"}}\sqrt{${a * a}-x^2}\,dx$.`, a: A, v: num.int((x) => Math.sqrt(a * a - x * x), 0, up), form: "any",
            fig: fig.plot({ x: [-0.1 * a, 1.2 * a], y: [-0.1 * a, 1.1 * a], equal: true, w: 260, fns: [{ f: (x) => Math.sqrt(a * a - x * x), from: 0, to: a }], area: [{ f: (x) => Math.sqrt(a * a - x * x), a: 0, b: up }] }),
            hint: R`$x=${a}\sin\theta$, or split the shaded area into a sector and a triangle.`,
            why: [R`$x=${a}\sin\theta$: the upper limit is $\theta=\frac{\pi}{${z ? 6 : 4}}$ and the integrand becomes $${a * a}\cos^2\theta$.`, R`$${a * a}\int_0^{\pi/${z ? 6 : 4}}\frac{1+\cos2\theta}2\,d\theta=${a * a}\left[\frac\theta2+\frac{\sin2\theta}4\right]_0^{\pi/${z ? 6 : 4}}$.`, z ? R`$=${a * a}\left(\frac{\pi}{12}+\frac{\sqrt3}8\right)=${T(A)}$.` : R`$=${a * a}\left(\frac{\pi}8+\frac14\right)=${T(A)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), z = r.bool(), A = z ? `x/(${a * a}*sqrt(x^2+${a * a}))` : `-sqrt(${a * a}-x^2)/(${a * a}x)`;
          return {
            lv: 2, q: z ? R`Find $\displaystyle\int\frac{dx}{(x^2+${a * a})^{3/2}}$.` : R`Find $\displaystyle\int\frac{dx}{x^2\sqrt{${a * a}-x^2}}$.`, a: A, plusC: true, v: (x) => (z ? (x * x + a * a) ** -1.5 : 1 / (x * x * Math.sqrt(a * a - x * x))),
            hint: z ? R`$x=${a}\tan\theta$.` : R`$x=${a}\sin\theta$.`,
            why: z ? [R`$x=${a}\tan\theta$, $dx=${a}\sec^2\theta\,d\theta$, $(x^2+${a * a})^{3/2}=${a ** 3}\sec^3\theta$.`, R`The integral is $\frac1{${a * a}}\int\cos\theta\,d\theta=\frac{\sin\theta}{${a * a}}+C$.`, R`Triangle: opposite $x$, adjacent $${a}$, so $\sin\theta=\frac{x}{\sqrt{x^2+${a * a}}}$.`]
              : [R`$x=${a}\sin\theta$, $dx=${a}\cos\theta\,d\theta$, root $=${a}\cos\theta$.`, R`The integral is $\int\frac{d\theta}{${a * a}\sin^2\theta}=-\frac{\cot\theta}{${a * a}}+C$.`, R`Triangle: opposite $x$, hypotenuse $${a}$, so $\cot\theta=\frac{\sqrt{${a * a}-x^2}}{x}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), p = r.nz(-5, 5), A = `arctan((x+${p})/${a})/${a}`, Q = f.poly([1, 2 * p, p * p + a * a]);
          return {
            lv: 2, q: R`Find $\displaystyle\int\frac{dx}{${Q}}$.`, a: A, plusC: true, v: (x) => 1 / ((x + p) ** 2 + a * a),
            hint: R`The denominator has no real roots. Complete the square.`,
            why: [R`$${Q}=(${f.poly([1, p])})^2+${a * a}$.`, R`With $u=${f.poly([1, p])}$: $\int\frac{du}{u^2+${a}^2}=\frac1{${a}}\arctan\frac u{${a}}+C$.`, R`So the answer is $${T(A)}+C$.`],
          };
        },
        (r) => {
          const m = r.int(1, 4), n = m + r.int(1, 4), p = r.int(1, 5), q = r.nz(-5, 5), s = r.bool(), t1 = s ? "\\sin" : "\\cos";
          return {
            lv: 3, q: R`Evaluate $\displaystyle\int_{-\pi}^{\pi}\left(${f.co(p)}${t1}(${f.co(m)}x)${st(q, t1 + `(${n}x)`)}\right)^2dx$.`, a: `${p * p + q * q}*pi`, v: num.int((x) => (p * (s ? Math.sin(m * x) : Math.cos(m * x)) + q * (s ? Math.sin(n * x) : Math.cos(n * x))) ** 2, -Math.PI, Math.PI),
            hint: R`Expand the square. What happens to the cross term?`,
            why: [R`Cross term: $${t1}(${f.co(m)}x)${t1}(${n}x)=\frac12\left[\cos(${f.co(n - m)}x)${s ? "-" : "+"}\cos(${n + m}x)\right]$, which integrates to $0$ over a full period.`, R`Each square integrates to $\pi$: $\int_{-\pi}^{\pi}${t1}^2(kx)\,dx=\int_{-\pi}^\pi\frac{1${s ? "-" : "+"}\cos2kx}2dx=\pi$.`, R`Total: $${p}^2\pi+${f.par(q)}^2\pi=${p * p + q * q}\pi$.`],
          };
        },
      ],
    },

    partial: {
      guide: {
        ideas: [
          R`Any rational function splits into a polynomial plus simple fractions you can integrate on sight.`,
          R`Distinct linear factor $(x-a)$: one term $\frac A{x-a}$. Repeated $(x-a)^2$: terms $\frac A{x-a}+\frac B{(x-a)^2}$.`,
          R`Irreducible quadratic $x^2+k^2$: one term $\frac{Bx+C}{x^2+k^2}$. If it's squared, add another over the square.`,
          R`Building blocks: $\int\frac{dx}{x-a}=\ln|x-a|$, $\int\frac{dx}{(x-a)^2}=-\frac1{x-a}$, $\int\frac{dx}{x^2+k^2}=\frac1k\arctan\frac xk$.`,
        ],
        approach: [
          R`If the top's degree is at least the bottom's, do long division first.`,
          R`Factor the denominator completely and write the form with unknown constants.`,
          R`Multiply through by the denominator. Plug in each root to get constants quickly, and compare coefficients for the rest.`,
          R`Integrate term by term. Split $\frac{Bx+C}{x^2+k^2}$ into a log part and an arctan part.`,
        ],
        ex: {
          q: R`Find $\displaystyle\int\frac{5x-4}{(x-2)(x+1)}\,dx$.`,
          s: [R`$5x-4=A(x+1)+B(x-2)$.`, R`$x=2$: $6=3A$, $A=2$. $\;x=-1$: $-9=-3B$, $B=3$.`, R`Integrate $\frac2{x-2}+\frac3{x+1}$.`],
          a: R`$2\ln|x-2|+3\ln|x+1|+C$`,
        },
        traps: [
          R`$\frac1{(x-a)^2}$ integrates to $-\frac1{x-a}$, not to a logarithm.`,
          R`Over $x^2+k^2$ the numerator must be $Bx+C$, not just $B$.`,
          R`Skipping the long division gives equations with no solution.`,
        ],
      },
      qs: [
        (r) => {
          let a, b, A, B;
          do { a = r.int(-5, 5); b = r.int(-5, 5); A = r.nz(-5, 5); B = r.nz(-5, 5); } while (a === b || A + B === 0);
          const p = A + B, q = -A * b - B * a, D = `${a === 0 ? "x" : `(${f.poly([1, -a])})`}${b === 0 ? "x" : `(${f.poly([1, -b])})`}`.replace(/^(\(.*\))x$/, "x$1");
          return {
            q: R`Find $A$ and $B$: $\displaystyle\frac{${f.poly([p, q])}}{${D}}=\frac{A}{${f.poly([1, -a])}}+\frac{B}{${f.poly([1, -b])}}$.`, a: [A, B], labels: ["A", "B"], v: [(p * a + q) / (a - b), (p * b + q) / (b - a)],
            hint: R`Multiply through by the denominator, then plug in $x=${a}$ and $x=${b}$.`,
            why: [R`$${f.poly([p, q])}=A(${f.poly([1, -b])})+B(${f.poly([1, -a])})$.`, R`$x=${a}$: $${p * a + q}=${a - b}A$ after the $B$ term vanishes, so $A=${A}$.`, R`$x=${b}$: $${p * b + q}=${b - a}B$, so $B=${B}$.`],
          };
        },
        (r) => {
          let a, b, A, B;
          do { a = r.nz(-5, 5); b = r.nz(-5, 5); A = r.nz(-4, 5); B = r.nz(-4, 5); } while (a === b || A + B === 0);
          const S = `${A}*ln(abs(x-${f.par(a)}))+${B}*ln(abs(x-${f.par(b)}))`.replace(/x-\((-)(\d+)\)/g, "x+$2"), Q = f.poly([1, -a - b, a * b]);
          return {
            q: R`Find $\displaystyle\int\frac{${f.poly([A + B, -A * b - B * a])}}{${Q}}\,dx$.`, a: S, plusC: true, v: (x) => ((A + B) * x - A * b - B * a) / (x * x - (a + b) * x + a * b), at: [0.37, 1.43, 5.6],
            hint: R`Factor the denominator and split into partial fractions.`,
            why: [R`$${Q}=(${f.poly([1, -a])})(${f.poly([1, -b])})$.`, R`Plugging in $x=${a}$ and $x=${b}$ gives $\frac{${A}}{${f.poly([1, -a])}}${B < 0 ? "-" : "+"}\frac{${Math.abs(B)}}{${f.poly([1, -b])}}$.`, R`Each piece integrates to a logarithm: $${T(S)}+C$.`],
          };
        },
        (r) => {
          const L = [
            [R`\frac{x^2+1}{x^2(x-1)(x^2+4)}`, R`\frac Ax+\frac B{x^2}+\frac C{x-1}+\frac{Dx+E}{x^2+4}`, R`\frac A{x^2}+\frac B{x-1}+\frac{C}{x^2+4}`, R`\frac Ax+\frac B{x^2}+\frac C{x-1}+\frac{D}{x^2+4}`, R`\frac{A}{x^2}+\frac B{x-1}+\frac{Cx+D}{x^2+4}`, R`$x^2$ is the linear factor $x$ repeated, so it needs both $\frac1x$ and $\frac1{x^2}$. $x^2+4$ is irreducible, so its numerator is linear.`],
            [R`\frac{3x+2}{x(x-2)^2}`, R`\frac Ax+\frac B{x-2}+\frac C{(x-2)^2}`, R`\frac Ax+\frac B{(x-2)^2}`, R`\frac Ax+\frac B{x-2}+\frac C{x-2}`, R`\frac Ax+\frac{Bx+C}{x-2}`, R`$(x-2)^2$ is a repeated linear factor: one term for each power.`],
            [R`\frac{x+5}{x(x^2+1)^2}`, R`\frac Ax+\frac{Bx+C}{x^2+1}+\frac{Dx+E}{(x^2+1)^2}`, R`\frac Ax+\frac{Bx+C}{(x^2+1)^2}`, R`\frac Ax+\frac{B}{x^2+1}+\frac{C}{(x^2+1)^2}`, R`\frac Ax+\frac{B}{x-1}+\frac{C}{x+1}`, R`$x^2+1$ has no real roots, so each of its powers gets a linear numerator.`],
            [R`\frac{2x}{(x+3)(x^2-4)}`, R`\frac A{x+3}+\frac B{x-2}+\frac C{x+2}`, R`\frac A{x+3}+\frac{B}{x^2-4}`, R`\frac A{x+3}+\frac B{x-2}+\frac C{(x-2)^2}`, R`\frac A{x+3}+\frac B{x-4}+\frac{C}{x+4}`, R`$x^2-4$ is not irreducible. It factors as $(x-2)(x+2)$.`],
            [R`\frac{x^3+7}{x^2(x+1)^2}`, R`\frac Ax+\frac B{x^2}+\frac C{x+1}+\frac D{(x+1)^2}`, R`\frac A{x^2}+\frac B{(x+1)^2}`, R`\frac{A}{x}+\frac B{x+1}`, R`\frac{Ax+B}{x}+\frac{Cx+D}{x+1}`, R`Two linear factors, each repeated twice, need four terms.`],
          ][r.int(0, 4)];
          return { q: R`Which is the correct partial fraction form for $\displaystyle ${L[0]}$?`, mc: L.slice(1, 5).map((s) => R`$\displaystyle ${s}$`), hint: R`Factor fully. How many times does each factor occur, and can it be factored further?`, why: [L[5], R`So the form is $${L[1]}$. Counting constants is a good check: there are as many as the degree of the denominator.`] };
        },
        (r) => {
          const a = r.nz(-4, 4), p = r.nz(-5, 6), B = r.nz(-6, 6), S = `${p}*ln(abs(x+${-a}))-${f.par(B)}/(x+${-a})`.replace(/-\((-)(\d+)\)\//, "+$2/");
          return {
            lv: 2, q: R`Find $\displaystyle\int\frac{${f.poly([p, B - p * a])}}{(${f.poly([1, -a])})^2}\,dx$.`, a: S, plusC: true, at: [0.37, 1.43, 5.6], v: (x) => (p * x + B - p * a) / (x - a) ** 2,
            hint: R`Write the top as a multiple of $(${f.poly([1, -a])})$ plus a constant.`,
            why: [R`$${f.poly([p, B - p * a])}=${f.co(p)}(${f.poly([1, -a])})${f.sg(B)}$.`, R`So the integrand is $\frac{${p}}{${f.poly([1, -a])}}${B < 0 ? "-" : "+"}\frac{${Math.abs(B)}}{(${f.poly([1, -a])})^2}$.`, R`The first gives a log. The second gives $${B < 0 ? "+" : "-"}\frac{${Math.abs(B)}}{${f.poly([1, -a])}}$. Total: $${T(S)}+C$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), k = r.int(1, 4), A = r.nz(-4, 4), B = r.nz(-4, 4), m = r.nz(-3, 3), C = k * m, P = [A + B, C - a * B, A * k * k - a * C];
          const S = `${A}*ln(abs(x+${-a}))+${f.fr(B, 2)}*ln(x^2+${k * k})+${m}*arctan(x/${k})`;
          return {
            lv: 3, q: R`Find $\displaystyle\int\frac{${f.poly(P)}}{(${f.poly([1, -a])})(x^2+${k * k})}\,dx$.`, a: S, plusC: true, at: [0.37, 1.43, 4.6], v: (x) => f.polyV(P, x) / ((x - a) * (x * x + k * k)),
            hint: R`Use the form $\frac A{${f.poly([1, -a])}}+\frac{Bx+C}{x^2+${k * k}}$.`,
            why: [R`Plug $x=${a}$ into the cleared equation: $${f.polyV(P, a)}=${a * a + k * k}A$, so $A=${A}$.`, R`Compare $x^2$: $A+B=${P[0]}$, so $B=${B}$. Compare constants: $${f.co(k * k)}A${st(-a, "C")}=${P[2]}$, so $C=${C}$.`, R`$\int\frac{${f.co(B)}x}{x^2+${k * k}}dx=${T(`${f.fr(B, 2)}*ln(x^2+${k * k})`)}$ and $\int\frac{${C}}{x^2+${k * k}}dx=${f.co(m)}\arctan${k === 1 ? " x" : `\\frac x{${k}}`}$.`, R`Total: $${T(S)}+C$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), c = r.nz(-4, 4), z = r.bool();
          if (z) {
            const A = `x^2/2+${f.fr(a * a, 2)}*ln(abs(x^2-${a * a}))`;
            return { lv: 2, q: R`Find $\displaystyle\int\frac{x^3}{x^2-${a * a}}\,dx$.`, a: A, plusC: true, at: [0.37, 1.43, 5.6], v: (x) => x ** 3 / (x * x - a * a), hint: R`The top has higher degree. Divide first.`, why: [R`$x^3=x(x^2-${a * a})+${f.co(a * a)}x$, so the integrand is $x+\frac{${f.co(a * a)}x}{x^2-${a * a}}$.`, R`The fraction is a plain substitution: its integral is $${f.frac(a * a, 2)}\ln|x^2-${a * a}|$.`, R`Total: $${T(A)}+C$.`] };
          }
          const A = `x+${f.fr(a, 2)}*ln(abs((x-${a})/(x+${a})))`;
          return { lv: 2, q: R`Find $\displaystyle\int\frac{x^2}{x^2-${a * a}}\,dx$.`, a: A, plusC: true, at: [0.37, 1.43, 5.6], v: (x) => (x * x) / (x * x - a * a), hint: R`The degrees are equal, so divide first.`, why: [R`$\frac{x^2}{x^2-${a * a}}=1+\frac{${a * a}}{(x-${a})(x+${a})}$.`, R`Partial fractions: $\frac{${a * a}}{(x-${a})(x+${a})}=\frac{${f.fr(a, 2)}}{x-${a}}-\frac{${f.fr(a, 2)}}{x+${a}}$.`, R`Integrate: $x+${f.frac(a, 2)}\ln|x-${a}|-${f.frac(a, 2)}\ln|x+${a}|+C$.`] };
        },
        (r) => {
          const a = r.int(1, 4), b = a + r.int(1, 4), L = r.int(1, 3), d = b - a, n = (L + a) * b, m = (L + b) * a, A = `ln(${f.fr(n, m)})/${d}`;
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^{${L}}\frac{dx}{(x+${a})(x+${b})}$.`, a: A, v: num.int((x) => 1 / ((x + a) * (x + b)), 0, L),
            hint: R`$\frac1{(x+${a})(x+${b})}=\frac1{${d}}\left(\frac1{x+${a}}-\frac1{x+${b}}\right)$.`,
            why: [R`An antiderivative is $\frac1{${d}}\ln\frac{x+${a}}{x+${b}}$.`, R`At $${L}$: $\ln\frac{${L + a}}{${L + b}}$. At $0$: $\ln\frac{${a}}{${b}}$.`, R`Subtracting logs divides: $\frac{${L + a}}{${L + b}}\cdot\frac{${b}}{${a}}=${f.frac(n, m)}$, so the value is $${T(A)}\approx${f.num(Math.log(n / m) / d)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), z = r.bool(), A = z ? `(x-ln(e^x+${a}))/${a}` : `2*sqrt(x)-${2 * a}*ln(sqrt(x)+${a})`;
          return {
            lv: 3, q: R`Find $\displaystyle\int\frac{dx}{${z ? `e^x+${a}` : `\\sqrt x+${a}`}}$.`, a: A, plusC: true, dom: "pos", v: (x) => 1 / ((z ? Math.exp(x) : Math.sqrt(x)) + a),
            hint: R`Substitute $u=${z ? "e^x" : "\\sqrt x"}$ to get a rational function.`,
            why: z ? [R`$u=e^x$, $dx=\frac{du}{u}$: the integral is $\int\frac{du}{u(u+${a})}$.`, R`$=\frac1{${a}}\int\left(\frac1u-\frac1{u+${a}}\right)du=\frac1{${a}}\left(\ln u-\ln(u+${a})\right)$.`, R`$\ln u=x$, so the answer is $${T(A)}+C$.`]
              : [R`$u=\sqrt x$, $x=u^2$, $dx=2u\,du$: the integral is $\int\frac{2u}{u+${a}}du$.`, R`Divide: $\frac{2u}{u+${a}}=2-\frac{${2 * a}}{u+${a}}$.`, R`Integrate and put $u=\sqrt x$ back: $${T(A)}+C$.`],
          };
        },
      ],
    },

    improper: {
      guide: {
        ideas: [
          R`$\displaystyle\int_a^\infty f=\lim_{b\to\infty}\int_a^bf$. It **converges** if the limit is a finite number.`,
          R`If $f$ blows up at an endpoint or inside the interval, take a limit toward the bad point. If it's inside, split there. **Both** pieces must converge.`,
          R`$\displaystyle\int_1^\infty\frac{dx}{x^p}$ converges exactly when $p>1$. $\displaystyle\int_0^1\frac{dx}{x^p}$ converges exactly when $p<1$.`,
          R`**Comparison:** if $0\le f\le g$ and $\int g$ converges, so does $\int f$. If $\int f$ diverges, so does $\int g$.`,
          R`**Limit comparison:** if $\frac fg\to L$ with $0<L<\infty$, both behave the same way.`,
        ],
        approach: [
          R`Find everything that makes it improper: infinite limits and zeros of denominators **inside** the interval too.`,
          R`Split so each piece has one bad end. Integrate, then take the limit.`,
          R`If you only need convergence, keep the dominant terms and compare with $\frac1{x^p}$ or $e^{-x}$.`,
          R`Useful limits: $x^ne^{-x}\to0$ as $x\to\infty$ and $x^p\ln x\to0$ as $x\to0^+$ for $p>0$.`,
        ],
        ex: {
          q: R`Evaluate $\displaystyle\int_1^\infty\frac{dx}{x^3}$.`,
          s: [R`$\int_1^b x^{-3}dx=\left[-\frac1{2x^2}\right]_1^b=\frac12-\frac1{2b^2}$.`, R`As $b\to\infty$ the second term goes to $0$.`],
          a: R`$\frac12$`,
        },
        traps: [
          R`$f(x)\to0$ isn't enough for convergence: $\int_1^\infty\frac{dx}x=\infty$.`,
          R`$\int_{-1}^1\frac{dx}{x}$ diverges. The two infinite areas may not be cancelled.`,
          R`Being smaller than something divergent tells you nothing.`,
        ],
        fig: fig.plot({ x: [0, 6], y: [0, 2.2], fns: [{ f: (x) => 1 / x, label: "1/x", at: 4.8 }, { f: (x) => 1 / (x * x), c: 2, label: "1/x²", at: 0.62 }], area: [{ f: (x) => 1 / x, a: 1, b: 6, c: 1 }, { f: (x) => 1 / (x * x), a: 1, b: 6, c: 2 }] }),
        figcap: R`From $1$ to $\infty$, the area under $\frac1{x^2}$ is $1$. The area under $\frac1x$ is infinite.`,
      },
      qs: [
        (r) => {
          const z = r.int(0, 1), k = r.int(2, 5), n = r.int(1, 3), p = r.int(2, 6), c = r.int(1, 9), a = r.int(1, 3);
          if (z) return {
            q: R`Evaluate $\displaystyle\int_0^\infty ${n === 1 ? "x" : `x^{${n}}`}e^{-${k}x}\,dx$.`, a: f.fr(f.fact(n), k ** (n + 1)), v: inf((x) => x ** n * Math.exp(-k * x), 0),
            hint: R`Integrate by parts. The boundary terms vanish.`,
            why: [R`Parts with $u=x^{${n}}$, $v=-\frac1{${k}}e^{-${k}x}$: the boundary term is $0$ at both ends.`.replace("x^{1}", "x"), R`Each round turns $\int_0^\infty x^me^{-${k}x}dx$ into $\frac m{${k}}\int_0^\infty x^{m-1}e^{-${k}x}dx$, down to $\int_0^\infty e^{-${k}x}dx=\frac1{${k}}$.`, R`Result: $\frac{${n}!}{${k}^{${n + 1}}}=${f.frac(f.fact(n), k ** (n + 1))}$.`],
          };
          return {
            q: R`Evaluate $\displaystyle\int_{${a}}^\infty\frac{${c}}{x^{${p}}}\,dx$.`, a: f.fr(c, (p - 1) * a ** (p - 1)), v: inf((x) => c * x ** -p, a),
            hint: R`Integrate up to $b$, then let $b\to\infty$.`,
            why: [R`$\int_{${a}}^b${c}x^{-${p}}dx=\frac{${c}}{${p - 1}}\left(\frac1{${a}^{${p - 1}}}-\frac1{b^{${p - 1}}}\right)$.`, R`The $b$ term goes to $0$.`, R`What's left is $\frac{${c}}{${p - 1}\cdot${a ** (p - 1)}}=${f.frac(c, (p - 1) * a ** (p - 1))}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), p = r.int(-4, 4), full = r.bool();
          return {
            q: full ? R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{dx}{${f.poly([1, -2 * p, p * p + a * a])}}$.` : R`Evaluate $\displaystyle\int_0^\infty\frac{dx}{x^2+${a * a}}$.`, a: full ? `pi/${a}` : `pi/${2 * a}`,
            v: full ? inf((x) => 2 / (x * x + a * a), 0) : inf((x) => 1 / (x * x + a * a), 0),
            hint: R`An arctan integral.${full ? " Complete the square first." : ""}`,
            why: [...(full && p ? [R`$${f.poly([1, -2 * p, p * p + a * a])}=(${f.poly([1, -p])})^2+${a * a}$.`] : []), R`An antiderivative is $\frac1{${a}}\arctan\frac{${full && p ? f.poly([1, -p]) : "x"}}{${a}}$.`, full ? R`It runs from $-\frac\pi{2}\cdot\frac1{${a}}$ to $\frac\pi2\cdot\frac1{${a}}$, a total of $\frac\pi{${a}}$.` : R`It goes from $0$ to $\frac1{${a}}\cdot\frac\pi2=\frac\pi{${2 * a}}$.`],
          };
        },
        (r) => {
          const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), b = r.int(2, 4), c = r.int(1, 6), up = b ** q, n = c * q * b ** (q - p), d = q - p;
          return {
            q: R`Evaluate $\displaystyle\int_0^{${up}}\frac{${c}}{x^{${p}/${q}}}\,dx$.`, a: f.fr(n, d), v: num.int((t) => c * q * t ** (q - 1 - p), 0, b),
            hint: R`It's improper at $0$. Integrate from $\varepsilon$ and let $\varepsilon\to0^+$.`,
            why: [R`The exponent $${p}/${q}$ is less than $1$, so it converges.`, R`$\int_\varepsilon^{${up}}${c === 1 ? "" : c}x^{-${p}/${q}}dx=${c}\cdot\frac{${q}}{${q - p}}\,x^{${q - p}/${q}}\Big|_\varepsilon^{${up}}$, and the lower end goes to $0$.`, R`$${up}^{${q - p}/${q}}=${b ** (q - p)}$, so the value is $${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = a + r.int(2, 5), z = r.int(0, 3);
          const C = [
            [R`\int_{1}^\infty\frac{x^{${a}}}{(1+x^{${b}})^p}\,dx`, `(${f.fr(a + 1, b)},inf)`, [R`For large $x$ the integrand behaves like $\frac{x^{${a}}}{x^{${b}p}}=\frac1{x^{${b}p-${a}}}$.`, R`That converges exactly when $${b}p-${a}>1$, so $p>${f.frac(a + 1, b)}$.`]],
            [R`\int_{2}^\infty\frac{dx}{x(\ln x)^{${a === 1 ? "" : a}p}}`, `(${f.fr(1, a)},inf)`, [R`Substitute $u=\ln x$, $du=\frac{dx}x$: the integral becomes $\int_{\ln2}^\infty\frac{du}{u^{${a === 1 ? "" : a}p}}$.`, R`That converges exactly when $${a === 1 ? "" : a}p>1$, so $p>${f.frac(1, a)}$.`]],
            [R`\int_0^1\frac{x^{${a}}}{x^{${b}p}}\,dx`, `(-inf,${f.fr(a + 1, b)})`, [R`The integrand is $\frac{1}{x^{${b}p-${a}}}$, and the only bad point is $0$.`, R`Near $0$, $\int\frac{dx}{x^q}$ converges exactly when $q<1$.`, R`So $${b}p-${a}<1$, that is $p<${f.frac(a + 1, b)}$.`]],
            [R`\int_0^1\frac{\sin(x^{${a}})}{x^p}\,dx`, `(-inf,${a + 1})`, [R`Near $0$, $\sin(x^{${a}})\approx x^{${a}}$, so the integrand behaves like $\frac1{x^{p-${a}}}$.`, R`That converges at $0$ exactly when $p-${a}<1$, so $p<${a + 1}$.`]],
          ][z];
          return { lv: 2, q: R`For which real $p$ does $\displaystyle${C[0]}$ converge?`, iv: C[1], hint: R`Reduce it to $\int\frac{dx}{x^q}$, and remember that the condition is opposite at $0$ and at $\infty$.`, why: C[2] };
        },
        (r) => {
          const P = [[R`$\displaystyle\int_1^\infty\frac{dx}{\sqrt{x^3+1}}$`, true, R`$\frac1{\sqrt{x^3+1}}<\frac1{x^{3/2}}$: converges.`], [R`$\displaystyle\int_1^\infty\frac{x}{x^2+1}dx$`, false, R`$\frac x{x^2+1}$ behaves like $\frac1x$: diverges.`], [R`$\displaystyle\int_1^\infty\frac{\sin^2x}{x^2}dx$`, true, R`$\frac{\sin^2x}{x^2}\le\frac1{x^2}$: converges.`], [R`$\displaystyle\int_1^\infty\frac{2+\cos x}{x}dx$`, false, R`$\frac{2+\cos x}x\ge\frac1x$: diverges.`], [R`$\displaystyle\int_0^\infty e^{-x^2}dx$`, true, R`$e^{-x^2}\le e^{-x}$ for $x\ge1$: converges.`], [R`$\displaystyle\int_2^\infty\frac{dx}{\ln x}$`, false, R`$\ln x<x$, so $\frac1{\ln x}>\frac1x$: diverges.`], [R`$\displaystyle\int_0^1\frac{e^x}{\sqrt x}dx$`, true, R`$\frac{e^x}{\sqrt x}\le\frac{e}{\sqrt x}$ on $(0,1]$: converges.`], [R`$\displaystyle\int_0^1\frac{dx}{x+x^2}$`, false, R`$\frac1{x+x^2}\ge\frac1{2x}$ on $(0,1]$: diverges.`]];
          const s = [...r.sample(P.filter((x) => x[1]), 2), ...r.sample(P.filter((x) => !x[1]), 2)];
          return { lv: 2, q: R`Which of these converge?`, multi: s.map((x) => [x[0], x[1]]), hint: R`Compare each with a power of $x$, near infinity or near $0$.`, why: s.map((x) => x[2]) };
        },
        (r) => {
          const a = r.int(1, 2) , z = r.bool(), m = r.int(1, 3);
          if (z) { const u = a + 8, A = a === 1 ? 9 : `3*(cbrt(${a})+2)`; return { lv: 3, q: R`Evaluate $\displaystyle\int_0^{${u}}\frac{dx}{(x-${a})^{2/3}}$, or say it diverges (DNE).`, a: A, v: num.int(() => 3, -Math.cbrt(a), 2), hint: R`Where does the integrand blow up?`, why: [R`The bad point $x=${a}$ is inside $[0,${u}]$, so split there. An antiderivative is $3(x-${a})^{1/3}$.`, R`Left piece: $0-3\sqrt[3]{-${a}}=3\sqrt[3]{${a}}$. Right piece: $3\sqrt[3]{8}=6$. Both are finite.`, R`Total: $3\sqrt[3]{${a}}+6${a === 1 ? "=9" : ""}$.`] }; }
          const u = a + m;
          return { lv: 3, q: R`Evaluate $\displaystyle\int_0^{${u}}\frac{dx}{(x-${a})^{2}}$, or say it diverges (DNE).`, a: "DNE", show: "Diverges", hint: R`Where does the integrand blow up?`, why: [R`The integrand is infinite at $x=${a}$, inside $[0,${u}]$, so split there.`, R`$\int_0^{b}\frac{dx}{(x-${a})^2}=\frac{1}{${a}-b}-\frac1{${a}}\to\infty$ as $b\to${a}^-$.`, R`One divergent piece is enough: the integral diverges. Ignoring the bad point would have given $-\frac1{${m}}-\frac1{${a}}$, a negative "area" under a positive function.`] };
        },
        (r) => {
          const n = r.int(0, 6), k = r.int(1, 2), m = n + 1, A = k === 1 ? f.fr(-1, m * m) : f.fr(2, m ** 3);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^1${n === 0 ? "" : n === 1 ? "x" : `x^{${n}}`}${k === 1 ? "\\ln x" : "(\\ln x)^2"}\,dx$.`, a: A, v: (k === 1 ? -1 : 1) * inf((t) => t ** k * Math.exp(-m * t), 0),
            hint: R`It is improper at $0$. Integrate by parts with $u=${k === 1 ? "\\ln x" : "(\\ln x)^2"}$.`,
            why: [R`Boundary terms vanish: $\ln1=0$, and $x^{${m}}(\ln x)^{${k}}\to0$ as $x\to0^+$.`.replace("x^{1}", "x").replace("(\\ln x)^{1}", "\\ln x"), k === 1 ? R`What's left is $-\int_0^1\frac{x^{${m}}}{${m}}\cdot\frac1x\,dx=-\frac1{${m}}\int_0^1${pw(n)}\,dx$.` : R`First round: $-\frac2{${m}}\int_0^1${n ? pw(n) : ""}\ln x\,dx$. The same trick gives $\int_0^1${n ? pw(n) : ""}\ln x\,dx=-\frac1{${m * m}}$.`, R`So the value is $${T(A)}$.`],
          };
        },
        {
          lv: 3, q: R`The region under $y=x^{-p}$ for $x\ge1$ is revolved about the $x$-axis. For which $p$ is the region's area infinite but the solid's volume finite?`, iv: "(1/2,1]",
          hint: R`Area: $\int_1^\infty x^{-p}dx$. Volume: $\pi\int_1^\infty x^{-2p}dx$.`,
          why: [R`The area is infinite when $p\le1$.`, R`The volume integrand is $\pi x^{-2p}$, so the volume is finite when $2p>1$, i.e. $p>\frac12$.`, R`Both hold for $\frac12<p\le1$. With $p=1$ this is the horn with volume $\pi$.`],
        },
      ],
    },

    areavol: {
      guide: {
        ideas: [
          R`Area between curves: $\displaystyle\int_a^b(\text{top}-\text{bottom})\,dx$, or $\displaystyle\int_c^d(\text{right}-\text{left})\,dy$.`,
          R`Volume by slices: $\displaystyle V=\int A(x)\,dx$, where $A(x)$ is the cross-section's area. Rotation gives washers: $A=\pi(R^2-r^2)$.`,
          R`Shells, about the $y$-axis: $\displaystyle V=\int2\pi x\,h(x)\,dx$.`,
          R`Arc length $\displaystyle\int\sqrt{1+(y')^2}\,dx$. Surface area about the $x$-axis: $\displaystyle\int2\pi y\sqrt{1+(y')^2}\,dx$.`,
          R`Polar area: $\displaystyle\int_\alpha^\beta\tfrac12r^2\,d\theta$. Parametric length: $\displaystyle\int\sqrt{\dot x^2+\dot y^2}\,dt$.`,
        ],
        approach: [
          R`Sketch the region and find where the curves meet. Those are usually the limits.`,
          R`Draw one thin strip. Perpendicular to the axis of rotation, it sweeps a washer. Parallel to the axis, it sweeps a shell.`,
          R`Pick the strip direction that doesn't need the region split.`,
          R`For rotation about $y=k$ or $x=k$, measure every radius from that line.`,
        ],
        ex: {
          q: R`The region between $y=x$ and $y=x^2$ is rotated about the $x$-axis. Find the volume.`,
          s: [R`They meet at $0$ and $1$, with $y=x$ on top.`, R`Outer radius $x$, inner radius $x^2$: $V=\pi\int_0^1(x^2-x^4)\,dx$.`, R`$=\pi\left(\frac13-\frac15\right)$.`],
          a: R`$\frac{2\pi}{15}$`,
          fig: fig.plot({ x: [-0.1, 1.2], y: [-0.1, 1.2], h: 200, fns: [{ f: (x) => x, label: "" }, { f: (x) => x * x, c: 2 }], area: [{ f: (x) => x, g: (x) => x * x, a: 0, b: 1 }], segs: [[0.6, 0.36, 0.6, 0.6, { c: 3, w: 4 }], [0.6, 0, 0.6, 0.36, { c: 3, dash: true, w: 1.4 }]] }),
        },
        traps: [
          R`A washer is $\pi(R^2-r^2)$, never $\pi(R-r)^2$.`,
          R`If the curves cross inside the interval, split there, or signed areas cancel.`,
          R`In polar problems check where $r=0$ to get the limits of a single loop.`,
        ],
      },
      qs: [
        (r) => {
          const p = r.int(-3, 1), q = p + r.int(2, 4), a = r.pick([1, 2, 3]), m = r.nz(-3, 3), A = [-a, a * (p + q) + m, -a * p * q + r.int(0, 3)], k = A[2] + a * p * q, W = q - p;
          const F = (x) => f.polyV(A, x), G = (x) => m * x + k;
          return {
            q: R`Find the area of the region enclosed by $y=${f.poly(A)}$ and $y=${f.poly([m, k])}$.`, a: f.fr(a * W ** 3, 6), v: num.int((x) => F(x) - G(x), p, q),
            fig: fig.plot({ x: [p - 1, q + 1], y: [Math.min(G(p), G(q), F(p - 0.6), F(q + 0.6)) - 1, Math.max(...Array.from({ length: 21 }, (_, i) => F(p + (W * i) / 20)), G(p), G(q)) + 1], fns: [{ f: F }, { f: G, c: 2 }], area: [{ f: F, g: G, a: p, b: q }], h: 200 }),
            hint: R`Set the two equal to find where they meet. Which one is on top in between?`,
            why: [R`They meet when $${f.poly([-a, a * (p + q), -a * p * q])}=0$, i.e. at $x=${p}$ and $x=${q}$.`, R`The parabola is on top: area $=\int_{${p}}^{${q}}${a === 1 ? "" : a}(x${f.sg(-p)})(${q}-x)\,dx$.`.replace("(x + 0)", "x").replace("(0-x)", "(-x)"), R`With $u=x${f.sg(-p)}$ this is $${a === 1 ? "" : a}\int_0^{${W}}u(${W}-u)\,du=${a === 1 ? "" : a + "\\cdot"}\frac{${W}^3}{6}=${f.frac(a * W ** 3, 6)}$.`.replace("$u=x + 0$", "$u=x$")],
          };
        },
        (r) => {
          const k = r.int(1, 4), z = r.bool();
          if (z) return {
            q: R`Find the total area enclosed between $y=x^3$ and $y=${f.co(k * k)}x$.`, a: f.fr(k ** 4, 2), v: 2 * num.int((x) => k * k * x - x ** 3, 0, k),
            hint: R`They meet three times. Which curve is on top changes at $x=0$.`,
            why: [R`$x^3=${f.co(k * k)}x$ at $x=0$ and $x=\pm${k}$.`, R`On $[0,${k}]$ the line is on top: $\int_0^{${k}}(${f.co(k * k)}x-x^3)\,dx=\frac{${k ** 4}}2-\frac{${k ** 4}}4=${f.frac(k ** 4, 4)}$.`, R`By symmetry $[-${k},0]$ has the same area, so the total is $${f.frac(k ** 4, 2)}$. One integral over $[-${k},${k}]$ would give $0$.`],
          };
          const p = -r.int(1, 3), q = -p + r.pick([1, 2]) * (p < -1 && r.bool() ? -1 : 1) || 4, m = p + q, c = -p * q, W = q - p;
          return {
            lv: 2, q: R`Find the area enclosed by $x=y^2$ and $x=${f.poly([m, c], "y")}$.`, a: f.fr(W ** 3, 6), v: num.int((y) => m * y + c - y * y, p, q),
            fig: fig.plot({ x: [-1, q * q + 1.5], y: [p - 1, q + 1], h: 200, par: [{ x: (t) => t * t, y: (t) => t, t: [p - 1, q + 1] }, { x: (t) => m * t + c, y: (t) => t, t: [p - 1, q + 1], c: 2 }], polys: [{ pts: [...Array.from({ length: 41 }, (_, i) => { const y = p + (W * i) / 40; return [y * y, y]; })], c: 1 }] }),
            hint: R`Integrate in $y$: right minus left.`,
            why: [R`$y^2=${f.poly([m, c], "y")}$ gives $(y${f.sg(-p)})(y${f.sg(-q)})=0$, so $y=${p}$ and $y=${q}$.`, R`The line is on the right: area $=\int_{${p}}^{${q}}(${f.poly([m, c], "y")}-y^2)\,dy$.`, R`This equals $\frac{(${q}-(${p}))^3}{6}=${f.frac(W ** 3, 6)}$. Integrating in $x$ would need two pieces.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), y = r.bool(), K = f.co(k);
          return {
            lv: 2, q: R`The region between $y=${K}x$ and $y=x^2$ is revolved about the $${y ? "y" : "x"}$-axis. Find the volume.`, a: y ? `${f.fr(k ** 4, 6)}*pi` : `${f.fr(2 * k ** 5, 15)}*pi`, v: y ? num.int((u) => Math.PI * (u - (u / k) ** 2), 0, k * k) : num.int((u) => 2 * Math.PI * u * (Math.sqrt(u) - u / k), 0, k * k, 20000),
            fig: fig.plot({ x: [-0.3, k + 0.5], y: [-0.08 * k * k, 1.15 * k * k], h: 190, fns: [{ f: (x) => k * x }, { f: (x) => x * x, c: 2 }], area: [{ f: (x) => k * x, g: (x) => x * x, a: 0, b: k }] }),
            hint: y ? R`Vertical strips are parallel to the $y$-axis, so they make shells.` : R`Vertical strips are perpendicular to the $x$-axis, so they make washers.`,
            why: [R`The curves meet at $x=0$ and $x=${k}$.`, y ? R`Shells with radius $x$ and height $${K}x-x^2$: $V=2\pi\int_0^{${k}}(${K}x^2-x^3)\,dx$.` : R`Washers with outer radius $${K}x$ and inner radius $x^2$: $V=\pi\int_0^{${k}}(${f.co(k * k)}x^2-x^4)\,dx$.`, y ? R`$=2\pi\left(\frac{${k ** 4}}3-\frac{${k ** 4}}4\right)=${T(`${f.fr(k ** 4, 6)}*pi`)}$.` : R`$=\pi\left(\frac{${k ** 5}}3-\frac{${k ** 5}}5\right)=${T(`${f.fr(2 * k ** 5, 15)}*pi`)}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 5), k = r.int(1, 3), z = r.bool(), b = k;
          return z ? {
            lv: 2, q: R`The region under $y=\sqrt x$ for $0\le x\le${b}$ is revolved about the line $y=-${c}$. Which integral is the volume?`,
            mc: [R`$\displaystyle\pi\int_0^{${b}}\left[(\sqrt x+${c})^2-${c * c}\right]dx$`, R`$\displaystyle\pi\int_0^{${b}}(\sqrt x+${c})^2dx$`, R`$\displaystyle\pi\int_0^{${b}}\left[(\sqrt x-${c})^2-${c * c}\right]dx$`, R`$\displaystyle2\pi\int_0^{${b}}(x+${c})\sqrt x\,dx$`],
            hint: R`Measure the outer and inner radius from $y=-${c}$.`,
            why: [R`A vertical strip runs from $y=0$ to $y=\sqrt x$.`, R`Distances to $y=-${c}$: outer $\sqrt x+${c}$, inner $0+${c}$. The solid has a hole.`, R`So $V=\pi\int_0^{${b}}[(\sqrt x+${c})^2-${c}^2]\,dx$.`],
          } : {
            lv: 2, q: R`The region under $y=\sqrt x$ for $0\le x\le${b}$ is revolved about the line $x=${b + c}$. Which integral is the volume?`,
            mc: [R`$\displaystyle2\pi\int_0^{${b}}(${b + c}-x)\sqrt x\,dx$`, R`$\displaystyle2\pi\int_0^{${b}}x\sqrt x\,dx$`, R`$\displaystyle2\pi\int_0^{${b}}(${b + c}+x)\sqrt x\,dx$`, R`$\displaystyle\pi\int_0^{${b}}(${b + c}-\sqrt x)^2dx$`],
            hint: R`A vertical strip is parallel to the line $x=${b + c}$. What is its distance from it?`,
            why: [R`Vertical strips are parallel to the axis, so use shells with height $\sqrt x$.`, R`The line is to the right of the region, so the radius is $${b + c}-x$.`, R`$V=2\pi\int_0^{${b}}(${b + c}-x)\sqrt x\,dx$.`],
          };
        },
        (r) => {
          const k = r.int(2, 6), z = r.bool(), b = r.int(2, 5);
          if (z) return {
            lv: 2, q: R`Find the length of $y=\frac23x^{3/2}$ for $0\le x\le${k * k - 1}$.`, a: f.fr(2 * (k ** 3 - 1), 3), v: num.int((x) => Math.hypot(1, num.d((u) => (2 / 3) * u ** 1.5, x, Math.min(1e-3, x / 4))), 0, k * k - 1),
            hint: R`$y'=\sqrt x$.`,
            why: [R`$1+(y')^2=1+x$, so $L=\int_0^{${k * k - 1}}\sqrt{1+x}\,dx$.`, R`$=\frac23(1+x)^{3/2}\Big|_0^{${k * k - 1}}=\frac23(${k ** 3}-1)$.`, R`$=${f.frac(2 * (k ** 3 - 1), 3)}$.`],
          };
          const n = b ** 3 - 1, A = f.fr(n * b + 3 * (b - 1), 6 * b);
          return {
            lv: 3, q: R`Find the length of $y=\dfrac{x^3}6+\dfrac1{2x}$ for $1\le x\le${b}$.`, a: A, v: num.int((x) => Math.hypot(1, num.d((u) => u ** 3 / 6 + 1 / (2 * u), x)), 1, b),
            hint: R`$1+(y')^2$ is a perfect square here.`,
            why: [R`$y'=\frac{x^2}2-\frac1{2x^2}$, so $(y')^2=\frac{x^4}4-\frac12+\frac1{4x^4}$.`, R`Adding $1$ flips the middle sign: $1+(y')^2=\left(\frac{x^2}2+\frac1{2x^2}\right)^2$.`, R`$L=\left[\frac{x^3}6-\frac1{2x}\right]_1^{${b}}=\left(\frac{${b ** 3}}6-\frac1{${2 * b}}\right)-\left(\frac16-\frac12\right)=${T(A)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), z = r.int(0, 2), [nm, c, A, n, d, note] = [["squares", 4, "(2y)^2=4y^2", 16, 3, ""], ["semicircles (diameter in the base)", Math.PI / 2, R`\frac12\pi y^2`, 2, 3, "*pi"], ["equilateral triangles", Math.sqrt(3), R`\frac{\sqrt3}4(2y)^2=\sqrt3\,y^2`, 4, 3, "*sqrt(3)"]][z], ans = `${f.fr(n * a ** 3, d)}${note}`;
          return {
            lv: 2, q: R`A solid's base is the disk $x^2+y^2\le${a * a}$. Cross-sections perpendicular to the $x$-axis are ${nm}. Find its volume.`, a: ans, form: "any", v: num.int((x) => c * (a * a - x * x), -a, a),
            hint: R`The slice at $x$ has side (or diameter) $2y=2\sqrt{${a * a}-x^2}$.`,
            why: [R`The slice's area is $${A}$, with $y^2=${a * a}-x^2$.`, R`$\int_{-${a}}^{${a}}(${a * a}-x^2)\,dx=\frac43\cdot${a}^3=${f.frac(4 * a ** 3, 3)}$.`, R`Multiply by the constant in front: $V=${T(ans)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), n = r.int(2, 5), z = r.bool();
          return z ? {
            lv: 3, q: R`Find the area of one petal of $r=${a === 1 ? "" : a}\sin(${n}\theta)$.`, a: `${f.fr(a * a, 4 * n)}*pi`, v: num.int((t) => 0.5 * (a * Math.sin(n * t)) ** 2, 0, Math.PI / n),
            fig: fig.plot({ x: [-1.15 * a, 1.15 * a], y: [-1.15 * a, 1.15 * a], equal: true, w: 220, par: [{ x: (t) => a * Math.sin(n * t) * Math.cos(t), y: (t) => a * Math.sin(n * t) * Math.sin(t), t: [0, 2 * Math.PI] }, { x: (t) => a * Math.sin(n * t) * Math.cos(t), y: (t) => a * Math.sin(n * t) * Math.sin(t), t: [0, Math.PI / n], c: 2, fill: true }] }),
            hint: R`One petal is traced between consecutive zeros of $r$.`,
            why: [R`$r=0$ at $\theta=0$ and next at $\theta=\frac\pi{${n}}$.`, R`$A=\frac12\int_0^{\pi/${n}}${a * a === 1 ? "" : a * a}\sin^2(${n}\theta)\,d\theta$. The average of $\sin^2$ over this half period is $\frac12$.`, R`$A=\frac12\cdot${a * a}\cdot\frac12\cdot\frac\pi{${n}}=${T(`${f.fr(a * a, 4 * n)}*pi`)}$.`],
          } : {
            lv: 3, q: R`Find the area inside the cardioid $r=${a}(1+\cos\theta)$.`.replace("r=1(", "r=("), a: `${f.fr(3 * a * a, 2)}*pi`, v: num.int((t) => 0.5 * (a * (1 + Math.cos(t))) ** 2, 0, 2 * Math.PI),
            fig: fig.plot({ x: [-0.6 * a, 2.3 * a], y: [-1.5 * a, 1.5 * a], equal: true, w: 230, par: [{ x: (t) => a * (1 + Math.cos(t)) * Math.cos(t), y: (t) => a * (1 + Math.cos(t)) * Math.sin(t), t: [0, 2 * Math.PI], fill: true }] }),
            hint: R`$A=\frac12\int_0^{2\pi}r^2\,d\theta$.`,
            why: [R`$r^2=${a * a}(1+2\cos\theta+\cos^2\theta)$.`, R`Over $[0,2\pi]$: $1$ gives $2\pi$, $2\cos\theta$ gives $0$, $\cos^2\theta$ gives $\pi$. Total $3\pi$.`, R`$A=\frac12\cdot${a * a}\cdot3\pi=${T(`${f.fr(3 * a * a, 2)}*pi`)}$.`],
          };
        },
        (r) => {
          const L = r.pick([20, 30, 40, 50, 60]), w = r.pick([1, 2, 3]), B = r.int(4, 30), up = r.bool(), h = up ? L : L / 2, rope = (w * (L * L - (L - h) ** 2)) / 2;
          return {
            lv: 3, q: R`A ${B} lb bucket hangs from ${L} ft of rope weighing ${w} lb per foot. How much work (ft-lb) does it take to pull the bucket up ${h} ft${up ? "" : ", halfway"}?`, a: B * h + rope, v: num.int((y) => B + w * (L - y), 0, h),
            hint: R`After pulling up $y$ ft, how much rope is still hanging?`,
            why: [R`With $y$ ft pulled in, the weight hanging is $${B}+${w === 1 ? "" : w}(${L}-y)$ lb.`, R`$W=\int_0^{${h}}\left[${B}+${w === 1 ? "" : w}(${L}-y)\right]dy$.`, R`Bucket: $${B}\cdot${h}=${B * h}$. Rope: $${w === 1 ? "" : w + "\\cdot"}\frac{${L}^2-${L - h}^2}2=${rope}$. Total $${B * h + rope}$ ft-lb.`],
          };
        },
      ],
    },

    seqser: {
      guide: {
        ideas: [
          R`A **sequence** converges to $L$ if its terms approach $L$. A **series** $\sum a_n$ converges to $S$ if its partial sums $S_N=a_1+\cdots+a_N$ approach $S$.`,
          R`**Geometric:** $\displaystyle\sum_{n=0}^\infty ar^n=\frac a{1-r}$ when $|r|<1$. Otherwise it diverges (for $a\ne0$).`,
          R`**Telescoping:** if $a_n=b_n-b_{n+1}$ then $S_N=b_1-b_{N+1}$.`,
          R`**Divergence test:** if $a_n\not\to0$, then $\sum a_n$ diverges. If $a_n\to0$, you know nothing yet.`,
          R`**Monotone convergence:** an increasing sequence that is bounded above converges.`,
        ],
        approach: [
          R`Sequence limits: treat $n$ as $x\to\infty$. Remember $\left(1+\frac an\right)^n\to e^a$ and $r^n\to0$ for $|r|<1$.`,
          R`For a geometric series, find the first term actually present and the ratio. The sum is $\frac{\text{first term}}{1-r}$.`,
          R`If terms look like $\frac1{n(n+k)}$, use partial fractions and write out several terms to see what survives.`,
          R`For a recursion $a_{n+1}=f(a_n)$, show the limit exists, then solve $L=f(L)$.`,
        ],
        ex: {
          q: R`Find $\displaystyle\sum_{n=2}^\infty\frac{3}{4^n}$.`,
          s: [R`First term: $\frac3{16}$. Ratio: $\frac14$.`, R`Sum: $\frac{3/16}{1-1/4}=\frac{3/16}{3/4}$.`],
          a: R`$\frac14$`,
        },
        traps: [
          R`Mixing up $a_n\to0$ (terms) with convergence of $\sum a_n$ (sums). $\sum\frac1n$ diverges.`,
          R`Using $\frac a{1-r}$ with the wrong first term when the sum doesn't start at $n=0$.`,
          R`Solving $L=f(L)$ for a sequence that diverges gives a meaningless number.`,
        ],
        fig: fig.draw(320, 120, [fig.P.line(15, 70, 305, 70, { c: 0 }), ...[0, 1, 2, 3, 4].map((k) => fig.P.dot(15 + 280 * (1 - 0.5 ** k), 70, "", { c: 1 })), ...[1, 2, 3].map((k) => fig.P.text(15 + 280 * (1 - 0.75 * 2 * 0.5 ** k), 50, ["", "1/2", "1/4", "1/8"][k], { c: 1 })), fig.P.dot(295, 70, "1", { c: 2, dx: 0, dy: 18 }), fig.P.text(15, 88, "0")]),
        figcap: R`$\frac12+\frac14+\frac18+\cdots=1$: each step covers half of what is left.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 7), b = r.int(2, 6), z = r.int(0, 3), c = r.nz(-5, 5);
          const C = [
            [R`\left(1+\frac{${a}}{n}\right)^{${b}n}`, `e^${a * b}`, [R`$\left(1+\frac{${a}}n\right)^n\to e^{${a}}$.`, R`Raise it to the power $${b}$: $e^{${a * b}}$.`], (n) => Math.exp(b * n * Math.log1p(a / n))],
            [R`\sqrt{n^2+${a}n}-n`, f.fr(a, 2), [R`Multiply by the conjugate: $\frac{${a}n}{\sqrt{n^2+${a}n}+n}$.`, R`Divide by $n$: $\frac{${a}}{\sqrt{1+${a}/n}+1}\to\frac{${a}}2=${f.frac(a, 2)}$.`], (n) => (a * n) / (Math.sqrt(n * n + a * n) + n)],
            [R`n\sin\left(\frac{${a}}{${b}n}\right)`, f.fr(a, b), [R`Let $u=\frac{${a}}{${b}n}\to0$. Then $n=\frac{${a}}{${b}u}$.`, R`$\frac{${a}}{${b}}\cdot\frac{\sin u}u\to${f.frac(a, b)}$.`], (n) => n * Math.sin(a / (b * n))],
            [R`\frac{${a}^{n+1}${f.sg(c)}}{${a}^n+n}`, a, [R`Divide top and bottom by $${a}^n$, which grows faster than $n$.`, R`$\frac{${a}${c < 0 ? "-" : "+"}${Math.abs(c)}/${a}^n}{1+n/${a}^n}\to${a}$.`], (n) => a],
          ][z];
          return { q: R`Find $\displaystyle\lim_{n\to\infty}${C[0]}$.`, a: C[1], v: near(C[3](1e7), V(C[1]), 1e-4), hint: [R`Compare with $\left(1+\frac an\right)^n\to e^a$.`, R`Multiply by the conjugate.`, R`Use $\frac{\sin u}u\to1$.`, R`Divide by the fastest-growing term.`][z], why: C[2] };
        },
        (r) => {
          const q = r.int(3, 7), p = r.int(1, q - 1) * r.pick([1, -1]), c = r.int(1, 9), k = r.int(1, 3);
          const g = f.gcd(p, q), P = p / g, Q = q / g, n = c * P ** k, d = Q ** (k - 1) * (Q - P), rt = P < 0 ? R`\left(${f.frac(P, Q)}\right)` : R`\left(${f.frac(P, Q)}\right)`;
          return {
            q: R`Find $\displaystyle\sum_{n=${k}}^\infty ${c === 1 ? "" : c}${rt}^n$.`, a: f.fr(n, d), v: num.sum((i) => c * (P / Q) ** i, k, 400),
            hint: R`Sum $=\dfrac{\text{first term}}{1-r}$. The sum starts at $n=${k}$.`,
            why: [R`First term: $${c}\cdot${rt}^{${k}}=${f.frac(n, Q ** k)}$. Ratio: $${f.frac(P, Q)}$, smaller than $1$ in size.`, R`$1-r=${f.frac(Q - P, Q)}$.`, R`Sum: $${f.frac(n, Q ** k)}\div${f.frac(Q - P, Q)}=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), s = r.int(1, 3), c = r.int(1, 6);
          let n = 0, d = 1;
          for (let i = s; i < s + k; i++) { n = n * i + d; d *= i; const g = f.gcd(n, d); n /= g; d /= g; }
          const st2 = Array.from({ length: k }, (_, i) => (s + i === 1 ? "1" : R`\frac1{${s + i}}`)).join("+");
          return {
            lv: 2, q: R`Find $\displaystyle\sum_{n=${s}}^\infty\frac{${c}}{n(n+${k})}$.`, a: f.fr(c * n, k * d), v: near(num.sum((i) => c / (i * (i + k)), s, 200000) + c / 200000, (c * n) / (k * d), 1e-4) && near(V(f.fr(c * n, k * d)), (c * n) / (k * d)),
            hint: R`$\frac{${c}}{n(n+${k})}=${c === k ? "" : f.frac(c, k)}\left(\frac1n-\frac1{n+${k}}\right)$. Write out some terms.`,
            why: [R`$\frac{${c}}{n(n+${k})}=${c === k ? "" : f.frac(c, k)}\left(\frac1n-\frac1{n+${k}}\right)$.`, R`Each $-\frac1{n+${k}}$ cancels a later $\frac1n$. Only the first ${k === 1 ? "term survives" : k + " positive terms survive"}: $${st2}=${f.frac(n, d)}$.`, R`The leftover negative terms go to $0$, so the sum is $${f.frac(c, k)}\cdot${f.frac(n, d)}=${f.frac(c * n, k * d)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 9), c = r.int(1, 4), k = r.int(2, 6), Sn = (n) => (a * n) / (c * n + b), n1 = a * b, d1 = (c * k + b) * (c * (k - 1) + b);
          return {
            lv: 2, q: R`The partial sums of $\displaystyle\sum_{n=1}^\infty a_n$ are $S_N=\dfrac{${f.co(a)}N}{${f.co(c)}N+${b}}$. Find the sum of the series and the term $a_{${k}}$.`, a: [f.fr(a, c), f.fr(n1, d1)], labels: ["S", `a_{${k}}`], v: [Sn(1e9), Sn(k) - Sn(k - 1)],
            hint: R`$S=\lim S_N$, and $a_{${k}}=S_{${k}}-S_{${k - 1}}$.`,
            why: [R`$S=\lim_{N\to\infty}S_N=${f.frac(a, c)}$.`, R`$a_{${k}}=S_{${k}}-S_{${k - 1}}=\frac{${a * k}}{${c * k + b}}-\frac{${a * (k - 1)}}{${c * (k - 1) + b}}=${f.frac(n1, d1)}$.`],
          };
        },
        (r) => {
          const L = r.int(2, 7), k = L * L - L, z = r.bool(), m = r.int(2, 5), c = r.int(1, 9) * (m - 1);
          if (z) return {
            lv: 2, q: R`$a_1=1$ and $a_{n+1}=\sqrt{${k}+a_n}$. The sequence is increasing and bounded above. Find its limit.`, a: L, v: (() => { let a = 1; for (let i = 0; i < 80; i++) a = Math.sqrt(k + a); return a; })(),
            hint: R`If $a_n\to L$ then $a_{n+1}\to L$ as well.`,
            why: [R`Take limits on both sides: $L=\sqrt{${k}+L}$, so $L^2-L-${k}=0$.`, R`$(L-${L})(L+${L - 1})=0$.`, R`The terms are positive, so $L=${L}$.`],
          };
          return {
            lv: 2, q: R`$a_1=0$ and $a_{n+1}=\dfrac{a_n+${c}}{${m}}$. Find $\displaystyle\lim_{n\to\infty}a_n$.`, a: c / (m - 1), v: (() => { let a = 0; for (let i = 0; i < 80; i++) a = (a + c) / m; return a; })(),
            hint: R`Solve $L=\frac{L+${c}}{${m}}$.`,
            why: [R`$L=\frac{L+${c}}{${m}}$ gives $${m - 1 === 1 ? "" : m - 1}L=${c}$, so $L=${c / (m - 1)}$.`, R`It does converge: the distance to $${c / (m - 1)}$ is divided by $${m}$ at every step.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = r.int(2, 6), up = r.bool(), A = f.poly([1, -a]);
          const S = `${b}/(${b + a}-x)`;
          return {
            lv: 2, q: R`For which $x$ does $\displaystyle\sum_{n=0}^\infty\frac{${a === 0 ? "x" : `(${A})`}^n}{${b}^n}$ converge, and what is its sum there? Give the endpoints of the open interval and the sum.`, a: [a - b, a + b, S], labels: [R`\text{left}`, R`\text{right}`, "S(x)"],
            v: near(num.sum((n) => (0.4) ** n, 0, 80), V(S, { x: a + 0.4 * b })),
            hint: R`It's geometric with ratio $\frac{${A}}{${b}}$.`,
            why: [R`It converges when $\left|\frac{${A}}{${b}}\right|<1$, i.e. $${a - b}<x<${a + b}$.`, R`Sum: $\frac1{1-\frac{${A}}{${b}}}=\frac{${b}}{${b}-(${A})}=${T(S)}$.`],
          };
        },
        (r) => {
          const h = r.int(2, 12), q = r.int(2, 6), p = q - 1 - (q === 5 ? r.int(0, 1) : 0), n = h * (q + p), d = q - p;
          return {
            lv: 2, q: R`A ball is dropped from ${h} m. After each bounce it rises to $\frac{${p}}{${q}}$ of its previous height. Find the total vertical distance it travels, in metres.`, a: f.fr(n, d), v: h + 2 * num.sum((i) => h * (p / q) ** i, 1, 400),
            hint: R`Every height except the first is travelled twice, up and down.`,
            why: [R`Total $=${h}+2\left(${h}\cdot\frac{${p}}{${q}}+${h}\cdot\left(\frac{${p}}{${q}}\right)^2+\cdots\right)$.`, R`The bracket is geometric: $\frac{${h}\cdot${p}/${q}}{1-${p}/${q}}=${f.frac(h * p, q - p)}$.`, R`$${h}+2\cdot${f.frac(h * p, q - p)}=${f.frac(n, d)}$ m.`],
          };
        },
        {
          lv: 3, q: R`Which statements are always true?`,
          multi: [[R`If $\sum a_n$ converges, then $a_n\to0$`, true], [R`If $a_n\to0$, then $\sum a_n$ converges`, false], [R`If $\sum a_n$ and $\sum b_n$ converge, then $\sum(a_n+b_n)$ converges`, true], [R`If $\sum(a_n+b_n)$ converges, then $\sum a_n$ converges`, false], [R`If $a_n>0$ and the partial sums are bounded, then $\sum a_n$ converges`, true]],
          hint: R`Try $a_n=\frac1n$ and $b_n=-a_n$.`,
          why: [R`$a_n=S_n-S_{n-1}\to S-S=0$, so the first is true. $\sum\frac1n$ shows the converse fails.`, R`Sums of convergent series converge. But $a_n=1$, $b_n=-1$ gives a convergent $\sum(a_n+b_n)$ from two divergent series.`, R`With positive terms the partial sums increase. Increasing and bounded means convergent.`],
        },
      ],
    },

    tests: {
      guide: {
        ideas: [
          R`**$p$-series:** $\sum\frac1{n^p}$ converges exactly when $p>1$. **Integral test:** for positive decreasing $f$, $\sum f(n)$ and $\int_1^\infty f$ behave alike.`,
          R`**Comparison** (positive terms): below a convergent series converges, above a divergent one diverges. **Limit comparison:** $\frac{a_n}{b_n}\to L\in(0,\infty)$ means same behaviour.`,
          R`**Ratio / root:** $L=\lim\left|\frac{a_{n+1}}{a_n}\right|$ or $\lim\sqrt[n]{|a_n|}$. $L<1$ converges absolutely, $L>1$ diverges, $L=1$ says nothing.`,
          R`**Alternating series:** $\sum(-1)^nb_n$ converges if $b_n$ decreases to $0$. The error after $N$ terms is at most the next term, $b_{N+1}$.`,
          R`**Absolute** convergence means $\sum|a_n|$ converges, and it implies convergence. Convergent but not absolutely: **conditional**.`,
        ],
        approach: [
          R`First check $a_n\to0$. If not, it diverges and you're done.`,
          R`Factorials or $n$th powers: ratio or root test. Powers of $n$ only: limit comparison with $\frac1{n^p}$.`,
          R`Alternating signs: test $\sum|a_n|$ first. If that diverges, try the alternating series test.`,
          R`Logs in the denominator: integral test. Growth order: $\ln n\ll n^p\ll a^n\ll n!\ll n^n$.`,
        ],
        ex: [
          { q: R`Does $\displaystyle\sum\frac{n^2+1}{n^4-n+5}$ converge?`, s: [R`For large $n$ the terms look like $\frac{n^2}{n^4}=\frac1{n^2}$.`, R`The ratio with $\frac1{n^2}$ tends to $1$, and $\sum\frac1{n^2}$ converges.`], a: R`Converges` },
          { q: R`Does $\displaystyle\sum\frac{(-1)^n}{\sqrt n}$ converge absolutely?`, s: [R`$\sum\frac1{\sqrt n}$ diverges ($p=\frac12$).`, R`But $\frac1{\sqrt n}$ decreases to $0$, so the alternating series converges.`], a: R`Conditionally convergent` },
        ],
        traps: [
          R`The ratio test gives $L=1$ for every power of $n$. Use comparison there.`,
          R`Being smaller than a divergent series, or bigger than a convergent one, proves nothing.`,
          R`The alternating series test can prove convergence, never divergence.`,
        ],
      },
      qs: [
        (r) => {
          const P = [[R`\sum\frac{1}{n\sqrt n}`, true, R`$\sum\frac1{n\sqrt n}$ is a $p$-series with $p=\frac32>1$: converges.`], [R`\sum\frac{n}{2n+1}`, false, R`$\frac n{2n+1}\to\frac12\ne0$: diverges.`], [R`\sum\frac{5}{\sqrt[3]{n}}`, false, R`$\sum\frac5{\sqrt[3]n}$ has $p=\frac13\le1$: diverges.`], [R`\sum\frac{2^n}{3^{n+1}}`, true, R`$\sum\frac{2^n}{3^{n+1}}$ is geometric with ratio $\frac23$: converges.`], [R`\sum\cos\frac1n`, false, R`$\cos\frac1n\to1\ne0$: diverges.`], [R`\sum\frac{1}{n^2+n}`, true, R`$\frac1{n^2+n}<\frac1{n^2}$: converges.`], [R`\sum\frac{\pi^n}{3^n}`, false, R`$\sum\frac{\pi^n}{3^n}$ has ratio $\frac\pi3>1$: diverges.`], [R`\sum\frac{1}{n!}`, true, R`$\frac1{n!}\le\frac1{2^{n-1}}$: converges.`], [R`\sum\frac{\ln n}{n}`, false, R`$\frac{\ln n}n\ge\frac1n$ for $n\ge3$: diverges.`], [R`\sum n e^{-n}`, true, R`$\sum ne^{-n}$: the ratio of terms tends to $\frac1e<1$: converges.`]];
          const s = [...r.sample(P.filter((x) => x[1]), 2), ...r.sample(P.filter((x) => !x[1]), 2)];
          return { q: R`Which of these series converge?`, multi: s.map((x) => [R`$\displaystyle ${x[0]}$`, x[1]]), hint: R`First ask whether the terms go to $0$. Then look for a $p$-series or geometric series nearby.`, why: s.map((x) => x[2]) };
        },
        (r) => {
          const a = r.int(0, 2), b = a + r.int(1, 3), h = r.bool(), B = h ? 2 * a + r.pick([1, 1, 3]) : b, pn = h ? B - 2 * a : B - a, p = h ? pn / 2 : pn, conv = p > 1, ps = h ? `${pn}/2` : pn, c = r.int(1, 9);
          const den = h ? R`\sqrt{${pw(B, "n")}+${c}}` : `${pw(B, "n")}+${c}`, nm = a === 0 ? "3" : `${pw(a, "n")}+${c}`, o = (q, w) => R`Compare with $\sum\frac1{${q === 1 ? "n" : `n^{${q}}`}}$: ${w ? "converges" : "diverges"}`, o2 = h ? `${B}/2` : B;
          return {
            q: R`Decide whether $\displaystyle\sum_{n=1}^\infty\frac{${nm}}{${den}}$ converges by limit comparison.`,
            mc: [o(ps, conv), o(ps, !conv), o(a === 0 ? (h ? `${B + 2}/2` : B + 1) : o2, a === 0 ? true : (h ? B / 2 : B) > 1), o(h ? `${pn + 4}/2` : pn + 2, !conv)],
            hint: R`Keep only the highest power of $n$ on the top and on the bottom.`,
            why: [R`For large $n$ the term behaves like ${a === 0 ? "a constant" : `$${pw(a, "n")}$`} over $${h ? R`n^{${B}/2}` : pw(B, "n")}$, that is, like $\frac1{n^{${ps}}}$.`, R`The ratio of the two tends to $${a === 0 ? 3 : 1}$, a positive number, so they behave alike.`, R`$p=${h ? f.frac(pn, 2) : pn}$ is ${conv ? "greater than $1$: converges" : "at most $1$: diverges"}.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), k = r.int(1, 5), z = r.int(0, 3);
          const C = [
            [R`\frac{n^{${k}}}{${a}^n}`, f.fr(1, a), R`\left(\frac{n+1}n\right)^{${k}}\cdot\frac1{${a}}`, (n) => (((n + 1) / n) ** k) / a],
            [R`\frac{(2n)!}{${a}^n(n!)^2}`, f.fr(4, a), R`\frac{(2n+2)(2n+1)}{${a}(n+1)^2}`, (n) => ((2 * n + 2) * (2 * n + 1)) / (a * (n + 1) ** 2)],
            [R`\frac{${a}^n\,n!}{n^n}`, `${a}/e`, R`${a}\left(\frac{n}{n+1}\right)^n`, (n) => a * Math.exp(-n * Math.log1p(1 / n))],
            [R`\frac{(n!)^2\,${a}^n}{(2n)!}`, f.fr(a, 4), R`\frac{${a}(n+1)^2}{(2n+2)(2n+1)}`, (n) => (a * (n + 1) ** 2) / ((2 * n + 2) * (2 * n + 1))],
          ][z], L = V(C[1]);
          return {
            lv: 2, q: R`Let $a_n=\displaystyle ${C[0]}$. Find $L=\displaystyle\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|$ (and decide what the ratio test says about $\sum a_n$).`, a: C[1], v: near(C[3](1e7), L),
            hint: R`Write $a_{n+1}$ with $n+1$ everywhere, divide, and cancel factorials and powers.`,
            why: [R`$\frac{a_{n+1}}{a_n}=${C[2]}$.`, R`As $n\to\infty$ this tends to $L=${T(C[1])}${z === 2 ? R`\approx${f.num(L, 3)}` : ""}$.`, L === 1 ? R`$L=1$: the ratio test is silent. ${z === 1 ? R`(Here $a_n\approx\frac1{\sqrt{\pi n}}$, so the series diverges.)` : R`(Here every ratio exceeds $1$, so the terms grow and the series diverges.)`}` : R`$L${L < 1 ? "<" : ">"}1$, so $\sum a_n$ ${L < 1 ? "converges" : "diverges"}.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = a + r.int(1, 4), z = r.int(0, 1);
          const C = [
            [R`\sum_{n=2}^\infty\frac{1}{n(\ln n)^{${a === 1 ? "" : a}p}}`, `(${f.fr(1, a)},inf)`, [R`Integral test: with $u=\ln x$, $\int_2^\infty\frac{dx}{x(\ln x)^{${a === 1 ? "" : a}p}}=\int_{\ln2}^\infty\frac{du}{u^{${a === 1 ? "" : a}p}}$.`, R`It converges exactly when $${a === 1 ? "" : a}p>1$: $p>${f.frac(1, a)}$.`]],
            [R`\sum_{n=1}^\infty\frac{n^{${a}}}{(n^{${b}}+1)^p}`.replace("n^{1}", "n"), `(${f.fr(a + 1, b)},inf)`, [R`The terms behave like $\frac{1}{n^{${b}p-${a}}}$.`, R`Need $${b}p-${a}>1$: $p>${f.frac(a + 1, b)}$.`]],
          ][z];
          return { lv: 2, q: R`For which real $p$ does $\displaystyle ${C[0]}$ converge?`, iv: C[1], hint: R`Reduce it to a $p$-series or to $\int\frac{du}{u^q}$.`, why: C[2] };
        },
        (r) => {
          const P = [
            [R`\sum\frac{(-1)^n}{n^2+1}`, 0, [R`$\sum\frac1{n^2+1}$ converges by comparison with $\frac1{n^2}$.`]],
            [R`\sum\frac{(-1)^n n}{n^2+1}`, 1, [R`$\sum\frac n{n^2+1}$ behaves like $\sum\frac1n$ and diverges, so not absolutely.`, R`$\frac n{n^2+1}$ decreases to $0$, so the alternating series test applies.`]],
            [R`\sum\frac{(-1)^n n}{n+3}`, 2, [R`$\frac n{n+3}\to1$, so the terms don't go to $0$. The divergence test finishes it.`]],
            [R`\sum_{n\ge2}\frac{(-1)^n}{\ln n}`, 1, [R`$\frac1{\ln n}>\frac1n$, so $\sum\frac1{\ln n}$ diverges.`, R`$\frac1{\ln n}$ decreases to $0$, so the alternating series converges.`]],
            [R`\sum\frac{\sin n}{n^{3/2}}`, 0, [R`$\left|\frac{\sin n}{n^{3/2}}\right|\le\frac1{n^{3/2}}$, a convergent $p$-series. (It isn't alternating, and it doesn't need to be.)`]],
            [R`\sum\frac{(-3)^n}{n^3}`, 2, [R`$\frac{3^n}{n^3}\to\infty$: exponentials beat powers. The terms don't go to $0$.`]],
            [R`\sum\frac{(-1)^n(n+1)}{n^{3/2}}`, 1, [R`$\frac{n+1}{n^{3/2}}$ behaves like $\frac1{\sqrt n}$, so the absolute series diverges.`, R`It equals $\frac1{\sqrt n}+\frac1{n^{3/2}}$, which decreases to $0$, so the series converges.`]],
            [R`\sum\frac{(-1)^n n^5}{2^n}`, 0, [R`Ratio test on $\frac{n^5}{2^n}$: $L=\frac12<1$.`]],
            [R`\sum(-1)^n\left(1+\frac1n\right)^n`, 2, [R`$\left(1+\frac1n\right)^n\to e\ne0$. The divergence test finishes it.`]],
          ], x = r.pick(P), o = ["Converges absolutely", "Converges conditionally", "Diverges"];
          return { lv: 2, q: R`Classify $\displaystyle ${x[0]}$.`, keep: true, ans: x[1], mc: o, hint: R`Check that the terms go to $0$. Then test the series of absolute values.`, why: [...x[2], R`So it ${["converges absolutely", "converges conditionally", "diverges"][x[1]]}.`] };
        },
        (r) => {
          const p = r.int(1, 3), k = r.int(p === 1 ? 20 : p === 2 ? 5 : 3, p === 1 ? 90 : p === 2 ? 30 : 10), z = r.bool();
          if (z) return {
            lv: 3, q: R`How many terms of $\displaystyle\sum_{n=1}^\infty\frac{(-1)^{n+1}}{n^{${p}}}$ must be added so that the alternating series bound guarantees an error of at most $\frac1{${k ** p}}$?`.replace("n^{1}", "n"), a: k - 1, v: (() => { let N = 1; while (1 / (N + 1) ** p > 1 / k ** p + 1e-13) N++; return N; })(),
            hint: R`The error after $N$ terms is at most the first omitted term.`,
            why: [R`After $N$ terms the error is at most $\frac1{(N+1)^{${p}}}$.`.replace("^{1}", ""), R`Need $(N+1)^{${p}}\ge${k ** p}$, so $N+1\ge${k}$.`.replace("^{1}", ""), R`The smallest such $N$ is $${k - 1}$.`],
          };
          const q = r.int(1, 3), m = r.int(3, 12);
          return {
            lv: 3, q: R`Using $\displaystyle\sum_{n>N}\frac1{n^{${q + 1}}}\le\int_N^\infty\frac{dx}{x^{${q + 1}}}$, find the smallest $N$ for which this bound guarantees that $S_N$ is within $\frac1{${q * m ** q}}$ of the sum $\displaystyle\sum_{n=1}^\infty\frac1{n^{${q + 1}}}$.`, a: m, v: (() => { let N = 1; while (1 / (q * N ** q) > 1 / (q * m ** q) + 1e-13) N++; return N; })(),
            hint: R`Evaluate the integral as a function of $N$.`,
            why: [R`$\int_N^\infty x^{-${q + 1}}dx=\frac1{${q === 1 ? "" : q}N^{${q}}}$.`.replace("^{1}", ""), R`Need $\frac1{${q === 1 ? "" : q}N^{${q}}}\le\frac1{${q * m ** q}}$, i.e. $N^{${q}}\ge${m ** q}$.`.replaceAll("^{1}", ""), R`So $N=${m}$.`],
          };
        },
        {
          lv: 3, q: R`Which step in this argument is wrong? Claim: $\displaystyle\sum_{n=2}^\infty\frac1{n^2-n}$ "diverges".`, keep: true, ans: 2,
          mc: [R`For $n\ge2$, $\;n^2-n>0$, so all terms are positive`, R`For $n\ge2$, $\;n^2-n\ge n$ , so $\frac1{n^2-n}\le\frac1n$`, R`$\sum\frac1n$ diverges, so by comparison $\sum\frac1{n^2-n}$ diverges`],
          hint: R`Which direction does each half of the comparison test go?`,
          why: [R`$n^2-n\ge n$ means $n\ge2$, so the inequality is right.`, R`Being **smaller** than a divergent series says nothing. That is the error.`, R`In fact $\frac1{n^2-n}=\frac1{n-1}-\frac1n$ telescopes, and the sum is $1$.`],
        },
        {
          lv: 3, q: R`Suppose $a_n>0$ and $\sum a_n$ converges. Which of these must also converge?`,
          multi: [[R`$\sum a_n^2$`, true], [R`$\sum(-1)^na_n$`, true], [R`$\sum\sqrt{a_n}$`, false], [R`$\sum\sin a_n$`, true], [R`$\sum\frac1{a_n}$`, false], [R`$\sum n\,a_n$`, false]],
          hint: R`$a_n\to0$, so eventually $a_n<1$. For a counterexample try $a_n=\frac1{n^2}$.`,
          why: [R`Eventually $a_n<1$, so $a_n^2<a_n$. Also $0<\sin a_n<a_n$ then, and $\sum|(-1)^na_n|=\sum a_n$. Those three converge.`, R`With $a_n=\frac1{n^2}$: $\sqrt{a_n}=\frac1n$ and $na_n=\frac1n$ both give divergent series.`, R`$a_n\to0$ forces $\frac1{a_n}\to\infty$, so that one always diverges.`],
        },
      ],
    },

    taylor: {
      guide: {
        ideas: [
          R`Taylor series of $f$ at $a$: $\displaystyle\sum_{n=0}^\infty\frac{f^{(n)}(a)}{n!}(x-a)^n$. So the coefficient of $(x-a)^n$ is $\frac{f^{(n)}(a)}{n!}$.`,
          R`For all $x$: $e^x=\sum\frac{x^n}{n!}$, $\;\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots$, $\;\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\cdots$.`,
          R`For $|x|<1$: $\frac1{1-x}=\sum x^n$, $\;\ln(1+x)=x-\frac{x^2}2+\frac{x^3}3-\cdots$, $\;\arctan x=x-\frac{x^3}3+\frac{x^5}5-\cdots$.`,
          R`A power series converges for $|x-a|<R$ and diverges for $|x-a|>R$. Test the two endpoints separately. Inside, differentiate and integrate term by term.`,
          R`**Remainder:** $|f(x)-T_n(x)|\le\frac{M|x-a|^{n+1}}{(n+1)!}$ when $|f^{(n+1)}|\le M$ between $a$ and $x$.`,
        ],
        approach: [
          R`Build new series from the known ones: substitute ($x\to-2x^2$), multiply, integrate, differentiate. Compute derivatives only as a last resort.`,
          R`For $R$ use the ratio test, then plug in each endpoint and use a different test.`,
          R`For limits, replace functions by their first few terms and cancel.`,
          R`To find a sum, match it with a known series at a particular $x$.`,
        ],
        ex: {
          q: R`Find the Maclaurin series of $x\,e^{-x^2}$ and $f^{(5)}(0)$.`,
          s: [R`$e^{u}$ with $u=-x^2$: $1-x^2+\frac{x^4}2-\cdots$.`, R`Times $x$: $x-x^3+\frac{x^5}2-\cdots$.`, R`$f^{(5)}(0)=5!\cdot\frac12$.`],
          a: R`$f^{(5)}(0)=60$`,
        },
        traps: [
          R`The coefficient isn't the derivative. Don't lose the $n!$.`,
          R`Convergence at one endpoint says nothing about the other.`,
          R`$\frac1{1-x}=\sum x^n$ is false outside $|x|<1$, even though the left side makes sense there.`,
        ],
        fig: fig.plot({ x: [-6, 6], y: [-3, 3], fns: [{ f: Math.sin, label: "sin x", at: -5 }, { f: (x) => x, c: 3, dash: true, label: "T1", at: 2.2 }, { f: (x) => x - x ** 3 / 6, c: 4, dash: true, label: "T3", at: 2.6 }, { f: (x) => x - x ** 3 / 6 + x ** 5 / 120 - x ** 7 / 5040, c: 2, label: "T7", at: 4.6 }] }),
        figcap: R`Higher-degree Taylor polynomials follow $\sin x$ further from $0$.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 4), n = r.int(2, 5), z = r.int(0, 2);
          const C = [
            [R`\sqrt x`, n * n, `${n}+(x-${n * n})/${2 * n}-(x-${n * n})^2/${8 * n ** 3}`, Math.sqrt, [R`f(${n * n})=${n}`, R`f'=\frac1{2\sqrt x}=\frac1{${2 * n}}`, R`f''=-\frac14x^{-3/2}=-\frac1{${4 * n ** 3}}`]],
            [R`\ln x`, k, `ln(${k})+(x-${k})/${k}-(x-${k})^2/${2 * k * k}`, Math.log, [R`f(${k})=\ln${k}`, R`f'=\frac1x=\frac1{${k}}`, R`f''=-\frac1{x^2}=-\frac1{${k * k}}`]],
            [`e^{${k}x}`, 0, `1+${k}x+${f.fr(k * k, 2)}*x^2`, (x) => Math.exp(k * x), [R`f(0)=1`, R`f'=${k}e^{${k}x}=${k}`, R`f''=${k * k}e^{${k}x}=${k * k}`]],
          ][z], a = C[1];
          return {
            q: R`Find the second-degree Taylor polynomial of $f(x)=${C[0]}$ at $a=${a}$.`, a: C[2], v: (x) => C[3](a) + num.d(C[3], a) * (x - a) + (num.d((u) => num.d(C[3], u), a) / 2) * (x - a) ** 2,
            hint: R`$T_2=f(a)+f'(a)(x-a)+\frac{f''(a)}2(x-a)^2$.`,
            why: [R`At $x=${a}$: $${C[4].join(R`,\;`)}$.`, R`Divide the last one by $2!$.`, R`$T_2(x)=${T(C[2])}$.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = r.int(2, 5), p = r.pick([0, 1, 2]), s = r.bool(), X = a === 0 ? "x" : `(${f.poly([1, -a])})`, nn = p === 0 ? "" : p === 1 ? "n\\," : "n^2\\,", lo = a - b, hi = a + b;
          const le = p === 2 ? "[" : p === 1 ? (s ? "(" : "[") : "(", re = p === 2 ? "]" : p === 1 ? (s ? "]" : ")") : ")";
          const e1 = (good) => (p === 2 ? R`the absolute values are $\frac1{n^2}$: converges` : p === 0 ? R`the terms are $\pm1$: diverges` : good ? R`it is $\sum\frac{(-1)^n}n$: converges` : R`it is $\sum\frac1n$: diverges`);
          return {
            lv: 2, q: R`Find the interval of convergence of $\displaystyle\sum_{n=1}^\infty\frac{${s ? "(-1)^n" : ""}${X}^n}{${nn}${b}^n}$.`, iv: `${le}${lo},${hi}${re}`,
            hint: R`Ratio test for the radius, then check both endpoints.`,
            why: [R`The ratio tends to $\frac{|${a === 0 ? "x" : f.poly([1, -a])}|}{${b}}$, so $R=${b}$ and the centre is $${a}$: $${lo}<x<${hi}$.`, R`At $x=${hi}$ ${e1(s)}.`, R`At $x=${lo}$ ${e1(!s)}.`, R`Interval: $${le}${lo},${hi}${re}$.`],
          };
        },
        (r) => {
          const c = r.int(2, 3), m = r.int(1, 3), j = r.int(2, 4), z = r.int(0, 3);
          const C = [
            [`${pw(m)}e^{-${c}x}`, m + j, (-c) ** j, f.fact(j), R`\frac{(-${c}x)^{${j}}}{${j}!}`, "e^{u}", `u=-${c}x`],
            [`${pw(m)}\\sin(${c}x)`, m + 3, -(c ** 3), 6, R`-\frac{(${c}x)^3}{3!}`, "\\sin u", `u=${c}x`],
            [R`\frac{${pw(m)}}{1+${c}x^2}`, m + 4, c * c, 1, `(-${c}x^2)^2`, R`\frac1{1-u}`, `u=-${c}x^2`],
            [`${pw(m)}\\cos(x^2)`, m + 4, -1, 2, R`-\frac{(x^2)^2}{2!}`, "\\cos u", "u=x^2"],
          ][z], N = C[1], A = (f.fact(N) * C[2]) / C[3];
          return {
            lv: 2, q: R`Let $f(x)=${C[0]}$. Find $f^{(${N})}(0)$ without differentiating ${N} times.`, a: A, v: (() => { let c0 = 0; const M = 4096, rad = 0.35, g = [(w) => MQ.evalAst(MQ.parse(`x^${m}*e^(-${c}x)`), { x: w }), (w) => MQ.evalAst(MQ.parse(`x^${m}*sin(${c}x)`), { x: w }), (w) => MQ.evalAst(MQ.parse(`x^${m}/(1+${c}x^2)`), { x: w }), (w) => MQ.evalAst(MQ.parse(`x^${m}*cos(x^2)`), { x: w })][z]; const K = 64; for (let i = 0; i < K; i++) { const t = (2 * Math.PI * i) / K, w = g([rad * Math.cos(t), rad * Math.sin(t)]); c0 += w[0] * Math.cos(N * t) + w[1] * Math.sin(N * t); } return (c0 / K / rad ** N) * f.fact(N); })(),
            hint: R`The coefficient of $x^{${N}}$ in the Maclaurin series is $\frac{f^{(${N})}(0)}{${N}!}$.`,
            why: [R`Use the series for $${C[5]}$ with $${C[6]}$, times $${pw(m)}$.`, R`The $x^{${N}}$ term comes from $${pw(m)}\cdot\left(${C[4]}\right)$, so its coefficient is $${f.frac(C[2], C[3])}$.`, R`$f^{(${N})}(0)=${N}!\cdot${C[2] < 0 ? `\\left(${f.frac(C[2], C[3])}\\right)` : f.frac(C[2], C[3])}=${A}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(1, 4), z = r.int(0, 3);
          const C = [
            [R`\frac{\sin(${a}x)-${a}x}{x^3}`, f.fr(-(a ** 3), 6), [R`$\sin(${a}x)=${a}x-\frac{${a ** 3}x^3}{6}+\cdots$.`, R`The $${a}x$ cancels, leaving $-\frac{${a ** 3}}6+(\text{terms with }x^2)$.`], (x) => -(a ** 3) / 6 + (a ** 5 * x * x) / 120],
            [R`\frac{\cos(${a}x)-1+${f.fr(a * a, 2)}x^2}{x^4}`, f.fr(a ** 4, 24), [R`$\cos(${a}x)=1-\frac{${a * a}x^2}2+\frac{${a ** 4}x^4}{24}-\cdots$.`, R`The first two terms cancel, leaving $\frac{${a ** 4}}{24}$ plus terms with $x^2$.`], (x) => (Math.cos(a * x) - 1 + (a * a * x * x) / 2) / x ** 4],
            [R`\frac{e^{${a}x}-1-${a}x}{${b === 1 ? "" : b}x\sin x}`, f.fr(a * a, 2 * b), [R`Top: $\frac{${a * a}x^2}2+\cdots$. Bottom: $${b === 1 ? "" : b}x(x-\cdots)=${b === 1 ? "" : b}x^2-\cdots$.`, R`The ratio of the leading terms is the limit.`], null],
            [R`\frac{\ln(1+${a}x)-${a}x}{x^2}`, f.fr(-a * a, 2), [R`$\ln(1+${a}x)=${a}x-\frac{${a * a}x^2}2+\cdots$.`, R`The $${a}x$ cancels, leaving $-\frac{${a * a}}2$ plus terms with $x$.`], null],
          ][z], g = z === 0 ? (x) => (Math.sin(a * x) - a * x) / x ** 3 : z === 1 ? C[3] : z === 2 ? (x) => (Math.exp(a * x) - 1 - a * x) / (b * x * Math.sin(x)) : (x) => (Math.log1p(a * x) - a * x) / (x * x);
          return { lv: 2, q: R`Use series to evaluate $\displaystyle\lim_{x\to0}${C[0].replace(/\+(\d+)\/2x/, R`+\frac{$1}{2}x`).replace(/\+1x/, "+x")}$.`, a: C[1], v: near((g(0.004) + g(-0.004)) / 2, V(C[1]), 3e-3), hint: R`Write out the Maclaurin series far enough that something survives the cancelling.`, why: [...C[2], R`Limit: $${T(C[1])}$.`] };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(3, 6), z = r.int(0, 3);
          const C = [
            [R`\sum_{n=0}^\infty\frac{(-1)^n${a}^n}{n!}`, `e^(-${a})`, [R`This is $\sum\frac{u^n}{n!}=e^u$ with $u=-${a}$.`], (n) => (-a) ** n / f.fact(n), 0],
            [R`\sum_{n=1}^\infty\frac{n}{${b}^{n}}`, f.fr(b, (b - 1) ** 2), [R`Differentiate $\frac1{1-x}=\sum x^n$ and multiply by $x$: $\sum nx^n=\frac x{(1-x)^2}$.`, R`At $x=\frac1{${b}}$: $\frac{1/${b}}{(${b - 1}/${b})^2}=${f.frac(b, (b - 1) ** 2)}$.`], (n) => n / b ** n, 1],
            [R`\sum_{n=1}^\infty\frac{1}{n\,${b}^n}`, `ln(${f.fr(b, b - 1)})`, [R`Integrate $\frac1{1-x}=\sum x^n$: $-\ln(1-x)=\sum_{n\ge1}\frac{x^n}n$.`, R`At $x=\frac1{${b}}$: $-\ln\frac{${b - 1}}{${b}}=\ln\frac{${b}}{${b - 1}}$.`], (n) => 1 / (n * b ** n), 1],
            [R`\sum_{n=0}^\infty\frac{(-1)^n\pi^{2n}}{${b === 3 || b === 6 || b === 4 ? b : 3}^{2n}(2n)!}`, b === 4 ? "sqrt(2)/2" : b === 6 ? "sqrt(3)/2" : "1/2", [R`This is $\cos x=\sum\frac{(-1)^nx^{2n}}{(2n)!}$ at $x=\frac\pi{${b === 4 || b === 6 ? b : 3}}$.`], (n) => ((-1) ** n * (Math.PI / (b === 4 || b === 6 ? b : 3)) ** (2 * n)) / f.fact(2 * n), 0],
          ][z];
          return { lv: 2, q: R`Find the exact sum $\displaystyle ${C[0]}$.`, a: C[1], v: num.sum(C[3], C[4], 60), hint: R`Which known power series is this, and at which $x$?`, why: [...C[2], R`Sum: $${T(C[1])}$.`] };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.nz(-2, 2), c2 = [1, a, a * a / 2, a ** 3 / 6], g = [1, b, b * b, b ** 3], P = [0, 1, 2, 3].map((n) => num.sum((i) => c2[i] * g[n - i], 0, n)), fr6 = (x) => f.fr(Math.round(x * 6), 6), A = `1+${fr6(P[1])}*x+${fr6(P[2])}*x^2+${fr6(P[3])}*x^3`;
          return {
            lv: 2, q: R`Find the Maclaurin polynomial of degree 3 for $\dfrac{e^{${f.co(a)}x}}{1${st(-b, "x")}}$.`, a: A, v: near((() => { const F = (x) => Math.exp(a * x) / (1 - b * x); return (F(0.01) - V(A, { x: 0.01 })) / 1e-6; })(), 0, 1),
            hint: R`Multiply the two known series and keep terms up to $x^3$.`,
            why: [R`$e^{${f.co(a)}x}=${T(`1+${a}x+${fr6(c2[2])}*x^2+${fr6(c2[3])}*x^3`)}+\cdots$`, R`$\frac1{1${st(-b, "x")}}=${T(`1+${b}x+${b * b}x^2+${b ** 3}x^3`)}+\cdots$`, R`Coefficient of $x^2$: $${fr6(c2[2]).replace(/(\d+)\/(\d+)/, R`\frac{$1}{$2}`)}${f.sg(a * b)}${f.sg(b * b)}=${T(fr6(P[2]))}$. The $x$ and $x^3$ coefficients come out the same way.`, R`$T_3(x)=${T(A)}$.`],
          };
        },
        (r) => {
          const t = r.pick([0.5, 1, 2]), d = r.int(2, 4), s = r.bool();
          let n = 0;
          while (t ** (n + 1) / f.fact(n + 1) > 10 ** -d) n++;
          const ts = f.num(t);
          return {
            lv: 3, q: R`Use the remainder bound $\frac{M|x|^{n+1}}{(n+1)!}$ with $M=1$ to find the smallest $n$ for which the degree-$n$ Maclaurin polynomial of $${s ? "\\sin" : "\\cos"} x$ is guaranteed accurate to within $10^{-${d}}$ at $x=${ts}$.`, a: n,
            v: t ** (n + 1) / f.fact(n + 1) <= 10 ** -d && t ** n / f.fact(n) > 10 ** -d,
            hint: R`Tabulate $\frac{${ts}^{k}}{k!}$ for $k=1,2,3,\dots$ until it drops below $10^{-${d}}$.`,
            why: [R`Every derivative of $${s ? "\\sin" : "\\cos"} x$ is at most $1$ in size, so $M=1$.`, R`$\frac{${ts}^{${n}}}{${n}!}\approx${(t ** n / f.fact(n)).toPrecision(3)}$ is too big.`, R`$\frac{${ts}^{${n + 1}}}{${n + 1}!}\approx${(t ** (n + 1) / f.fact(n + 1)).toFixed(d + 3)}\le10^{-${d}}$, so $n+1=${n + 1}$ and $n=${n}$.`],
          };
        },
        (r) => {
          const c = r.int(2, 4), z = r.bool(), A = z ? `x-${f.fr(c, 3)}*x^3+${f.fr(c * c, 10)}*x^5` : `x-x^${2 * c + 1}/${2 * c + 1}+x^${4 * c + 1}/${4 * c + 1}`;
          return {
            lv: 2, q: R`Find the first three nonzero terms of the Maclaurin series of $F(x)=\displaystyle\int_0^x${z ? `e^{-${c}t^2}` : R`\frac{1}{1+t^{${2 * c}}}`}\,dt$.`, a: A, v: near((num.int((t) => (z ? Math.exp(-c * t * t) : 1 / (1 + t ** (2 * c))), 0, 0.1) - V(A, { x: 0.1 })) * 1e5, 0, 1),
            hint: R`Write the integrand as a series first, then integrate term by term.`,
            why: [z ? R`$e^{-${c}t^2}=1-${c}t^2+\frac{(${c}t^2)^2}{2}-\cdots=1-${c}t^2+${f.frac(c * c, 2)}t^4-\cdots$` : R`$\frac1{1+t^{${2 * c}}}=1-t^{${2 * c}}+t^{${4 * c}}-\cdots$ (geometric with ratio $-t^{${2 * c}}$).`, R`Integrate each term from $0$ to $x$.`, R`$F(x)=${T(A)}-\cdots$`],
          };
        },
        (r) => {
          const p = r.int(2, 4), q = p + r.int(2, 3);
          return {
            lv: 3, q: R`$\displaystyle\sum_{n=0}^\infty c_nx^n$ converges at $x=-${p}$ and diverges at $x=${q}$. Which of these must be true?`,
            multi: [[R`$\sum c_n$ converges`, true], [R`$\sum c_n(-${q + 1})^n$ diverges`, true], [R`$\sum c_n${p}^n$ converges`, false], [R`$\sum c_n(-${q})^n$ diverges`, false], [R`$\sum n\,c_n x^n$ converges for $|x|<${p}$`, true]],
            hint: R`What do you know about the radius $R$?`,
            why: [R`The information says $${p}\le R\le${q}$.`, R`$x=1$ is inside, $x=-${q + 1}$ is outside, and differentiating (or multiplying terms by $n$) keeps the same $R$. Those three are certain.`, R`If $R=${p}$, then $x=${p}$ is the other endpoint and could diverge. If $R=${q}$, then $x=-${q}$ could converge.`],
          };
        },
      ],
    },
  });
})();
