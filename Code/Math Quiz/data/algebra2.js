/* Algebra II */
(function () {
  const { f, fig, num } = MQ, R = String.raw;
  /* rounded decimal answer to d places, with a check that an independent value agrees */
  const ap = (x, d, w) => ({ a: x.toFixed(d), tol: 1.01 * 10 ** -d, ...(w === undefined ? {} : { v: Math.abs(w - x) <= 1e-6 * Math.max(1, Math.abs(x)) }) });
  const lin = (a) => R`(x${f.sg(-a)})`, linA = (a) => (a ? `(x${a > 0 ? "-" + a : "+" + -a})` : "x"), L0 = (a) => (a ? lin(a) : "x");
  /* complex numbers: typed and LaTeX, with optional common denominator */
  const cxA = (a, b, d = 1) => (a || !b ? f.fr(a, d) : "") + (b ? (a && b > 0 ? "+" : "") + f.fr(b, d) + "*i" : "");
  const cxT = (a, b, d = 1) => { const t = f.frac(Math.abs(b), d); return (a || !b ? f.frac(a, d) : "") + (b ? (b < 0 ? (a ? " - " : "-") : a ? " + " : "") + (t === "1" ? "" : t) + "i" : ""); };
  /* roots of ax^2+bx+c in simplest radical form */
  const qf = (a, b, c) => {
    const D = b * b - 4 * a * c, [o, n] = f.sq(D), g = f.gcd(f.gcd(b, o), 2 * a), B = -b / g, O = o / g, A = (2 * a) / g;
    const top = (s) => `${B || ""}${s}${O === 1 ? "" : O + "*"}sqrt(${n})`, T = R`${B || ""}\pm${O === 1 ? "" : O}\sqrt{${n}}`;
    return { D, n, o, A: A === 1 ? [top("+"), top("-")] : [`(${top("+")})/${A}`, `(${top("-")})/${A}`], T: A === 1 ? T : R`\frac{${T}}{${A}}`, v: [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)] };
  };
  const inf = Infinity;

  MQ.add("algebra2", {
    functions: {
      guide: {
        ideas: [
          R`A **function** gives each input exactly one output. Its **domain** is the set of allowed inputs, its **range** the set of outputs.`,
          R`**Composition:** $(f\circ g)(x)=f(g(x))$. The inner function $g$ acts first.`,
          R`$f^{-1}$ undoes $f$: $f(a)=b$ means $f^{-1}(b)=a$. Its graph is the graph of $f$ reflected in $y=x$.`,
          R`$f$ has an inverse function only if it is **one-to-one**: no horizontal line meets its graph twice.`,
        ],
        approach: [
          R`Domain: start with all reals, then remove inputs that make a denominator $0$ or put a negative under an even root.`,
          R`Compose by replacing **every** $x$ in the outer function with the whole inner expression, in brackets.`,
          R`Find an inverse by writing $y=f(x)$, swapping $x$ and $y$, and solving for $y$.`,
          R`From a graph, find $f(a)$ by going up from $a$ on the $x$-axis. Find $f^{-1}(b)$ by going across from $b$ on the $y$-axis.`,
        ],
        ex: [
          {
            q: R`$f(x)=x^2+1$ and $g(x)=2x-3$. Find $(f\circ g)(x)$ and $(g\circ f)(x)$.`,
            s: [R`$f(g(x))=(2x-3)^2+1=4x^2-12x+10$.`, R`$g(f(x))=2(x^2+1)-3=2x^2-1$.`],
            a: R`$4x^2-12x+10$ and $2x^2-1$. Order matters.`,
          },
          {
            q: R`Find the inverse of $f(x)=\frac{x+1}{x-2}$.`,
            s: [R`Swap: $x=\frac{y+1}{y-2}$, so $xy-2x=y+1$.`, R`Collect $y$: $y(x-1)=2x+1$.`],
            a: R`$f^{-1}(x)=\frac{2x+1}{x-1}$`,
          },
        ],
        traps: [
          R`$f^{-1}(x)$ is not $\frac1{f(x)}$.`,
          R`$f(x+h)$ is not $f(x)+h$. Put $x+h$ in place of each $x$.`,
          R`An even root of zero is fine, but zero in a denominator is not. So $\sqrt{x-3}$ allows $3$ and $\frac1{\sqrt{x-3}}$ doesn't.`,
        ],
        fig: fig.plot({ x: [-3, 6], y: [-3, 6], equal: true, w: 250, fns: [{ f: (x) => x * x, from: 0, label: "f", at: 1.5 }, { f: (x) => Math.sqrt(x), from: 0, label: "f^{-1}", at: 5 }, { f: (x) => x, c: 0, dash: true }] }),
        figcap: R`A function and its inverse are mirror images in the line $y=x$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-6, 6), c = r.nz(-5, 5), k = r.nz(-3, 3), p = r.nz(-3, 3), q = r.int(1, 5), G = p * k + q, A = a * G * G + b * G + c;
          return {
            q: R`$f(x)=${f.poly([a, b, c])}$ and $g(x)=${f.poly([p, q])}$. Find $f(g(${k}))$.`, a: A, v: ((F) => F(F.g(k)))(Object.assign((x) => f.polyV([a, b, c], x), { g: (x) => p * x + q })), hint: R`Work from the inside: find $g(${k})$ first.`,
            why: [R`Inner function first: $g(${k})=${f.co(p)}(${k})${f.sg(q)}=${G}$.`, R`Then $f(${G})=${a === 1 ? "" : a === -1 ? "-" : a}(${G})^2${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}(${G})${f.sg(c)}=${A}$.`],
          };
        },
        (r) => {
          const p = r.pick([-3, -2, 2, 3, 4]), q = r.nz(-5, 5), b = r.nz(-5, 5), c = r.nz(-7, 7), sw = r.bool(), P = sw ? [p, p * b, p * c + q] : [p * p, 2 * p * q + b * p, q * q + b * q + c];
          return {
            q: R`$f(x)=${f.poly([1, b, c])}$ and $g(x)=${f.poly([p, q])}$. Find $(${sw ? R`g\circ f` : R`f\circ g`})(x)$ in expanded form.`, a: f.polyA(P), form: "expanded", v: (x) => (sw ? p * (x * x + b * x + c) + q : (p * x + q) ** 2 + b * (p * x + q) + c), hint: sw ? R`$g(f(x))$: put all of $f(x)$ into $g$.` : R`$f(g(x))$: put all of $g(x)$ into $f$.`,
            why: sw ? [R`$g(f(x))=${f.co(p)}(${f.poly([1, b, c])})${f.sg(q)}$.`, R`Distribute: $${f.poly([p, p * b, p * c])}${f.sg(q)}=${f.poly(P)}$.`] : [R`$f(g(x))=(${f.poly([p, q])})^2${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}(${f.poly([p, q])})${f.sg(c)}$.`, R`The square is $${f.poly([p * p, 2 * p * q, q * q])}$, and the middle part is $${f.poly([b * p, b * q])}$.`, R`Add everything: $${f.poly(P)}$.`],
          };
        },
        (r) => {
          const Y = r.shuffle([-3, -2, -1, 0, 1, 2, 3]), X = [-3, -2, -1, 0, 1, 2, 3], at = (x) => { if (x < -3 || x > 3) return NaN; const i = Math.min(5, Math.floor(x + 3)), t = x + 3 - i; return Y[i] * (1 - t) + Y[i + 1] * t; };
          const k = r.int(0, 2), a = r.pick(X);
          if (k === 2) {
            const st = r.int(0, 3), Z = [-3, r.pick([-2, -1]), 0, 1, 2 + (st > 1 ? 1 : 0)], U = [-3, -1, 0, 2, 3], i = r.int(0, 4), g = (x) => { for (let j = 0; j < 4; j++) if (x >= U[j] && x <= U[j + 1]) return Z[j] + ((Z[j + 1] - Z[j]) * (x - U[j])) / (U[j + 1] - U[j]); return NaN; };
            return {
              q: R`The graph of $f$ is shown. Find $f^{-1}(${Z[i]})$.`, a: U[i], v: (() => { let lo = -3, hi = 3; for (let n = 0; n < 60; n++) { const m = (lo + hi) / 2; if (g(m) < Z[i]) lo = m; else hi = m; } return Math.round(lo * 1e6) / 1e6; })(), fig: fig.plot({ x: [-4, 4], y: [-4, 4], equal: true, w: 260, step: [1, 1], fns: [{ f: g, from: -3, to: 3 }], pts: U.map((u, j) => [u, Z[j], "", { c: 1 }]) }),
              hint: R`$f^{-1}(${Z[i]})$ asks: which input gives the output $${Z[i]}$?`, why: [R`Look for the point on the graph with height $y=${Z[i]}$.`, R`It is $(${U[i]},${Z[i]})$, so $f(${U[i]})=${Z[i]}$ and $f^{-1}(${Z[i]})=${U[i]}$.`],
            };
          }
          const b = Y[a + 3], c = Y[b + 3];
          return {
            q: R`The graph of $f$ is shown. Find $f(f(${a}))$.`, a: c, v: Math.round(at(at(a)) * 1e6) / 1e6, fig: fig.plot({ x: [-4, 4], y: [-4, 4], equal: true, w: 260, step: [1, 1], fns: [{ f: at, from: -3, to: 3 }], pts: X.map((x, j) => [x, Y[j], "", { c: 1 }]) }),
            hint: R`Read $f(${a})$ from the graph first.`, why: [R`At $x=${a}$ the graph has height $${b}$, so $f(${a})=${b}$.`, R`Now use that as the input: at $x=${b}$ the height is $${c}$, so $f(f(${a}))=${c}$.`],
          };
        },
        (r) => {
          const a = r.pick([-4, -3, -2, 2, 3, 4, 5]), b = r.nz(-9, 9), t = r.int(0, 2), n = r.nz(-5, 5), sq = r.int(2, 6);
          if (t === 0) {
            const B = -a * n, pos = a > 0;
            return { q: R`What is the domain of $f(x)=\sqrt{${f.poly([a, B])}}$?`, iv: pos ? `[${n},inf)` : `(-inf,${n}]`, hint: R`What is under the root must be at least $0$.`, why: [R`Require $${f.poly([a, B])}\ge0$.`, R`$${f.co(a)}x\ge${-B}$. Dividing by $${a}$${pos ? "" : ", which is negative, flips the sign, and"} gives $x${pos ? R`\ge` : R`\le`}${n}$.`], whyfig: fig.numline(n - 5, n + 5, [pos ? [n, inf, true, false] : [-inf, n, false, true]]) };
          }
          if (t === 1) return { q: R`What is the domain of $f(x)=\dfrac{x${f.sg(b)}}{x^2-${sq * sq}}$?`, iv: `(-inf,${-sq})U(${-sq},${sq})U(${sq},inf)`, hint: R`Only the denominator can cause trouble.`, why: [R`The denominator is zero when $x^2=${sq * sq}$, so $x=\pm${sq}$.`, R`Remove just those two inputs. Zero in the numerator is allowed.`], whyfig: fig.numline(-sq - 3, sq + 3, [[-inf, -sq, false, false], [-sq, sq, false, false], [sq, inf, false, false]]) };
          const c = n + r.int(1, 6);
          return { lv: 2, q: R`What is the domain of $f(x)=\dfrac{\sqrt{x${f.sg(-n)}}}{${f.poly([1, -c])}}$?`, iv: `[${n},${c})U(${c},inf)`, hint: R`There are two conditions: one from the root, one from the denominator.`, why: [R`The root needs $x\ge${n}$.`, R`The denominator needs $x\ne${c}$, and $${c}$ is in the range $x\ge${n}$, so it must be removed.`], whyfig: fig.numline(n - 3, c + 4, [[n, c, true, false], [c, inf, false, false]]) };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(1, 5); b = r.nz(-6, 6); c = r.int(1, 3); d = r.nz(-6, 6); } while (a * d - b * c === 0 || f.gcd(f.gcd(a, b), f.gcd(c, d)) > 1);
          const F = (x) => (a * x + b) / (c * x + d);
          return {
            lv: 2, q: R`Find $f^{-1}(x)$ for $f(x)=\dfrac{${f.poly([a, b])}}{${f.poly([c, d])}}$.`, a: `(${f.polyA([-d, b])})/(${f.polyA([c, -a])})`, v: (x) => { let y = (b - d * x) / (c * x - a); return Math.abs(F(y) - x) < 1e-9 ? y : NaN; }, at: [0.61, 1.13, 1.77].map((x) => x + 5), hint: R`Swap $x$ and $y$, clear the fraction, and get every $y$ term on one side.`,
            why: [R`Swap: $x=\frac{${f.poly([a, b], "y")}}{${f.poly([c, d], "y")}}$, so $${c === 1 ? "" : c}xy${f.sg(d)}x=${f.poly([a, b], "y")}$.`.replace(/([+-] )1x/, "$1x"), R`Put the $y$ terms together: $y(${f.poly([c, -a])})=${f.poly([-d, b])}$.`, R`Divide: $f^{-1}(x)=\frac{${f.poly([-d, b])}}{${f.poly([c, -a])}}$.`],
          };
        },
        (r) => {
          const a = r.pick([1, 2, 3, -1, -2]), b = r.nz(-6, 6), c = r.nz(-9, 9);
          return {
            lv: 2, q: R`For $f(x)=${f.poly([a, b, c])}$, simplify $\dfrac{f(x+h)-f(x)}{h}$, with $h\ne0$.`, a: `${2 * a}*x+${a}*h+${b}`.replace(/\+-/g, "-"), form: "simple", v: (() => { const x = 1.3, h = 0.7, F = (t) => f.polyV([a, b, c], t); return Math.abs((F(x + h) - F(x)) / h - MQ.evalAst(MQ.parse(`${2 * a}*x+(${a})*h+(${b})`), { x: [x, 0], h: [h, 0] })[0]) < 1e-9; })(), hint: R`Expand $f(x+h)$ with brackets around every $x+h$.`,
            why: [R`$f(x+h)=${f.co(a)}(x+h)^2${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}(x+h)${f.sg(c)}$.`, R`Subtracting $f(x)$ leaves only terms with $h$: $${f.lc([2 * a, a, b], ["xh", "h^2", "h"])}$.`, R`Divide by $h$: $${f.lc([2 * a, a, b], ["x", "h", ""])}$.`],
          };
        },
        (r) => {
          const h = r.nz(-6, 6), k = r.nz(-8, 8), left = r.bool();
          return {
            lv: 3, q: R`$f(x)=(x${f.sg(-h)})^2${f.sg(k)}$ with domain $x${left ? R`\le` : R`\ge`}${h}$. Find $f^{-1}(x)$.`, a: `${h}${left ? "-" : "+"}sqrt(x${k > 0 ? "-" + k : "+" + -k})`, v: (x) => { const y = h + (left ? -1 : 1) * Math.sqrt(x - k); return Math.abs((y - h) ** 2 + k - x) < 1e-9 && (left ? y <= h : y >= h) ? y : NaN; }, at: [k + 1, k + 2.5, k + 7],
            fig: fig.plot({ x: [h - 6, h + 6], y: [k - 3, k + 9], fns: [{ f: (x) => (x - h) ** 2 + k, ...(left ? { to: h } : { from: h }) }], pts: [[h, k, "", { c: 1 }]] }), hint: R`Solving $x=(y${f.sg(-h)})^2${f.sg(k)}$ gives $\pm$. The domain of $f$ decides which sign.`,
            why: [R`Swap and isolate the square: $(y${f.sg(-h)})^2=x${f.sg(-k)}$.`, R`So $y${f.sg(-h)}=\pm\sqrt{x${f.sg(-k)}}$.`, R`Outputs of $f^{-1}$ are inputs of $f$, so $y${left ? R`\le` : R`\ge`}${h}$. Take the $${left ? "-" : "+"}$ sign: $y=${h}${left ? "-" : "+"}\sqrt{x${f.sg(-k)}}$.`],
          };
        },
        {
          lv: 2, q: R`Which of these functions, with domain all real numbers, have an inverse function?`, multi: [[R`$f(x)=x^3+2$`, true], [R`$f(x)=5-4x$`, true], [R`$f(x)=2^x$`, true], [R`$f(x)=|x|-1$`, false], [R`$f(x)=x^3-x$`, false]],
          hint: R`Use the horizontal line test: can two inputs share an output?`, why: [R`$x^3+2$ and $2^x$ always increase and $5-4x$ always decreases, so no output repeats.`, R`$|x|-1$ takes the same value at $1$ and $-1$.`, R`$x^3-x$ is $0$ at $x=-1,0,1$, so it is not one-to-one.`],
        },
      ],
    },

    quadform: {
      guide: {
        ideas: [
          R`**Vertex form** $y=a(x-h)^2+k$ has vertex $(h,k)$. In $y=ax^2+bx+c$ the vertex is at $x=-\frac b{2a}$.`,
          R`**Quadratic formula:** $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.`,
          R`**Discriminant** $D=b^2-4ac$: two real roots if $D>0$, one repeated root if $D=0$, no real roots if $D<0$.`,
          R`If the roots are $r$ and $s$, then $y=a(x-r)(x-s)$, $r+s=-\frac ba$ and $rs=\frac ca$.`,
          R`An upward parabola is negative strictly between its roots and positive outside them.`,
        ],
        approach: [
          R`Move everything to one side. Try factoring, and use the formula if it doesn't factor quickly.`,
          R`For a maximum or minimum, find the vertex. The input is $-\frac b{2a}$ and the best value is the output there.`,
          R`For an inequality, find the roots, sketch the parabola, and read off where it is above or below the axis.`,
          R`If only even powers appear ($x^4$, $x^2$), let $u=x^2$, solve for $u$, then go back to $x$.`,
        ],
        ex: [
          {
            q: R`Solve $2x^2-4x-1=0$.`,
            s: [R`$D=(-4)^2-4(2)(-1)=24$.`, R`$x=\frac{4\pm\sqrt{24}}4=\frac{4\pm2\sqrt6}4=\frac{2\pm\sqrt6}2$.`],
            a: R`$\frac{2\pm\sqrt6}{2}$`,
          },
          {
            q: R`Solve $x^2-2x-8\ge0$.`,
            s: [R`$(x-4)(x+2)=0$ at $x=4$ and $x=-2$.`, R`The parabola opens up, so it is at or above the axis outside the roots.`],
            a: R`$(-\infty,-2]\cup[4,\infty)$`,
          },
        ],
        traps: [
          R`In $y=(x+3)^2$ the vertex is at $x=-3$.`,
          R`In the formula, the whole numerator is divided by $2a$, not just the root.`,
          R`Don't solve $x^2>9$ as $x>3$ only. $x<-3$ works too.`,
        ],
        fig: fig.plot({ x: [-4, 6], y: [-10, 8], fns: [{ f: (x) => x * x - 2 * x - 8 }], pts: [[-2, 0, "−2", { dx: -12 }], [4, 0, "4", { dx: 8, dy: 12 }], [1, -9, "vertex (1, −9)", { dx: 62, dy: 4 }]] }),
        figcap: R`$y=x^2-2x-8=(x-4)(x+2)=(x-1)^2-9$. Three forms, three different things you can read off.`,
      },
      qs: [
        (r) => {
          const a = r.pick([1, 2, 3, -1, -2]), h = r.nz(-5, 5), k = r.nz(-9, 9), b = -2 * a * h, c = a * h * h + k, F = (x) => a * x * x + b * x + c;
          return {
            q: R`Find the vertex $(h,k)$ of $y=${f.poly([a, b, c])}$.`, a: [h, k], labels: ["h", "k"], v: [(h - 3 + h + 3) / 2 + (F(h - 3) === F(h + 3) ? 0 : 99), F(h)], hint: R`The vertex is at $x=-\frac{b}{2a}$.`,
            why: [R`$h=-\frac{b}{2a}=-\frac{${b}}{${2 * a}}=${h}$.`, R`Substitute: $k=${a === 1 ? "" : a === -1 ? "-" : a}(${h})^2${b < 0 ? "-" : "+"}${Math.abs(b)}(${h})${c ? f.sg(c) : ""}=${k}$.`, R`So $y=${f.co(a)}(x${f.sg(-h)})^2${f.sg(k)}$.`], whyfig: fig.plot({ x: [h - 5, h + 5], y: a > 0 ? [k - 4, k + 14] : [k - 14, k + 4], fns: [{ f: F }], pts: [[h, k, `(${h}, ${k})`, { dx: 0, dy: a > 0 ? 13 : -13 }]] }),
          };
        },
        (r) => {
          let a, b, c, q; do { a = r.int(1, 3); b = r.nz(-8, 8); c = r.nz(-6, 6); q = b * b - 4 * a * c > 0 ? qf(a, b, c) : { n: 1 }; } while (q.n === 1);
          const s2 = q.o === 1 ? "" : R`=\frac{${-b}\pm${q.o}\sqrt{${q.n}}}{${2 * a}}`;
          return {
            q: R`Solve $${f.poly([a, b, c])}=0$ exactly.`, set: q.A, exact: true, v: [1, -1].map((s) => { let x = (-b / (2 * a)) + s * 20; for (let i = 0; i < 60; i++) x -= f.polyV([a, b, c], x) / (2 * a * x + b); return x; }), hint: R`It doesn't factor over the integers. Use the quadratic formula.`,
            why: [R`$D=b^2-4ac=${f.par(b)}^2-4(${a})(${c})=${q.D}$.`, R`$x=\frac{${-b}\pm\sqrt{${q.D}}}{${2 * a}}${s2}$.`, R`${q.T === R`\frac{${-b}\pm\sqrt{${q.D}}}{${2 * a}}` ? "This is already in simplest form" : "Simplified"}: $x=${q.T}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 1), a = r.pick([1, 4, 9]), m = r.int(1, 7), c = m * m, t = 2 * Math.sqrt(a) * m;
          if (k) return {
            lv: 2, q: R`For which values of $k$ does $${f.lc([a], ["x^2"])}+kx+${c}=0$ have exactly one real solution?`, set: [t, -t], v: (() => { const S = []; for (let z = -100; z <= 100; z++) if (z * z - 4 * a * c === 0) S.push(z); return S; })(), hint: R`A repeated root means the discriminant is $0$.`,
            why: [R`Set $D=k^2-4(${a})(${c})=0$.`, R`$k^2=${4 * a * c}$, so $k=\pm${t}$.`],
          };
          const A = r.pick([1, 2, 3, -1, -2]), B = r.nz(-7, 7), C = r.nz(-5, 5), D = B * B - 4 * A * C, lo = -B / (2 * A);
          const o = ["Two", "Exactly one", "None"], an = D > 0 ? 0 : D === 0 ? 1 : 2;
          return {
            lv: 1, q: R`How many real solutions does $${f.poly([A, B, C])}=0$ have?`, mc: o, keep: true, ans: an, hint: R`Find $b^2-4ac$.`, why: [R`$D=${f.par(B)}^2-4(${A})(${C})=${D}$.`, D > 0 ? R`$${D}>0$, so there are two real solutions.` : D === 0 ? R`$D=0$, so there is exactly one real solution.` : R`$${D}<0$, so the roots are not real.`, ],
            whyfig: fig.plot({ x: [lo - 5, lo + 5], y: [-12, 12], fns: [{ f: (x) => f.polyV([A, B, C], x) }] }),
          };
        },
        (r) => {
          const t = r.int(1, 4), h0 = r.int(1, 12) * 5, v0 = 32 * t, H = h0 + 16 * t * t, fen = r.bool(), P = 4 * r.int(5, 20);
          return fen ? {
            lv: 2, q: R`A farmer has $${P}$ m of fence for three sides of a rectangular pen. A river forms the fourth side. What is the largest possible area, in square meters?`, a: (P * P) / 8, v: (() => { let b = 0; for (let x = 0; x <= P / 2; x += 0.5) b = Math.max(b, x * (P - 2 * x)); return b; })(), hint: R`Let $x$ be each of the two equal sides. Then the side along the river is $${P}-2x$.`,
            fig: fig.draw(280, 150, [fig.P.path("M20 24Q60 14 100 24T180 24T260 24", { c: 1, w: 3 }), fig.P.poly([[50, 36], [50, 120], [230, 120], [230, 36]], { open: true, c: 2 }), fig.P.text(36, 78, "x"), fig.P.text(244, 78, "x"), fig.P.text(140, 133, `${P} − 2x`), fig.P.text(140, 10, "river", { c: 1, size: 12 })], "Pen with a river on one side"),
            why: [R`Area $A=x(${P}-2x)=-2x^2+${P}x$, a downward parabola.`, R`The vertex is at $x=-\frac{${P}}{2(-2)}=${P / 4}$.`, R`$A=${P / 4}(${P}-${P / 2})=${(P * P) / 8}$ square meters.`],
          } : {
            lv: 2, q: R`A ball is thrown up from a height of $${h0}$ ft. Its height after $t$ seconds is $h=-16t^2+${v0}t+${h0}$ ft. Find its maximum height, in feet.`, a: H, v: (() => { let b = 0; for (let s = 0; s <= 12; s += 0.0625) b = Math.max(b, -16 * s * s + v0 * s + h0); return b; })(), fig: fig.plot({ x: [0, 2 * t + 2], y: [0, H * 1.15], fns: [{ f: (s) => -16 * s * s + v0 * s + h0 }] }), hint: R`The highest point is the vertex.`,
            why: [R`The vertex is at $t=-\frac{${v0}}{2(-16)}=${t}$ seconds.`, R`$h=-16(${t})^2+${v0}(${t})+${h0}=${H}$ ft.`],
          };
        },
        (r) => {
          const p = r.int(-6, 3), q = p + r.int(1, 7), a = r.pick([1, 1, -1, 2]), gt = r.bool(), eq = r.bool(), F = [a, -a * (p + q), a * p * q], outside = a > 0 === gt, s = (gt ? ">" : "<") + (eq ? "=" : ""), S = { ">": ">", "<": "<", ">=": R`\ge`, "<=": R`\le` }[s], [l, rr] = eq ? ["[", "]"] : ["(", ")"];
          const ok = (x) => (gt ? f.polyV(F, x) > 0 : f.polyV(F, x) < 0);
          return {
            lv: 2, q: R`Solve $${f.poly(F)}${S}0$.`, iv: outside ? `(-inf,${p}${rr}U${l}${q},inf)` : `${l}${p},${q}${rr}`, v: ok(p - 1) === outside && ok(q + 1) === outside && ok((p + q) / 2) === !outside, hint: R`Find the roots, then picture the parabola.`,
            why: [R`Factor: $${f.co(a)}${L0(p)}${L0(q)}=0$ at $x=${p}$ and $x=${q}$.`, R`The parabola opens ${a > 0 ? "up" : "down"}, so it is ${a > 0 ? "negative" : "positive"} between the roots and ${a > 0 ? "positive" : "negative"} outside them.`, R`We want ${gt ? "positive" : "negative"} values: ${outside ? "outside" : "between"} the roots, with the endpoints ${eq ? "included" : "excluded"}.`],
            whyfig: fig.plot({ x: [p - 3, q + 3], y: [-12, 12], fns: [{ f: (x) => f.polyV(F, x) }], pts: [[p, 0, "", { open: !eq }], [q, 0, "", { open: !eq }]] }),
          };
        },
        (r) => {
          const p = r.int(-5, 1), q = p + r.int(2, 6), a = r.pick([-3, -2, -1, 1, 2, 3]); let x0; do { x0 = r.int(p - 2, q + 2); } while (x0 === p || x0 === q || x0 === 0 && p * q === 0);
          const y0 = a * (x0 - p) * (x0 - q), m = (p + q) / 2, e = a * (m - p) * (m - q);
          return {
            lv: 2, q: R`The parabola $y=ax^2+bx+c$ crosses the $x$-axis at $${p}$ and $${q}$ and passes through $(${x0},${y0})$. Find $a$.`, a, v: ((y) => y / ((x0 - p) * (x0 - q)))(y0), fig: fig.plot({ x: [p - 3, q + 3], y: [Math.min(e, y0, 0) - 4, Math.max(e, y0, 0) + 4], fns: [{ f: (x) => a * (x - p) * (x - q) }], pts: [[p, 0], [q, 0], [x0, y0, `(${x0}, ${y0})`, { c: 3 }]] }),
            hint: R`Start from $y=a${L0(p)}${L0(q)}$.`, why: [R`Factored form: $y=a${L0(p)}${L0(q)}$.`, R`At $(${x0},${y0})$: $${y0}=a(${x0 - p})(${x0 - q})=${(x0 - p) * (x0 - q)}a$.`, R`$a=\frac{${y0}}{${(x0 - p) * (x0 - q)}}=${a}$.`],
          };
        },
        (r) => {
          const [m, n] = r.sample([1, 2, 3, 4, 5], 2).sort((a, b) => a - b), neg = r.bool(0.35), M = neg ? -m : m * m, S = n * n + M, Pn = n * n * M, set = neg ? [n, -n] : [m, -m, n, -n];
          return {
            lv: 2, q: R`Find all real solutions of $${f.poly([1, 0, -S, 0, Pn])}=0$.`, set, v: Array.from({ length: 21 }, (_, i) => i - 10).filter((x) => x ** 4 - S * x * x + Pn === 0), hint: R`Let $u=x^2$. The equation becomes a quadratic in $u$.`,
            why: [R`With $u=x^2$: $${f.poly([1, -S, Pn], "u")}=0$, which factors as $(u-${n * n})(u${f.sg(-M)})=0$.`, R`$u=${n * n}$ gives $x=\pm${n}$.`, neg ? R`$u=${M}$ would need $x^2=${M}$, which has no real solution.` : R`$u=${M}$ gives $x=\pm${m}$.`],
          };
        },
        (r) => {
          const b = r.nz(-8, 8), c = r.nz(-7, 7), k = r.int(0, 2), e = [[R`r^2+s^2`, b * b - 2 * c, 1], [R`\frac1r+\frac1s`, -b, c], [R`(r+1)(s+1)`, c - b + 1, 1]][k], D = b * b - 4 * c, rt = [0.5, -0.5].map((s) => (D >= 0 ? [-b / 2 + s * Math.sqrt(D), 0] : [-b / 2, s * Math.sqrt(-D)])), [p, q] = rt, mul = (u, w) => u[0] * w[0] - u[1] * w[1];
          const v = k === 0 ? mul(p, p) + mul(q, q) : k === 1 ? p[0] / (p[0] ** 2 + p[1] ** 2) + q[0] / (q[0] ** 2 + q[1] ** 2) : mul([p[0] + 1, p[1]], [q[0] + 1, q[1]]);
          return {
            lv: 3, q: R`The equation $${f.poly([1, b, c])}=0$ has roots $r$ and $s$. Without solving, find $${e[0]}$.`, a: f.fr(e[1], e[2]), v, hint: R`Use $r+s=-b$ and $rs=c$.`,
            why: [R`$r+s=${-b}$ and $rs=${c}$.`, [R`$r^2+s^2=(r+s)^2-2rs$.`, R`$\frac1r+\frac1s=\frac{r+s}{rs}$.`, R`$(r+1)(s+1)=rs+(r+s)+1$.`][k], [R`$${f.par(-b)}^2-2(${c})=${b * b - 2 * c}$.`, R`$\frac{${-b}}{${c}}=${f.frac(-b, c)}$.`, R`$${c}${f.sg(-b)}+1=${c - b + 1}$.`][k]],
          };
        },
        (r) => {
          const p = r.int(-4, 1), q = p + r.int(2, 5), m = r.nz(-3, 3), k = r.int(-5, 5), b = m - (p + q), c = k + p * q;
          return {
            lv: 3, q: R`Find the $x$-coordinates of the points where $y=${f.poly([1, b, c])}$ meets $y=${f.poly([m, k])}$.`, set: [p, q], v: Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => x * x + b * x + c === m * x + k), hint: R`At a meeting point both formulas give the same $y$.`,
            fig: fig.plot({ x: [p - 3, q + 3], y: [Math.min(m * p + k, m * q + k, c - (b * b) / 4) - 3, Math.max(m * p + k, m * q + k) + 8], fns: [{ f: (x) => x * x + b * x + c }, { f: (x) => m * x + k }] }),
            why: [R`Set them equal: $${f.poly([1, b, c])}=${f.poly([m, k])}$.`, R`Collect: $${f.poly([1, b - m, c - k])}=0$.`, R`Factor: $${L0(p)}${L0(q)}=0$, so $x=${p}$ or $x=${q}$.`],
          };
        },
      ],
    },

    polys: {
      guide: {
        ideas: [
          R`Dividing $P(x)$ by $x-a$ gives $P(x)=(x-a)Q(x)+r$. **Remainder theorem:** $r=P(a)$.`,
          R`**Factor theorem:** $x-a$ is a factor of $P$ exactly when $P(a)=0$.`,
          R`**Rational root theorem:** with integer coefficients, any rational root is $\pm\frac{\text{factor of constant term}}{\text{factor of leading coefficient}}$.`,
          R`A degree $n$ polynomial has $n$ complex zeros, counted with multiplicity. With real coefficients, non-real zeros come in conjugate pairs.`,
          R`At a zero of even multiplicity the graph touches the axis and turns back. At odd multiplicity it crosses.`,
        ],
        approach: [
          R`To find zeros, list the possible rational roots and test small ones ($\pm1,\pm2$) first.`,
          R`Each time you find a root $a$, divide by $x-a$. When a quadratic is left, factor it or use the formula.`,
          R`End behavior comes from the leading term alone: even or odd degree, positive or negative coefficient.`,
          R`To solve $P(x)>0$, mark the zeros on a number line and test one point in each interval.`,
        ],
        ex: {
          q: R`Find all zeros of $P(x)=x^3-4x^2+x+6$.`,
          s: [R`Candidates are $\pm1,\pm2,\pm3,\pm6$. $P(-1)=-1-4-1+6=0$, so $x+1$ is a factor.`, R`Synthetic division by $-1$ on $1,-4,1,6$ gives $1,-5,6$, remainder $0$.`, R`$x^2-5x+6=(x-2)(x-3)$.`],
          a: R`$-1,\ 2,\ 3$`,
        },
        traps: [
          R`Dividing by $x+2$ means using $a=-2$, not $2$.`,
          R`Write a $0$ for any missing power when you divide.`,
          R`If $2+3i$ is a zero of a real polynomial, so is $2-3i$. Don't forget it when counting the degree.`,
        ],
        fig: fig.plot({ x: [-3.2, 3.2], y: [-8, 8], fns: [{ f: (x) => (x + 2) * (x - 1) ** 2 }], pts: [[-2, 0, "crosses", { dx: -32, dy: -12 }], [1, 0, "touches", { dx: 18, dy: 14 }]] }),
        figcap: R`$y=(x+2)(x-1)^2$ crosses at the simple zero and touches at the double zero.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-3, 3), P = [r.pick([1, 2, 3, -1]), r.int(-5, 5), r.nz(-6, 6), r.nz(-9, 9)], b = [P[0]]; for (let i = 1; i < 4; i++) b.push(P[i] + a * b[i - 1]);
          return {
            q: R`Find the remainder when $${f.poly(P)}$ is divided by $${f.poly([1, -a])}$.`, a: b[3], v: f.polyV(P, a), hint: R`You don't need to divide. Use the remainder theorem.`,
            why: [R`The remainder on division by $x-a$ is $P(a)$. Here $a=${a}$.`, R`The terms of $P(${a})$ are $${P.map((c, i) => c * a ** (3 - i)).filter((c) => c).map((c, i) => (i ? f.sg(c) : c)).join("")}=${b[3]}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), Q = [r.int(1, 3), r.int(-5, 5), r.nz(-6, 6)], rem = r.nz(-9, 9), P = f.polyMul([1, -a], Q); P[3] += rem;
          return {
            q: R`Divide $${f.poly(P)}$ by $${f.poly([1, -a])}$. Give the quotient $Q(x)$ and the remainder $R$.`, a: [f.polyA(Q), rem], labels: ["Q(x)", "R"], hint: R`Use synthetic division with $${a}$, and write a $0$ for any missing power.`,
            why: [R`Synthetic division by $${a}$ uses the coefficients $${P.join(",\\ ")}$.`, R`Bring down, multiply by $${a}$, add: $${Q[0]}$; $${P[1]}${f.sg(a * Q[0])}=${Q[1]}$; $${P[2]}${f.sg(a * Q[1])}=${Q[2]}$; $${P[3]}${f.sg(a * Q[2])}=${rem}$.`, R`$Q(x)=${f.poly(Q)}$ and $R=${rem}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 6), a = r.pick([-4, -3, -2, 2, 3, 5]), c = r.nz(-7, 7), ev = n % 2 === 0, hi = a > 0 ? "up" : "down", lo = ev ? hi : a > 0 ? "down" : "up", T = { up: R`\infty`, down: R`-\infty` };
          const O = (l, h) => R`$y\to${T[l]}$ as $x\to-\infty$, and $y\to${T[h]}$ as $x\to\infty$`, mid = r.nz(-9, 9);
          return {
            q: R`Describe the end behavior of $y=${r.bool() ? `${f.lc([a], ["x^{" + n + "}"])}${f.sg(mid)}x^2${f.sg(c)}` : `${c}${f.sg(mid)}x^2${a < 0 ? "-" : "+"}${Math.abs(a)}x^{${n}}`}$.`.replace(/([+-]) 1x/, "$1 x"), mc: [O(lo, hi), ...[["up", "up"], ["down", "down"], ["up", "down"], ["down", "up"]].filter((p) => p[0] !== lo || p[1] !== hi).map((p) => O(...p))], hint: R`Only the term with the highest power matters.`,
            why: [R`The leading term is $${a}x^{${n}}$: ${ev ? "even" : "odd"} degree, ${a > 0 ? "positive" : "negative"} coefficient.`, R`${ev ? "Even degree sends both ends the same way" : "Odd degree sends the ends opposite ways"}, and the ${a > 0 ? "positive" : "negative"} coefficient makes the right end go ${hi}.`],
          };
        },
        (r) => {
          let a, b; do { [a, b] = r.sample([-3, -2, -1, 1, 2, 3], 2); } while (Math.abs(a - b) < 2);
          const s = r.pick([1, -1]), F = (x) => s * (x - a) * (x - b) ** 2, S = s < 0 ? "-" : "";
          const ex = Math.abs(F(a + ((b - a) / 3))), Y = Math.max(4, ex * 1.6), O = (t, u, w, g) => R`$y=${t < 0 ? "-" : ""}${L0(u)}${g ? "^2" : ""}${L0(w)}${g ? "" : "^2"}$`;
          return {
            lv: 2, q: R`Which equation matches the graph?`, fig: fig.plot({ x: [-5, 5], y: [-Y, Y], step: [1], fns: [{ f: F }], nonum: false }), mc: [O(s, a, b), O(s, b, a), O(-s, a, b), O(s, -a, -b)].filter((x, i, A) => A.indexOf(x) === i).concat(R`$y=${S}${L0(a)}${L0(b)}$`).slice(0, 4), hint: R`Where does the graph cross the axis, and where does it only touch?`,
            why: [R`It crosses at $x=${a}$ (odd multiplicity) and touches at $x=${b}$ (even multiplicity), so the factors are $${L0(a)}$ and $${L0(b)}^2$.`, R`The degree is $3$ and the right end goes ${s > 0 ? "up" : "down"}, so the leading coefficient is ${s > 0 ? "positive" : "negative"}.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), p = r.nz(-5, 5), m = r.int(1, 2), qq = a * r.nz(-4, 4), K = -(m * a ** 3 + p * a * a + qq) / a;
          return {
            lv: 2, q: R`For what $k$ is $${f.poly([1, -a])}$ a factor of $${f.lc([m, p], ["x^3", "x^2"])}+kx${f.sg(qq)}$?`, a: K, v: f.polyV([m, p, K, qq], a) === 0, hint: R`Factor theorem: the polynomial must be $0$ at $x=${a}$.`,
            why: [R`Substitute $x=${a}$ and set the result to $0$.`, R`$${m * a ** 3}${f.sg(p * a * a)}${f.sg(a).replace(/ 1$/, " ")}k${f.sg(qq)}=0$.`, a === 1 ? R`So $k=${K}$.` : R`$${f.co(a)}k=${-(m * a ** 3 + p * a * a + qq)}$, so $k=${K}$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.nz(-5, 5), c = r.int(-6, 6), l = r.pick([1, 1, 2]), P = f.polyMul(f.polyMul([1, -a], [1, -b]), [l, -c]), Q = f.polyMul([1, -b], [l, -c]), given = r.bool();
          return {
            lv: 2, q: given ? R`One zero of $P(x)=${f.poly(P)}$ is $${a}$. Find all its zeros, with repeats.` : R`Find all zeros of $P(x)=${f.poly(P)}$, with repeats.`, set: [a, b, f.fr(c, l)], v: [a, b, c / l].every((x) => Math.abs(f.polyV(P, x)) < 1e-9) && Math.abs(a + b + c / l + P[1] / P[0]) < 1e-9, hint: given ? R`Divide by $${f.poly([1, -a])}$ to get a quadratic.` : R`Test small factors of the constant term, such as $\pm1,\pm2,\pm3$.`,
            why: [given ? R`$${a}$ is a zero, so $${f.poly([1, -a])}$ divides $P$.` : R`Testing candidates, $P(${a})=0$, so $${f.poly([1, -a])}$ is a factor.`, R`Division gives $P(x)=(${f.poly([1, -a])})(${f.poly(Q)})$.`, R`The quadratic factors as $${b ? `(${f.poly([1, -b])})` : "x"}${c || l > 1 ? (c ? `(${f.poly([l, -c])})` : l + "x") : "x"}$, so the zeros are $${a},\ ${b},\ ${f.frac(c, l)}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 4), b = r.int(1, 4), c = r.nz(-4, 4), q = [1, -2 * a, a * a + b * b], P = f.polyMul([1, -c], q);
          return {
            lv: 3, q: R`Write, in expanded form, the polynomial of least degree with real coefficients, leading coefficient $1$, and zeros $${c}$ and $${cxT(a, b)}$.`, a: f.polyA(P), form: "expanded", v: (x) => (x - c) * ((x - a) ** 2 + b * b), hint: R`Real coefficients force a third zero.`,
            why: [R`The conjugate $${cxT(a, -b)}$ must also be a zero.`, R`The conjugate pair multiplies to $${a ? `(x${f.sg(-a)})^2` : "x^2"}+${b * b}=${f.poly(q)}$.`, R`Multiply by $${f.poly([1, -c])}$: $${f.poly(P)}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.sample([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 3).sort((x, y) => x - y), gt = r.bool(), eq = r.bool(), P = f.polyMul(f.polyMul([1, -a], [1, -b]), [1, -c]), [l, R0] = eq ? ["[", "]"] : ["(", ")"], S = gt ? (eq ? R`\ge` : ">") : eq ? R`\le` : "<", g = (x) => (x - a) * (x - b) * (x - c), sg = [a - 1, (a + b) / 2, (b + c) / 2, c + 1].map((x) => (g(x) > 0 ? "+" : "-"));
          return {
            lv: 3, q: R`Solve $${L0(a)}${L0(b)}${L0(c)}${S}0$.`, iv: gt ? `${l}${a},${b}${R0}U${l}${c},inf)` : `(-inf,${a}${R0}U${l}${b},${c}${R0}`, v: sg.join("") === "-+-+", hint: R`Mark the three zeros on a number line and test each interval.`,
            why: [R`The zeros $${a},${b},${c}$ split the line into four intervals.`, R`At the far right all factors are positive. The sign flips at each simple zero, so from left to right the signs are $-,+,-,+$.`, R`Keep the ${gt ? "positive" : "negative"} intervals${eq ? " and include the zeros" : ""}.`], whyfig: fig.numline(a - 2, c + 2, gt ? [[a, b, eq, eq], [c, inf, eq, false]] : [[-inf, a, false, eq], [b, c, eq, eq]]),
          };
        },
      ],
    },

    rational: {
      guide: {
        ideas: [
          R`A rational expression is a quotient of polynomials. Values that make any denominator $0$ are **excluded** for good, even if the factor later cancels.`,
          R`Only **factors** cancel, never terms: $\frac{(x+2)(x-3)}{(x+2)(x+5)}=\frac{x-3}{x+5}$.`,
          R`To add or subtract, use the least common denominator (LCD). To divide, multiply by the reciprocal.`,
          R`Multiplying an equation by the LCD can create **extraneous** solutions. Check every answer against the excluded values.`,
        ],
        approach: [
          R`Factor every numerator and denominator first, and note the excluded values.`,
          R`Simplify, multiply or divide by cancelling common factors.`,
          R`For an equation, multiply every term by the LCD, solve the polynomial equation, then reject excluded values.`,
          R`For an inequality, get $0$ on one side and a single fraction on the other. Mark zeros of the top and bottom and test intervals. Don't multiply by a denominator of unknown sign.`,
        ],
        ex: [
          {
            q: R`Solve $\frac{x}{x-2}-\frac{2}{x}=\frac{4}{x(x-2)}$.`,
            s: [R`Excluded: $x=0$ and $x=2$. LCD: $x(x-2)$.`, R`$x^2-2(x-2)=4$, so $x^2-2x=0$ and $x=0$ or $x=2$.`, R`Both are excluded.`],
            a: R`No solution`,
          },
          {
            q: R`One pump fills a tank in $3$ h, another in $6$ h. How long together?`,
            s: [R`Rates add: $\frac13+\frac16=\frac12$ tank per hour.`, R`One tank takes $1\div\frac12=2$ hours.`],
            a: R`$2$ hours`,
          },
        ],
        traps: [
          R`$\frac{x+6}{6}$ is not $x$. The $6$ in the top is a term, not a factor.`,
          R`When subtracting, the minus sign applies to the whole second numerator. Use brackets.`,
          R`Times don't add in work problems. Rates do.`,
        ],
      },
      qs: [
        (r) => {
          const [a, b, c] = r.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 3), N = f.polyMul([1, -a], [1, -b]), D = f.polyMul([1, -a], [1, -c]);
          return {
            q: R`Simplify $\dfrac{${f.poly(N)}}{${f.poly(D)}}$.`, a: `(${f.polyA([1, -b])})/(${f.polyA([1, -c])})`, form: "simple", v: (x) => f.polyV(N, x) / f.polyV(D, x), at: [0.6, 1.1, 7.3], hint: R`Factor the top and the bottom.`,
            why: [R`Top: $(${f.poly([1, -a])})(${f.poly([1, -b])})$. Bottom: $(${f.poly([1, -a])})(${f.poly([1, -c])})$.`, R`Cancel the common factor $${f.poly([1, -a])}$ (so $x\ne${a}$): $\frac{${f.poly([1, -b])}}{${f.poly([1, -c])}}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 3), k = r.int(2, 5), dv = r.bool(), A = f.polyMul([1, -a], [1, -b]), B = [1, 0, -c * c], C = [k, -k * a], cc = Math.abs(c);
          /* A/(x-c) * (x^2-c^2)/(k(x-a)) = (x-b)(x+c)/k */
          const F1 = R`\frac{${f.poly(A)}}{${f.poly([1, -c])}}`, t = dv ? R`${F1}\div\frac{${f.poly(C)}}{${f.poly(B)}}` : R`${F1}\cdot\frac{${f.poly(B)}}{${f.poly(C)}}`;
          if (b === -c) return { q: R`Simplify $\displaystyle ${t}$.`, a: `(${f.polyA([1, -b])})^2/${k}`, form: "simple", v: (x) => (f.polyV(A, x) / (x - c)) * (f.polyV(B, x) / f.polyV(C, x)), at: [0.6, 1.1, 7.3], hint: R`Factor everything, then cancel.`, why: [dv ? R`Dividing by a fraction means multiplying by its reciprocal.` : R`Factor each part before multiplying.`, R`$\frac{(${f.poly([1, -a])})(${f.poly([1, -b])})}{${f.poly([1, -c])}}\cdot\frac{(${f.poly([1, -c])})(${f.poly([1, c])})}{${k}(${f.poly([1, -a])})}$.`, R`Cancel to get $\frac{(${f.poly([1, -b])})^2}{${k}}$.`] };
          return {
            q: R`Simplify $\displaystyle ${t}$.`, a: `(${f.polyA([1, -b])})(${f.polyA([1, c])})/${k}`, form: "simple", v: (x) => (f.polyV(A, x) / (x - c)) * (f.polyV(B, x) / f.polyV(C, x)), at: [0.6, 1.1, 7.3], hint: R`Factor everything, then cancel. $x^2-${cc * cc}$ is a difference of squares.`,
            why: [dv ? R`Dividing by a fraction means multiplying by its reciprocal.` : R`Factor each part before multiplying.`, R`$\frac{(${f.poly([1, -a])})(${f.poly([1, -b])})}{${f.poly([1, -c])}}\cdot\frac{(${f.poly([1, -c])})(${f.poly([1, c])})}{${k}(${f.poly([1, -a])})}$.`, R`Cancel $${f.poly([1, -a])}$ and $${f.poly([1, -c])}$: $\frac{(${f.poly([1, -b])})(${f.poly([1, c])})}{${k}}$.`],
          };
        },
        (r) => {
          const [p, q] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 2), a = r.int(2, 7), b = r.int(2, 7), s = r.pick([1, -1]), N = [a + s * b, a * q + s * b * p];
          return {
            lv: 2, q: R`Write $\dfrac{${a}}{${f.poly([1, p])}}${s > 0 ? "+" : "-"}\dfrac{${b}}{${f.poly([1, q])}}$ as one fraction over $(${f.poly([1, p])})(${f.poly([1, q])})$. What is the numerator?`, a: f.polyA(N), form: "expanded", v: (x) => (a / (x + p) + (s * b) / (x + q)) * (x + p) * (x + q), hint: R`Multiply the top and bottom of each fraction by the factor it is missing.`, at: [0.6, 1.1, 7.3],
            why: [R`Over the common denominator the numerators are $${a}(${f.poly([1, q])})$ and $${b}(${f.poly([1, p])})$.`, R`$${a}(${f.poly([1, q])})${s > 0 ? "+" : "-"}${b}(${f.poly([1, p])})=(${f.poly([a, a * q])})${s > 0 ? "+" : "-"}(${f.poly([b, b * p])})$.`, R`Combine: $${f.poly(N)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), k = r.int(0, 1), c = r.int(2, 6);
          if (k) return { lv: 2, q: R`Simplify $\displaystyle\frac{\frac{1}{x}-\frac{1}{${c}}}{x-${c}}$.`, a: `-1/(${c}x)`, form: "simple", v: (x) => (1 / x - 1 / c) / (x - c), hint: R`Multiply the top and bottom by $${c}x$.`, why: [R`Multiply the top and bottom by $${c}x$: $\frac{${c}-x}{${c}x(x-${c})}$.`, R`$${c}-x=-(x-${c})$, so the factor cancels and leaves $-1$.`, R`The result is $-\frac{1}{${c}x}$.`] };
          return { lv: 2, q: R`Simplify $\displaystyle\frac{1-\frac{${c}}{x}}{1-\frac{${c * c}}{x^2}}$.`, a: `x/(x+${c})`, form: "simple", v: (x) => (1 - c / x) / (1 - (c * c) / (x * x)), hint: R`Multiply the top and bottom by $x^2$.`, why: [R`Multiply the top and bottom by $x^2$: $\frac{x^2-${c}x}{x^2-${c * c}}$.`, R`Factor: $\frac{x(x-${c})}{(x-${c})(x+${c})}$.`, R`Cancel $x-${c}$: $\frac{x}{x+${c}}$.`] };
        },
        (r) => {
          const a = r.nz(-5, 5), k = r.int(0, 2);
          if (k === 0) {
            /* x/(x-a) + b/x ... built so one root is extraneous: x/(x-a) = a/(x-a) + c -> x = a only when... */
            const c = r.int(2, 6);
            return { lv: 2, q: R`Solve $\dfrac{x}{${f.poly([1, -a])}}=${c}+\dfrac{${a}}{${f.poly([1, -a])}}$.`, set: [], v: (c - 1) * a / (c - 1) === a, hint: R`Note the excluded value before you multiply through.`, why: [R`$x=${a}$ is excluded. Multiply by $${f.poly([1, -a])}$: $x=${c}(${f.poly([1, -a])})${f.sg(a)}$.`, R`$x=${f.poly([c, -c * a + a])}$, so $${f.co(1 - c)}x=${a - c * a}$ and $x=${a}$.`, R`That makes the denominators zero, so it is extraneous. There is no solution.`] };
          }
          let p, q; do { p = r.nz(-6, 6); q = k === 1 ? a : r.nz(-6, 6); } while (p === a || p === 0 || p === q || (k === 2 && q === a) || p + q === 0 || a * (p + q) === p * q);
          /* x^2 - (p+q)x + pq = 0 from  x/(x-a) = M/(x(x-a)) + N/x  ->  x^2 = M + N(x-a): N=p+q, M = N a - pq */
          const N = p + q, M = N * a - p * q;
          const fr = (n, d) => (n < 0 ? "-" : "") + R`\dfrac{${Math.abs(n)}}{${d}}`, good = [p, q].filter((x) => x !== a && x !== 0), ok = good.every((x) => Math.abs(x / (x - a) - M / (x * (x - a)) - N / x) < 1e-9);
          return {
            lv: 2, q: R`Solve $\dfrac{x}{${f.poly([1, -a])}}=${fr(M, `x(${f.poly([1, -a])})`)}${N < 0 ? "-" : "+"}\dfrac{${Math.abs(N)}}{x}$.`, set: good, v: ok, hint: R`Multiply every term by $x(${f.poly([1, -a])})$. Which values of $x$ are not allowed?`,
            why: [R`$x=0$ and $x=${a}$ are excluded. Multiply by the LCD: $x^2=${M}${N < 0 ? "-" : "+"}${Math.abs(N) === 1 ? "" : Math.abs(N)}(${f.poly([1, -a])})$.`, R`Collect: $${f.poly([1, -N, N * a - M])}=0$, so $x=${p}$ or $x=${q}$.`, k === 1 ? R`$x=${a}$ is excluded, so the only solution is $x=${p}$.` : R`Neither value is excluded, so both are solutions.`],
          };
        },
        (r) => {
          const [a, b, t] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [20, 30, 12], [5, 20, 4], [8, 24, 6], [12, 24, 8], [15, 30, 10], [9, 18, 6], [6, 30, 5], [10, 40, 8]]), back = r.bool(), [n, m] = r.pick([["Ana", "Ben"], ["Kim", "Lee"], ["Sara", "Tom"]]), j = r.pick(["paint a room", "mow a park", "set up a hall"]);
          return {
            lv: 2, q: back ? R`Together ${n} and ${m} can ${j} in $${t}$ hours. ${n} alone takes $${a}$ hours. How many hours would ${m} take alone?` : R`${n} can ${j} in $${a}$ hours and ${m} can do it in $${b}$ hours. How many hours does it take them working together?`, a: back ? b : t, v: back ? (a * t) / (a - t) : (a * b) / (a + b), hint: R`Add rates, in jobs per hour, not times.`,
            why: back ? [R`In one hour the pair do $\frac1{${t}}$ of the job and ${n} does $\frac1{${a}}$.`, R`${m} does $\frac1{${t}}-\frac1{${a}}=${f.frac(a - t, a * t)}$ per hour, so alone takes $${b}$ hours.`] : [R`In one hour they do $\frac1{${a}}+\frac1{${b}}=${f.frac(a + b, a * b)}$ of the job.`, R`The whole job takes $1\div${f.frac(a + b, a * b)}=${t}$ hours.`],
          };
        },
        (r) => {
          const [a, b] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 2), gt = r.bool(), eq = r.bool(), lo = Math.min(a, b), hi = Math.max(a, b), S = gt ? (eq ? R`\ge` : ">") : eq ? R`\le` : "<", la = eq && lo === a ? 1 : 0, ha = eq && hi === a ? 1 : 0, g = (x) => (x - a) / (x - b) > 0;
          return {
            lv: 3, q: R`Solve $\dfrac{${f.poly([1, -a])}}{${f.poly([1, -b])}}${S}0$.`, iv: gt ? `(-inf,${lo}${la ? "]" : ")"}U${ha ? "[" : "("}${hi},inf)` : `${la ? "[" : "("}${lo},${hi}${ha ? "]" : ")"}`, v: g(lo - 1) && g(hi + 1) && !g((lo + hi) / 2), hint: R`Mark where the top is zero and where the bottom is zero. Then test each interval.`,
            why: [R`The top is $0$ at $x=${a}$ and the bottom is $0$ at $x=${b}$.`, R`Outside these two values the factors have the same sign, so the quotient is positive. Between them it is negative.`, R`$x=${b}$ is never allowed. $x=${a}$ is ${eq ? "included, since the quotient is $0$ there" : "not included, since the inequality is strict"}.`],
            whyfig: fig.numline(lo - 3, hi + 3, gt ? [[-inf, lo, false, !!la], [hi, inf, !!ha, false]] : [[lo, hi, !!la, !!ha]]),
          };
        },
        (r) => {
          const [b, c, D] = r.pick([[5, 1, 12], [6, 2, 8], [8, 2, 30], [9, 3, 12], [10, 2, 24], [12, 4, 16], [15, 3, 36], [12, 3, 45], [15, 5, 20], [10, 5, 15], [16, 4, 60], [8, 4, 12], [12, 6, 18], [14, 2, 48], [9, 1, 40]]), up = D / (b - c), dn = D / (b + c);
          return {
            lv: 3, q: R`A boat travels $${D}$ km upstream and $${D}$ km back downstream. Its speed in still water is $${b}$ km/h and the whole trip takes $${up + dn}$ hours. Find the speed of the current, in km/h.`, a: c, v: (() => { for (let x = 0.5; x < b; x += 0.5) if (Math.abs(D / (b - x) + D / (b + x) - up - dn) < 1e-9) return x; return false; })(), hint: R`With current $c$, the speeds are $${b}-c$ and $${b}+c$. Add the two times.`,
            why: [R`Time is distance over speed: $\frac{${D}}{${b}-c}+\frac{${D}}{${b}+c}=${up + dn}$.`, R`Multiply by $(${b}-c)(${b}+c)$: $${D}(${2 * b})=${up + dn}(${b * b}-c^2)$.`, R`$${b * b}-c^2=${b * b - c * c}$, so $c^2=${c * c}$ and $c=${c}$ (a speed is positive).`],
          };
        },
      ],
    },

    radicals: {
      guide: {
        ideas: [
          R`$\sqrt[n]a$ is the number whose $n$th power is $a$. Even roots of negative numbers are not real. Odd roots always exist.`,
          R`**Rational exponents:** $a^{m/n}=\sqrt[n]{a^m}=(\sqrt[n]a)^m$ and $a^{-r}=\frac1{a^r}$. All the usual exponent laws hold for $a>0$.`,
          R`$\sqrt{ab}=\sqrt a\sqrt b$ and $\sqrt{\frac ab}=\frac{\sqrt a}{\sqrt b}$ for $a,b\ge0$ ($b\neq0$ in a quotient). There is no such rule for sums.`,
          R`$\sqrt{x^2}=|x|$.`,
          R`Squaring both sides of an equation can create extraneous solutions.`,
        ],
        approach: [
          R`For a number like $27^{2/3}$, take the root first, then the power.`,
          R`Simplify a root by pulling out the largest perfect square (or cube) factor. Then combine like radicals.`,
          R`Rationalize $\frac{a}{b+\sqrt c}$ by multiplying the top and bottom by the conjugate $b-\sqrt c$.`,
          R`To solve a radical equation, isolate one radical, raise both sides to the matching power, solve, and check in the original.`,
        ],
        ex: [
          {
            q: R`Solve $\sqrt{x+7}=x-5$.`,
            s: [R`Square: $x+7=x^2-10x+25$, so $x^2-11x+18=0$.`, R`$(x-9)(x-2)=0$ gives $x=9$ or $x=2$.`, R`Check: $\sqrt{16}=4=9-5$ works. $\sqrt9=3$ but $2-5=-3$ fails.`],
            a: R`$x=9$`,
          },
          {
            q: R`Simplify $16^{-3/4}$.`,
            s: [R`$\sqrt[4]{16}=2$, and $2^3=8$.`, R`The minus sign gives the reciprocal.`],
            a: R`$\frac18$`,
          },
        ],
        traps: [
          R`$\sqrt{a^2+b^2}\ne a+b$.`,
          R`A negative exponent means reciprocal, not a negative number.`,
          R`$\sqrt{9}=3$ only, but $x^2=9$ has two solutions. Undoing an even power needs $\pm$.`,
        ],
        fig: fig.plot({ x: [-1, 12], y: [-5, 7], fns: [{ f: (x) => Math.sqrt(x + 7), label: "y = √(x+7)", at: 2 }, { f: (x) => x - 5, label: "y = x − 5", at: 10 }], pts: [[9, 4, "x = 9", { dx: 4, dy: 15 }]] }),
        figcap: R`$\sqrt{x+7}=x-5$ has a single solution. The other algebraic root, $x=2$, is not on both graphs.`,
      },
      qs: [
        (r) => {
          const [b, n] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [2, 5], [4, 2], [5, 2], [9, 2], [10, 2], [6, 2]]), m = r.pick(n === 2 ? [3] : n === 3 ? [2, 4].slice(0, b > 3 ? 1 : 2) : [3]), neg = r.bool(), B = b ** n, A = b ** m;
          return {
            q: R`Evaluate $${B}^{${neg ? "-" : ""}${m}/${n}}$.`, a: neg ? `1/${A}` : A, v: Math.exp(((neg ? -m : m) / n) * Math.log(B)), hint: R`Take the root named by the bottom of the exponent first.`,
            why: [R`The denominator $${n}$ means a root: $${n === 2 ? R`\sqrt{${B}}` : R`\sqrt[${n}]{${B}}`}=${b}$.`, R`The numerator $${m}$ is a power: $${b}^${m}=${A}$.`, neg ? R`The negative exponent takes the reciprocal: $\frac{1}{${A}}$.` : R`So the value is $${A}$.`],
          };
        },
        (r) => {
          const b = r.pick([2, 3, 5, 6, 7]), [p, q, s] = r.sample([2, 3, 4, 5], 3), t = r.pick([1, -1]), tot = p + t * q + s;
          return {
            q: R`Simplify $\sqrt{${p * p * b}}${t > 0 ? "+" : "-"}\sqrt{${q * q * b}}+\sqrt{${s * s * b}}$ to the form $a\sqrt{${b}}$. What is $a$?`, a: tot, v: (Math.sqrt(p * p * b) + t * Math.sqrt(q * q * b) + Math.sqrt(s * s * b)) / Math.sqrt(b), hint: R`Pull a perfect square out of each root so that $\sqrt{${b}}$ is left.`,
            why: [R`$\sqrt{${p * p * b}}=${p}\sqrt{${b}}$, $\sqrt{${q * q * b}}=${q}\sqrt{${b}}$ and $\sqrt{${s * s * b}}=${s}\sqrt{${b}}$.`, R`These are like radicals: $(${p}${t > 0 ? "+" : "-"}${q}+${s})\sqrt{${b}}=${f.co(tot)}\sqrt{${b}}$, so $a=${tot}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 2), a = r.int(1, 5), b = r.int(2, 4), c = r.int(1, 4), d = r.pick([3, 5, 6].filter((x) => x !== b)), [n, m, T, S] = k === 0 ? [a * d + c * b, b * d, R`x^{${f.frac(a, b)}}\cdot x^{${f.frac(c, d)}}`, R`Multiplying adds exponents: $${f.frac(a, b)}+${f.frac(c, d)}$`] : k === 1 ? [a * d - c * b, b * d, R`\dfrac{x^{${f.frac(a, b)}}}{x^{${f.frac(c, d)}}}`, R`Dividing subtracts exponents: $${f.frac(a, b)}-${f.frac(c, d)}$`] : [a * c, b * d, R`\left(x^{${f.frac(a, b)}}\right)^{${f.frac(c, d)}}`, R`A power of a power multiplies exponents: $${f.frac(a, b)}\cdot${f.frac(c, d)}$`];
          return { q: R`For $x>0$, write $${T}$ as $x^p$. Find $p$.`, a: f.fr(n, m), v: (() => { const x = 2.7, A = x ** (a / b), C = x ** (c / d); return Math.log(k === 0 ? A * C : k === 1 ? A / C : A ** (c / d)) / Math.log(x); })(), hint: R`Multiply: add exponents. Divide: subtract. Power of a power: multiply.`, why: [S + ".", R`$p=${f.frac(n, m)}$.`] };
        },
        (r) => {
          const c = r.pick([2, 3, 5, 7]), o = r.int(2, 5), e = 2 * r.int(1, 3) + 1, n = o * o * c, h = (e - 1) / 2, y = 2 * r.int(1, 3), X = (p) => (p === 1 ? "x" : `x^{${p}}`), Y = (p) => (p === 1 ? "y" : `y^{${p}}`);
          return {
            lv: 2, q: R`Simplify $\sqrt{${n}x^{${e}}y^{${y}}}$, where $x,y>0$.`, mc: [R`$${o}${X(h)}${Y(y / 2)}\sqrt{${c}x}$`, R`$${o}${X(h + 1)}${Y(y / 2)}\sqrt{${c}}$`, R`$${o * o}${X(h)}${Y(y / 2)}\sqrt{${c}x}$`, R`$${c}${X(h)}${Y(y / 2)}\sqrt{${o}x}$`], hint: R`Split off the largest perfect square, counting even powers as squares.`,
            why: [R`$${n}=${o * o}\cdot${c}$, $x^{${e}}=(${X(h)})^2\cdot x$ and $y^{${y}}=(${Y(y / 2)})^2$.`, R`The squares come out as $${o}${X(h)}${Y(y / 2)}$, and $${c}x$ stays inside.`],
          };
        },
        (r) => {
          const c = r.pick([2, 3, 5, 6, 7]), b = r.int(1, 5), s = r.pick([1, -1]), N = b * b - c, a = N * r.int(1, 3) * r.pick([1, 1, -1]) * (Math.abs(N) === 1 ? r.int(1, 4) : 1), a1 = Math.abs(a), M = a1 / N;
          return {
            lv: 2, q: R`Rationalize: $\dfrac{${a1}}{${b}${s > 0 ? "+" : "-"}\sqrt{${c}}}=p+q\sqrt{${c}}$. Find $p$ and $q$.`, a: [M * b, -s * M], labels: ["p", "q"], v: Math.abs(M * b - s * M * Math.sqrt(c) - a1 / (b + s * Math.sqrt(c))) < 1e-9, hint: R`Multiply the top and bottom by the conjugate $${b}${s > 0 ? "-" : "+"}\sqrt{${c}}$.`,
            why: [R`Multiply by the conjugate. The denominator becomes $${b}^2-${c}=${N}$.`, R`$\frac{${a1}(${b}${s > 0 ? "-" : "+"}\sqrt{${c}})}{${N}}=${M === 1 ? "" : M === -1 ? "-" : M}(${b}${s > 0 ? "-" : "+"}\sqrt{${c}})$.`, R`So $p=${M * b}$ and $q=${-s * M}$.`],
          };
        },
        (r) => {
          const m = r.int(2, 6), b = r.int(-3, 5), a = m * m - b - m, x1 = b + m, x2 = b + 1 - m;
          return {
            lv: 2, q: R`Solve $\sqrt{x${a ? f.sg(a) : ""}}=x${b ? f.sg(-b) : ""}$.`, set: [x1], v: Array.from({ length: 61 }, (_, i) => i - 20).filter((x) => x + a >= 0 && Math.sqrt(x + a) === x - b), hint: R`Square both sides, solve, then check each answer in the original equation.`,
            why: [R`Squaring: $x${a ? f.sg(a) : ""}=${f.poly([1, -2 * b, b * b])}$, so $${f.poly([1, -2 * b - 1, b * b - a])}=0$.`, R`The roots are $x=${x1}$ and $x=${x2}$.`, R`$x=${x1}$: $\sqrt{${m * m}}=${m}$ and the right side is $${m}$. Works.`, R`$x=${x2}$: the left side is $${m - 1}$ but the right side is $${1 - m}$. Rejected.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), h = r.nz(-6, 6), t = r.bool(), c = r.int(1, 3);
          return t ? {
            lv: 2, q: R`Find all real solutions of $(x${f.sg(-h)})^{2/3}=${k * k}$.`, set: [h + k ** 3, h - k ** 3], v: [h + k ** 3, h - k ** 3].every((x) => Math.abs(Math.cbrt(x - h) ** 2 - k * k) < 1e-9), hint: R`Raise both sides to the power $\frac32$. An even power was used, so expect $\pm$.`,
            why: [R`$(x${f.sg(-h)})^{2/3}$ is the square of $\sqrt[3]{x${f.sg(-h)}}$, so $\sqrt[3]{x${f.sg(-h)}}=\pm${k}$.`, R`Cube: $x${f.sg(-h)}=\pm${k ** 3}$.`, R`$x=${h + k ** 3}$ or $x=${h - k ** 3}$.`],
          } : {
            lv: 2, q: R`Find all real solutions of $${f.co(c)}(x${f.sg(-h)})^{3/2}=${c * k ** 3}$.`, set: [h + k * k], v: [h + (k ** 3) ** (2 / 3)], hint: R`Isolate the power, then raise both sides to the power $\frac23$.`,
            why: [c === 1 ? R`The power is already isolated: it is $\left(\sqrt{x${f.sg(-h)}}\right)^3=${k ** 3}$.` : R`Divide by $${c}$: $(x${f.sg(-h)})^{3/2}=${k ** 3}$, that is $\left(\sqrt{x${f.sg(-h)}}\right)^3=${k ** 3}$.`, R`So $\sqrt{x${f.sg(-h)}}=${k}$, giving $x${f.sg(-h)}=${k * k}$.`, R`$x=${h + k * k}$. A square root is never negative, so there is no second solution.`],
          };
        },
        (r) => {
          const q = r.int(1, 5), p = q + r.int(1, 3), x = r.int(-5, 12), a = p * p - x, b = q * q - x, c = p - q, S = (k) => R`\sqrt{x${k ? f.sg(k) : ""}}`;
          return {
            lv: 3, q: R`Solve $${S(a)}-${S(b)}=${c}$.`, set: [x], v: Array.from({ length: 80 }, (_, i) => i - 30).filter((z) => z + a >= 0 && z + b >= 0 && Math.abs(Math.sqrt(z + a) - Math.sqrt(z + b) - c) < 1e-9), hint: R`Move one radical to the other side before squaring. You will need to square twice.`,
            why: [R`$${S(a)}=${c}+${S(b)}$. Square: $x${a ? f.sg(a) : ""}=${c * c}+${2 * c}${S(b)}+x${b ? f.sg(b) : ""}$.`, R`The $x$ terms cancel: $${2 * c}${S(b)}=${a - b - c * c}$, so $${S(b)}=${q}$.`, R`Square again: $x${b ? f.sg(b) : ""}=${q * q}$, so $x=${x}$.`, R`Check: $\sqrt{${p * p}}-\sqrt{${q * q}}=${p}-${q}=${c}$.`],
          };
        },
        (r) => {
          const h = r.nz(-4, 4), k = r.nz(-4, 4), s = r.pick([1, -1]), F = (x) => s * Math.sqrt(x - h) + k, E = (S, H, K) => R`$y=${S < 0 ? "-" : ""}\sqrt{x${f.sg(-H)}}${f.sg(K)}$`;
          return {
            lv: 2, q: R`Which equation matches the graph, which starts at $(${h},${k})$?`, fig: fig.plot({ x: [-6, 10], y: [-8, 8], fns: [{ f: F, from: h }], pts: [[h, k, "", { c: 1 }]] }), mc: [E(s, h, k), E(-s, h, k), E(s, -h, k), E(s, h, -k)], hint: R`Where does the graph start, and does it go up or down from there?`,
            why: [R`$y=\sqrt{x-h}+k$ starts at $(h,k)$, so here the inside is $x${f.sg(-h)}$ and the outside shift is $${k}$.`, R`The curve goes ${s > 0 ? "up" : "down"} from there, so the root has a ${s > 0 ? "plus" : "minus"} sign.`],
          };
        },
      ],
    },

    explog: {
      guide: {
        ideas: [
          R`$\log_b x=y$ means exactly $b^y=x$. A logarithm **is** an exponent. Here $b>0$, $b\ne1$, and $x$ must be positive.`,
          R`**Laws:** $\log_b(xy)=\log_bx+\log_by$, $\log_b\frac xy=\log_bx-\log_by$, $\log_b x^n=n\log_bx$.`,
          R`**Change of base:** $\log_bx=\frac{\ln x}{\ln b}$. Here $\ln$ has base $e\approx2.718$ and $\log$ has base $10$.`,
          R`Growth: $A=P\left(1+\frac rn\right)^{nt}$ when compounded $n$ times a year, and $A=Pe^{rt}$ when continuous. Half-life $h$: $A=A_0\left(\frac12\right)^{t/h}$.`,
        ],
        approach: [
          R`To evaluate $\log_bx$, ask "$b$ to what power gives $x$?"`,
          R`Exponential equation: if both sides can have the same base, match exponents. Otherwise take $\ln$ of both sides and bring the exponent down.`,
          R`Log equation: combine into one logarithm, rewrite as a power, solve, and reject any answer that makes a log's input $\le0$.`,
          R`In a growth problem, isolate the power first, then take logs.`,
        ],
        ex: [
          {
            q: R`Solve $\log_2x+\log_2(x-2)=3$.`,
            s: [R`Combine: $\log_2\big(x(x-2)\big)=3$, so $x(x-2)=2^3=8$.`, R`$x^2-2x-8=(x-4)(x+2)=0$.`, R`$x=-2$ would need the log of a negative number, so reject it.`],
            a: R`$x=4$`,
          },
          {
            q: R`Solve $3^x=20$.`,
            s: [R`$x\ln3=\ln20$.`, R`$x=\frac{\ln20}{\ln3}\approx2.73$.`],
            a: R`$\frac{\ln20}{\ln3}$`,
          },
        ],
        traps: [
          R`$\log(x+y)$ does not split. Only products, quotients and powers do.`,
          R`$\frac{\log a}{\log b}$ is not $\log\frac ab$.`,
          R`An interest rate of $5\%$ goes in as $0.05$.`,
        ],
        fig: fig.plot({ x: [-4, 6], y: [-4, 6], equal: true, w: 260, fns: [{ f: (x) => 2 ** x, label: "y = 2^x", at: 1.3 }, { f: (x) => Math.log2(x), label: "y = log_2 x", at: 4.6 }, { f: (x) => x, c: 0, dash: true }] }),
        figcap: R`$\log_2$ undoes $2^x$, so the graphs mirror each other in $y=x$.`,
      },
      qs: [
        (r) => {
          const b = r.pick([2, 3, 4, 5, 10]), n = r.int(b === 10 ? -3 : -3, b > 3 ? 3 : 5), k = r.int(0, 2), root = k === 2 && n > 0, T = root ? (n === 2 ? b : R`${n === 1 ? R`\sqrt{${b}}` : R`\sqrt{${b ** n}}`}`) : n < 0 ? R`\frac{1}{${b ** -n}}` : b ** n, val = root && n !== 2 ? n / 2 : root ? 1 : n;
          const A = root && n !== 2 ? f.fr(n, 2) : val;
          return {
            q: R`Evaluate $\log_{${b}}${typeof T === "number" ? T : " " + T}$.`, a: A, v: Math.log(root ? (n === 2 ? b : Math.sqrt(b ** n)) : b ** n) / Math.log(b), hint: R`$${b}$ to what power gives this number?`,
            why: [R`We need the exponent $y$ with $${b}^y=${T}$.`, root && n !== 2 ? R`A square root is the power $\frac12$: $${T}=${b}^{${n === 1 ? "" : n + R`\cdot`}1/2}$, so $y=${f.frac(n, 2)}$.` : n < 0 ? R`$\frac1{${b ** -n}}=${b}^{${n}}$, so $y=${n}$.` : R`$${b}^{${val}}=${T}$, so $y=${val}$.`],
          };
        },
        (r) => {
          const u = r.nz(-4, 6), w = 2 * r.nz(-3, 4), z = r.nz(-3, 5), p = r.int(2, 4), k = r.bool(), val = k ? p * u - w / 2 + z : p * u + z - w;
          return {
            q: R`$\log_bx=${u}$, $\log_by=${w}$ and $\log_bz=${z}$. Find $\log_b\dfrac{x^${p}z}{${k ? R`\sqrt y` : "y"}}$.`, a: val, v: Math.log2(((2 ** u) ** p * 2 ** z) / (k ? Math.sqrt(2 ** w) : 2 ** w)), hint: R`Expand using the log laws, then substitute.`,
            why: [R`$\log_b\frac{x^${p}z}{${k ? R`\sqrt y` : "y"}}=${p}\log_bx+\log_bz-${k ? R`\tfrac12` : ""}\log_by$.`, R`$=${p}(${u})${f.sg(z)}-${k ? R`\tfrac12(${w})` : f.par(w)}=${val}$.`],
          };
        },
        (r) => {
          const b = r.pick([2, 3, 5]), m = r.int(2, 3), n = r.pick([1, 2, 3].filter((z) => z !== m)), p = r.int(1, 3), q = r.nz(-4, 4); let a = r.int(1, 3); if (m * a === n * p) a++;
          /* (b^m)^(a x) = (b^n)^(p x + q) -> m a x = n p x + n q */
          const d = m * a - n * p, B = b ** m, C = b ** n;
          return {
            q: R`Solve $${B}^{${f.co(a)}x}=${C}^{${f.poly([p, q])}}$.`, a: f.fr(n * q, d), v: (() => { const g = (x) => a * x * Math.log(B) - (p * x + q) * Math.log(C); const y0 = g(0), y1 = g(1); return -y0 / (y1 - y0); })(), hint: R`Write both sides as powers of $${b}$.`,
            why: [R`$${B}=${b}^{${m}}$${n > 1 ? R` and $${C}=${b}^{${n}}$` : ""}, so $${b}^{${m * a}x}=${b}^{${f.poly([n * p, n * q])}}$.`, R`Equal bases mean equal exponents: $${m * a}x=${f.poly([n * p, n * q])}$.`, R`$${f.co(d)}x=${n * q}$, so $x=${f.frac(n * q, d)}$.`],
          };
        },
        (r) => {
          const b = r.int(2, 9), p = r.int(2, 4), q = r.int(2, 3), L = R`\log_b`;
          return {
            lv: 2, q: R`Write $${p}${L}x-${q}${L}y+${L}${b}$ as a single logarithm.`, mc: [R`$${L}\dfrac{${b}x^${p}}{y^${q}}$`, R`$${L}\dfrac{x^${p}}{${b}y^${q}}$`, R`$${L}\dfrac{${b * p}x}{${q}y}$`, R`$${L}(x^${p}-y^${q}+${b})$`], hint: R`Turn coefficients into powers first.`,
            why: [R`Coefficients become powers: $${L}x^${p}-${L}y^${q}+${L}${b}$.`, R`Added logs go on top and subtracted logs go underneath: $${L}\frac{${b}x^${p}}{y^${q}}$.`],
          };
        },
        (r) => {
          const a = r.pick([2, 3, 4, 5, 6, 7]), c = r.int(1, 4); let k; do { k = r.int(5, 60); } while ([2, 3, 4, 5, 6, 7].some((z) => Number.isInteger(+(Math.log(k) / Math.log(z)).toFixed(9)))); const d = r.int(2, 5), e = r.int(1, 9), full = r.bool();
          return full ? {
            lv: 2, q: R`Solve $${d}e^{${f.co(c)}x}${f.sg(e)}=${d * k + e}$ exactly.`, a: c === 1 ? `ln(${k})` : `ln(${k})/${c}`, v: (() => { let lo = -5, hi = 10; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (d * Math.exp(c * m) + e < d * k + e) lo = m; else hi = m; } return lo; })(), hint: R`Isolate the power of $e$ before taking a log.`,
            why: [R`Subtract $${e}$ and divide by $${d}$: $e^{${f.co(c)}x}=${k}$.`, R`Take $\ln$: $${f.co(c)}x=\ln${k}$.`, c === 1 ? R`So $x=\ln${k}\approx${f.num(Math.log(k), 3)}$.` : R`$x=\frac{\ln${k}}{${c}}\approx${f.num(Math.log(k) / c, 3)}$.`],
          } : {
            lv: 2, q: R`Solve $${a}^{x${f.sg(-c)}}=${k}$ exactly, using $\ln$.`, a: `${c}+ln(${k})/ln(${a})`, v: (() => { let lo = -5, hi = 20; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (a ** (m - c) < k) lo = m; else hi = m; } return lo; })(), hint: R`Take $\ln$ of both sides and bring the exponent down.`,
            why: [R`$(x-${c})\ln${a}=\ln${k}$.`, R`$x-${c}=\frac{\ln${k}}{\ln${a}}$.`, R`$x=${c}+\frac{\ln${k}}{\ln${a}}\approx${f.num(c + Math.log(k) / Math.log(a), 3)}$.`],
          };
        },
        (r) => {
          const T = [[2, 1, 2], [2, 2, 2], [2, 3, 2], [2, 4, 6], [3, 1, 2], [3, 2, 8], [6, 1, 1], [6, 2, 5], [10, 1, 3], [2, 5, 4], [4, 1, 3], [2, 3, 7], [10, 2, 15], [2, 4, 15], [6, 1, 5], [3, 3, 6], [2, 5, 14]], [b, n, k0] = r.pick(T), N = b ** n, pairs = []; for (let x = 1; x <= N; x++) if (N % x === 0 && x !== N / x) pairs.push([x, N / x]);
          const [x, y] = r.pick(pairs.filter((p) => p[0] > p[1])), k = x - y, h = r.int(0, 3), X = x + h, o = -y + h;
          /* log(x-h)+log(x-h-k)=n */
          const U = h ? `(x-${h})` : "x", W = `(x-${h + k})`;
          return {
            lv: 2, q: R`Solve $\log_{${b}}${U}+\log_{${b}}${W}=${n}$.`, set: [X], v: Array.from({ length: 1500 }, (_, i) => i).filter((z) => z > h + k && Math.abs(Math.log((z - h) * (z - h - k)) / Math.log(b) - n) < 1e-9), hint: R`Combine into one logarithm, then rewrite it as a power of $${b}$.`,
            why: [R`$\log_{${b}}\big(${U}${W}\big)=${n}$, so $${U}${W}=${b}^{${n}}=${N}$.`, R`Expand: $${f.poly([1, -(2 * h + k), h * (h + k) - N])}=0$, with roots $${X}$ and $${o}$.`, R`$x=${o}$ makes $x-${h + k}$ negative, so it is rejected. $x=${X}$ works.`],
          };
        },
        (r) => {
          const P = r.int(2, 20) * 500, rt = r.int(2, 9), [n, w] = r.pick([[1, "annually"], [2, "twice a year"], [4, "quarterly"], [12, "monthly"], [0, "continuously"]]), t = r.int(3, 15), A = n ? P * (1 + rt / 100 / n) ** (n * t) : P * Math.exp((rt * t) / 100);
          let z = P; if (n) for (let i = 0; i < n * t; i++) z += (z * rt) / 100 / n; else z = P * Math.exp(num.int(() => rt / 100, 0, t, 50));
          return {
            lv: 2, q: R`You invest $${P}$ dollars at $${rt}\%$ a year, compounded ${w}. What is it worth after $${t}$ years, to the nearest cent?`, ...ap(A, 2, z), tol: 0.011, hint: n ? R`$A=P\left(1+\frac rn\right)^{nt}$ with $r=${rt / 100}$ and $n=${n}$.` : R`$A=Pe^{rt}$ with $r=${rt / 100}$.`,
            why: [n ? R`$P=${P}$, $r=${rt / 100}$, $n=${n}$, $t=${t}$.` : R`Continuous compounding: $A=Pe^{rt}$ with $r=${rt / 100}$, $t=${t}$.`, n ? R`$A=${P}\left(1+${n === 1 ? rt / 100 : R`\frac{${rt / 100}}{${n}}`}\right)^{${n * t}}\approx${A.toFixed(2)}$ dollars.` : R`$A=${P}e^{${f.num((rt * t) / 100)}}\approx${A.toFixed(2)}$ dollars.`],
          };
        },
        (r) => {
          const h = r.int(3, 30), p = r.pick([5, 10, 15, 20, 30, 40, 60, 70, 80]), t = (h * Math.log(p / 100)) / Math.log(0.5), dbl = r.bool(), g = r.int(2, 12), m = r.pick([2, 3]), T = Math.log(m) / Math.log(1 + g / 100);
          const bis = (F, y) => { let lo = 0, hi = 1000; const up = F(hi) > F(lo); for (let i = 0; i < 90; i++) { const q = (lo + hi) / 2; if (F(q) < y === up) lo = q; else hi = q; } return lo; };
          return dbl ? {
            lv: 3, q: R`A population grows $${g}\%$ each year. How many years does it take to ${m === 2 ? "double" : "triple"}? Round to one decimal place.`, ...ap(T, 1, bis((x) => (1 + g / 100) ** x, m)), hint: R`Solve $${f.num(1 + g / 100)}^t=${m}$.`,
            why: [R`The starting size cancels: $${f.num(1 + g / 100)}^t=${m}$.`, R`$t=\frac{\ln${m}}{\ln${f.num(1 + g / 100)}}\approx${T.toFixed(1)}$ years.`],
          } : {
            lv: 3, q: R`A substance has a half-life of $${h}$ days. After how many days does $${p}\%$ of it remain? Round to one decimal place.`, ...ap(t, 1, bis((x) => 0.5 ** (x / h), p / 100)), fig: fig.plot({ x: [0, 4 * h], y: [0, 110], fns: [{ f: (x) => 100 * 0.5 ** (x / h) }, { f: () => p, dash: true }] }), hint: R`Solve $\left(\frac12\right)^{t/${h}}=${p / 100}$.`,
            why: [R`$\left(\frac12\right)^{t/${h}}=${p / 100}$.`, R`Take logs: $\frac{t}{${h}}\ln0.5=\ln${p / 100}$.`, R`$t=\frac{${h}\ln${p / 100}}{\ln0.5}\approx${t.toFixed(1)}$ days.`],
          };
        },
        (r) => {
          const h = r.nz(-5, 5), k = r.nz(-4, 4), b = r.pick([2, 3]), lg = r.bool();
          return lg ? {
            lv: 2, q: R`What is the domain of $f(x)=\log_{${b}}(x${f.sg(-h)})${f.sg(k)}$?`, iv: `(${h},inf)`, hint: R`The input of a logarithm must be positive.`, why: [R`Require $x${f.sg(-h)}>0$.`, R`So $x>${h}$, and the graph has a vertical asymptote at $x=${h}$. The $${k}$ outside only moves the graph up or down.`], whyfig: fig.plot({ x: [h - 2, h + 9], y: [-6, 8], fns: [{ f: (x) => Math.log(x - h) / Math.log(b) + k }], segs: [[h, -6, h, 8, { dash: true, c: 0 }]] }),
          } : {
            lv: 2, q: R`What is the range of $f(x)=${b}^{x${f.sg(-h)}}${f.sg(k)}$?`, iv: `(${k},inf)`, hint: R`What values can a power of $${b}$ take?`, why: [R`$${b}^{x${f.sg(-h)}}$ takes every positive value and is never $0$.`, R`Adding $${k}$ shifts the outputs to $y>${k}$, with horizontal asymptote $y=${k}$.`], whyfig: fig.plot({ x: [h - 6, h + 4], y: [k - 3, k + 9], fns: [{ f: (x) => b ** (x - h) + k }], segs: [[h - 6, k, h + 4, k, { dash: true, c: 0 }]] }),
          };
        },
      ],
    },

    complexn: {
      guide: {
        ideas: [
          R`$i^2=-1$, and powers of $i$ repeat with period $4$: $i,\,-1,\,-i,\,1$.`,
          R`$a+bi$ has real part $a$ and imaginary part $b$. Two complex numbers are equal only if both parts match.`,
          R`The **conjugate** of $z=a+bi$ is $\bar z=a-bi$, and $z\bar z=a^2+b^2$ is real.`,
          R`The **modulus** $|z|=\sqrt{a^2+b^2}$ is the distance from $0$ in the complex plane.`,
          R`Every quadratic has two complex roots, counted with multiplicity. With real coefficients, non-real roots are conjugates.`,
        ],
        approach: [
          R`Add, subtract and multiply as you would with $x$, then replace $i^2$ by $-1$.`,
          R`Divide by multiplying the top and bottom by the conjugate of the bottom.`,
          R`For $i^n$, divide $n$ by $4$ and use the remainder.`,
          R`Rewrite $\sqrt{-a}$ as $i\sqrt a$ before doing anything else with it.`,
        ],
        ex: [
          {
            q: R`Write $\frac{5+i}{2-3i}$ as $a+bi$.`,
            s: [R`Multiply the top and bottom by $2+3i$. The bottom is $4+9=13$.`, R`Top: $(5+i)(2+3i)=10+15i+2i+3i^2=7+17i$.`],
            a: R`$\frac7{13}+\frac{17}{13}i$`,
          },
          {
            q: R`Solve $x^2-4x+13=0$.`,
            s: [R`$D=16-52=-36$, so $\sqrt D=6i$.`, R`$x=\frac{4\pm6i}2$.`],
            a: R`$2\pm3i$`,
          },
        ],
        traps: [
          R`$\sqrt{-4}\sqrt{-9}=(2i)(3i)=-6$, not $\sqrt{36}=6$.`,
          R`$(a+bi)^2=a^2-b^2+2abi$. Don't lose the middle term.`,
          R`$|a+bi|$ uses $a^2+b^2$. There is no $i$ in it and no minus sign.`,
        ],
        fig: fig.plot({ x: [-5, 5], y: [-5, 5], equal: true, w: 250, step: [1, 1], nonum: true, segs: [[0, 0, 3, 4, { c: 1, arrow: true, label: "5" }], [0, 0, 3, -4, { c: 2, arrow: true }]], pts: [[3, 4, "3 + 4i", { c: 1 }], [3, -4, "3 − 4i", { dy: 12 }]] }),
        figcap: R`A number and its conjugate are reflections in the real axis, with the same modulus.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 99), m = n % 4, T = ["1", "i", "-1", "-i"];
          return { q: R`Simplify $i^{${n}}$.`, a: T[m], v: (() => { let a = 1, b = 0; for (let k = 0; k < n; k++) [a, b] = [-b, a]; return a === [1, 0, -1, 0][m] && b === [0, 1, 0, -1][m]; })(), hint: R`The powers of $i$ repeat every $4$ steps.`, why: [R`$${n}=4\cdot${(n - m) / 4}+${m}$, and $i^4=1$.`, R`So $i^{${n}}=i^{${m}}=${T[m]}$.`] };
        },
        (r) => {
          const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-5, 5), d = r.nz(-5, 5), sq = r.bool(0.3), [C, D] = sq ? [a, b] : [c, d], x = a * C - b * D, y = a * D + b * C;
          return {
            q: sq ? R`Write $(${cxT(a, b)})^2$ in the form $a+bi$.` : R`Write $(${cxT(a, b)})(${cxT(c, d)})$ in the form $a+bi$.`, a: cxA(x, y), form: "expanded", v: Math.abs(Math.hypot(x, y) - Math.hypot(a, b) * Math.hypot(C, D)) < 1e-9 && Math.abs(Math.sin(Math.atan2(y, x) - Math.atan2(b, a) - Math.atan2(D, C))) < 1e-9, hint: R`Multiply out, then use $i^2=-1$.`,
            why: [R`Multiply out: $${a * C}${f.sg(a * D)}i${f.sg(b * C)}i${f.sg(b * D)}i^2$.`.replace(/([+-]) 1i/g, "$1 i"), R`$i^2=-1$ turns the last term into $${-b * D}$.`, R`Combine: $${cxT(x, y)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9), x = r.int(2, 6), y = r.int(2, 6);
          const k = r.bool(), p = r.pick([2, 3, 5]);
          return k ? { q: R`Simplify $\sqrt{-${x * x}}\cdot\sqrt{-${y * y}}$.`, a: -x * y, v: (() => { const z = [0, x], w = [0, y]; return z[0] * w[0] - z[1] * w[1]; })(), hint: R`Write each root with $i$ before multiplying.`, why: [R`$\sqrt{-${x * x}}=${x}i$ and $\sqrt{-${y * y}}=${y}i$.`, R`$${x}i\cdot${y}i=${x * y}i^2=${-x * y}$.`, R`Multiplying under the root first would give $+${x * y}$, but that rule fails for two negatives.`] }
            : { q: R`Simplify $(${a}+${f.co(b)}i)-(${x}-${y}i)+\sqrt{-${p * p}}$.`, a: cxA(a - x, b + y + p), v: a - x === a - x + 0 && b + y + p > 0, hint: R`First write $\sqrt{-${p * p}}$ using $i$.`, why: [R`$\sqrt{-${p * p}}=${p}i$.`, R`Real parts: $${a}-${x}=${a - x}$. Imaginary parts: $${b}+${y}+${p}=${b + y + p}$.`, R`Total: $${cxT(a - x, b + y + p)}$.`] };
        },
        (r) => {
          const c = r.nz(-4, 4), d = r.nz(-4, 4), a = r.nz(-8, 8), b = r.nz(-8, 8), n = c * c + d * d, x = a * c + b * d, y = b * c - a * d;
          return {
            lv: 2, q: R`Write $\dfrac{${cxT(a, b)}}{${cxT(c, d)}}$ in the form $p+qi$. Find $p$ and $q$.`, a: [f.fr(x, n), f.fr(y, n)], labels: ["p", "q"], v: Math.abs((x * c - y * d) / n - a) < 1e-9 && Math.abs((x * d + y * c) / n - b) < 1e-9, hint: R`Multiply the top and bottom by $${cxT(c, -d)}$.`,
            why: [R`Multiply by the conjugate. The bottom becomes $${f.par(c)}^2+${f.par(d)}^2=${n}$.`, R`Top: $(${cxT(a, b)})(${cxT(c, -d)})=${cxT(x, y)}$.`, R`Divide by $${n}$: $p=${f.frac(x, n)}$, $q=${f.frac(y, n)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-6, 6), b = r.nz(-6, 6), N = a * a + b * b, rt = f.root(N);
          return {
            q: R`Find the exact modulus $|z|$ of $z=${cxT(a, b)}$, shown in the complex plane.`, a: f.rootA(N), exact: true, v: Math.hypot(a, b), fig: fig.plot({ x: [-7, 7], y: [-7, 7], equal: true, w: 250, segs: [[0, 0, a, b, { c: 1, arrow: true }]], pts: [[a, b, "z", { c: 1 }]] }), hint: R`It is the distance from $0$ to $z$. Use Pythagoras.`,
            why: [R`$|z|=\sqrt{${f.par(a)}^2+${f.par(b)}^2}$.`, R`$=\sqrt{${N}}${rt === R`\sqrt{${N}}` ? "" : "=" + rt}$.`],
          };
        },
        (r) => {
          const p = r.int(-6, 6), q = r.int(1, 6), k = r.pick([1, 1, 2]), P = k === 1 ? [1, -2 * p, p * p + q * q] : [4, -4 * p, p * p + q * q], D = P[1] ** 2 - 4 * P[0] * P[2];
          return {
            lv: 2, q: R`Find all complex solutions of $${f.poly(P)}=0$.`, set: [cxA(p, q, k), cxA(p, -q, k)], v: Math.abs(P[0] * ((p / k) ** 2 - (q / k) ** 2) + P[1] * (p / k) + P[2]) < 1e-9 && Math.abs((P[0] * 2 * p * q) / k / k + (P[1] * q) / k) < 1e-9, hint: R`The discriminant is negative, so its square root involves $i$.`,
            why: [R`$D=${f.par(P[1])}^2-4(${P[0]})(${P[2]})=${D}$, so $\sqrt D=${Math.sqrt(-D)}i$.`, R`$x=\frac{${-P[1]}\pm${Math.sqrt(-D)}i}{${2 * P[0]}}$.`, R`$x=${p ? f.frac(p, k) : ""}\pm ${f.frac(q, k) === "1" ? "" : f.frac(q, k)}i$.`],
          };
        },
        (r) => {
          const x = r.nz(-5, 5), y = r.nz(-5, 5), c = r.nz(-4, 4), d = r.nz(-4, 4), re = x * c - y * d, im = x * d + y * c;
          return {
            lv: 3, q: R`Real numbers $x$ and $y$ satisfy $(x+yi)(${cxT(c, d)})=${cxT(re, im)}$. Find $x$ and $y$.`, a: [x, y], labels: ["x", "y"], v: [(re * c + im * d) / (c * c + d * d), (im * c - re * d) / (c * c + d * d)], hint: R`Divide both sides by $${cxT(c, d)}$.`,
            why: [R`$x+yi=\frac{${cxT(re, im)}}{${cxT(c, d)}}$. Multiply the top and bottom by $${cxT(c, -d)}$.`, R`$\frac{${cxT(re * c + im * d, im * c - re * d)}}{${c * c + d * d}}=${cxT(x, y)}$.`, R`Matching real and imaginary parts, $x=${x}$ and $y=${y}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), s = r.pick([1, -1]), c = s * a ** 3, A = s * a;
          const h = f.fr(-A, 2), co = f.fr(a, 2);
          return {
            lv: 3, q: R`Find all three complex solutions of $x^3=${c}$.`, set: [A, `${h}+${co}*sqrt(3)*i`, `${h}-${co}*sqrt(3)*i`], v: (() => { const z = [-A / 2, (a * Math.sqrt(3)) / 2], w = [z[0] ** 2 - z[1] ** 2, 2 * z[0] * z[1]]; return Math.abs(w[0] * z[0] - w[1] * z[1] - c) < 1e-9 && Math.abs(w[0] * z[1] + w[1] * z[0]) < 1e-9; })(), hint: R`Factor $x^3${f.sg(-c)}$ as a ${s > 0 ? "difference" : "sum"} of cubes.`,
            why: [R`$x^3${f.sg(-c)}=(x${f.sg(-A)})(${f.poly([1, A, a * a])})$.`, R`The first factor gives $x=${A}$.`, R`The quadratic has $D=${a * a}-${4 * a * a}=${-3 * a * a}$, so $x=\frac{${-A}\pm${f.co(a)}\sqrt3\,i}{2}$.`],
            show: R`$${A},\ \dfrac{${-A}\pm${f.co(a)}\sqrt3\,i}{2}$`, whyfig: fig.plot({ x: [-a * 1.4, a * 1.4], y: [-a * 1.4, a * 1.4], equal: true, w: 230, par: [{ x: (t) => a * Math.cos(t), y: (t) => a * Math.sin(t), t: [0, 6.2832], c: 0, dash: true }], pts: [[A, 0], [-A / 2, (a * Math.sqrt(3)) / 2], [-A / 2, (-a * Math.sqrt(3)) / 2]] }),
          };
        },
        {
          lv: 2, q: R`Which statements are true for every complex number $z$?`, multi: [[R`$z+\bar z$ is real`, true], [R`$z\bar z$ is real and at least $0$`, true], [R`$z-\bar z$ is real`, false], [R`$z^2$ is at least $0$`, false], [R`$|z|=|\bar z|$`, true]],
          hint: R`Write $z=a+bi$ and work each one out.`, why: [R`With $z=a+bi$: $z+\bar z=2a$ and $z\bar z=a^2+b^2\ge0$. Both are real.`, R`$|z|=|\bar z|=\sqrt{a^2+b^2}$.`, R`$z-\bar z=2bi$ is not real unless $b=0$, and $z=i$ gives $z^2=-1$.`],
        },
      ],
    },

    sequences: {
      guide: {
        ideas: [
          R`**Arithmetic** (constant difference $d$): $a_n=a_1+(n-1)d$, and the sum of $n$ terms is $S_n=\frac n2(a_1+a_n)$.`,
          R`**Geometric** (constant ratio $r$): $a_n=a_1r^{n-1}$, and $S_n=a_1\frac{1-r^n}{1-r}$ for $r\ne1$.`,
          R`An infinite geometric series converges only if $|r|<1$, and then $S=\frac{a_1}{1-r}$.`,
          R`$\displaystyle\sum_{k=1}^n a_k$ means add the terms from $k=1$ to $k=n$. Useful: $\displaystyle\sum_{k=1}^nk=\frac{n(n+1)}2$.`,
        ],
        approach: [
          R`Test the type: subtract neighboring terms, then divide them. A constant difference or ratio tells you which formulas apply.`,
          R`Count terms carefully. From $k=m$ to $k=n$ there are $n-m+1$.`,
          R`Given two terms, use the gap between them: $a_q-a_p=(q-p)d$, or $\frac{a_q}{a_p}=r^{q-p}$.`,
          R`In word problems decide whether you need one term or a sum.`,
        ],
        ex: [
          {
            q: R`Find the sum $5+9+13+\cdots+81$.`,
            s: [R`$d=4$. Number of terms: $81=5+(n-1)4$, so $n=20$.`, R`$S=\frac{20}2(5+81)=860$.`],
            a: R`$860$`,
          },
          {
            q: R`Find $12+8+\frac{16}3+\cdots$.`,
            s: [R`$r=\frac8{12}=\frac23$, and $|r|<1$.`, R`$S=\frac{12}{1-\frac23}=36$.`],
            a: R`$36$`,
          },
        ],
        traps: [
          R`The $n$th term uses $n-1$ steps, not $n$.`,
          R`$S=\frac{a_1}{1-r}$ is meaningless when $|r|\ge1$.`,
          R`For alternating terms $r$ is negative, so $1-r$ is bigger than $1$.`,
        ],
        fig: fig.plot({ x: [0, 8], y: [0, 40], pts: [1, 2, 3, 4, 5, 6, 7].map((n) => [n, 4 + 3 * (n - 1), "", { c: 1 }]).concat([1, 2, 3, 4, 5, 6].map((n) => [n, 1.1 * 2 ** (n - 1), "", { c: 2 }])) }),
        figcap: R`Arithmetic terms lie on a line. Geometric terms lie on an exponential curve.`,
      },
      qs: [
        (r) => {
          const a = r.int(-9, 12), d = r.nz(-7, 8), n = r.int(15, 60), A = a + (n - 1) * d; let z = a; for (let i = 1; i < n; i++) z += d;
          return { q: R`Find term number $${n}$ of $${[0, 1, 2, 3].map((i) => a + i * d).join(",\\ ")},\ldots$`, a: A, v: z, hint: R`What is added each time, and how many times?`, why: [R`The common difference is $${a + d}-${f.par(a)}=${d}$.`, R`It takes $${n - 1}$ steps to get from term $1$ to term $${n}$.`, R`$${a}+${n - 1}(${d})=${A}$.`] };
        },
        (r) => {
          const a = r.int(1, 12), d = r.int(2, 7), n = r.int(12, 40), l = a + (n - 1) * d, S = (n * (a + l)) / 2;
          return { q: R`Find the sum $${a}+${a + d}+${a + 2 * d}+\cdots+${l}$.`, a: S, v: num.sum((i) => a + i * d, 0, n - 1), hint: R`First find how many terms there are.`, why: [R`$d=${d}$. From $${l}=${a}+(n-1)${d}$, $n-1=\frac{${l - a}}{${d}}=${n - 1}$, so $n=${n}$.`, R`$S=\frac{${n}}2(${a}+${l})=${S}$.`] };
        },
        (r) => {
          const R0 = r.pick([2, 3, -2, -3, 4]), a = r.pick([1, 2, 3, 5, -1]), n = r.int(5, Math.abs(R0) > 2 ? 7 : 9), sum = r.bool(), A = a * R0 ** (n - 1), S = (a * (1 - R0 ** n)) / (1 - R0), T = [0, 1, 2, 3].map((i) => a * R0 ** i);
          return {
            q: sum ? R`Find the sum of the first $${n}$ terms of $${T.join(",\\ ")},\ldots$` : R`Find term number $${n}$ of $${T.join(",\\ ")},\ldots$`, a: sum ? S : A, v: sum ? num.sum((i) => a * R0 ** i, 0, n - 1) : (() => { let z = a; for (let i = 1; i < n; i++) z *= R0; return z; })(), hint: R`Divide a term by the one before it to get the ratio.`,
            why: [R`The ratio is $\frac{${T[1]}}{${T[0]}}=${R0}$.`, sum ? R`$S_{${n}}=${a}\cdot\frac{1-${f.par(R0)}^{${n}}}{1-${f.par(R0)}}=${a}\cdot\frac{${1 - R0 ** n}}{${1 - R0}}=${S}$.` : R`$a_{${n}}=${a}\cdot${f.par(R0)}^{${n - 1}}=${a}\cdot${f.par(R0 ** (n - 1))}=${A}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 4), b = r.int(-5, 6), n = r.int(4, 6), m = r.int(1, 3), sq = r.bool(), g = (k) => (sq ? k * k : p * k) + b, T = []; for (let k = m; k <= n; k++) T.push(g(k));
          const S = T.reduce((x, y) => x + y, 0);
          return { q: R`Evaluate $\displaystyle\sum_{k=${m}}^{${n}}(${sq ? "k^2" : f.co(p) + "k"}${b ? f.sg(b) : ""})$.`, a: S, v: num.sum(g, m, n), hint: R`Write out each term, starting at $k=${m}$.`, why: [R`There are $${n}-${m}+1=${n - m + 1}$ terms: $${T.join(",\\ ")}$.`, R`They add to $${S}$.`] };
        },
        (r) => {
          const p = r.int(2, 5), d = r.nz(-6, 7), a = r.int(-10, 15), q = p + r.int(4, 8), P = a + (p - 1) * d, Q = a + (q - 1) * d;
          return { lv: 2, q: R`In an arithmetic sequence $a_{${p}}=${P}$ and $a_{${q}}=${Q}$. Find $a_1$ and $d$.`, a: [a, d], labels: ["a_1", "d"], v: [P - ((p - 1) * (Q - P)) / (q - p), (Q - P) / (q - p)], hint: R`How many steps of size $d$ are there from $a_{${p}}$ to $a_{${q}}$?`, why: [R`From $a_{${p}}$ to $a_{${q}}$ is $${q - p}$ steps: $${q - p}d=${Q}-${f.par(P)}=${Q - P}$, so $d=${d}$.`, R`Go back $${p - 1}$ step${p > 2 ? "s" : ""}: $a_1=${P}-${p - 1}(${d})=${a}$.`] };
        },
        (r) => {
          const d = r.int(2, 6); let n; do { n = r.int(1, d - 1); } while (f.gcd(n, d) > 1); const s = r.pick([1, 1, -1]), k = r.int(1, 4), a = d * d * k, t1 = (a * s * n) / d, t2 = (a * n * n) / (d * d), S = [a * d, d - s * n];
          return { lv: 2, q: R`Find the sum of the infinite series $${a}${f.sg(t1)}${f.sg(t2)}${f.sg((t2 * s * n) / d).includes(".") ? "" : f.sg((t2 * s * n) / d)}+\cdots$`.replace(/\+\\cdots/, s < 0 && (t2 * s * n) % d ? "-\\cdots" : "+\\cdots"), a: f.fr(...S), v: num.sum((i) => a * ((s * n) / d) ** i, 0, 400), hint: R`Find the ratio $r$ and check $|r|<1$.`, why: [R`$r=\frac{${t1}}{${a}}=${f.frac(s * n, d)}$, and $|r|<1$, so the series converges.`, R`$S=\frac{${a}}{1-${s < 0 ? R`\left(${f.frac(s * n, d)}\right)` : f.frac(n, d)}}=${a}\cdot${f.frac(d, d - s * n)}=${f.frac(...S)}$.`] };
        },
        (r) => {
          const two = r.bool(), x = two ? r.pick([12, 15, 18, 21, 24, 27, 36, 39, 42, 45, 48, 54, 63, 72, 75, 81]) : r.pick([1, 2, 4, 5, 7, 8]), w = r.int(0, 3), D = two ? 99 : 9;
          return { lv: 2, q: R`Write $${w}.\overline{${x}}=${w}.${("" + x).repeat(two ? 3 : 4)}\ldots$ as a reduced fraction.`, a: f.fr(w * D + x, D), v: Number(w + "." + ("" + x).repeat(8)), hint: R`The repeating part is a geometric series with ratio $\frac1{${D + 1}}$.`, why: [R`The decimal part is $\frac{${x}}{${D + 1}}+\frac{${x}}{${(D + 1) ** 2}}+\cdots$, a geometric series with $r=\frac1{${D + 1}}$.`, R`Its sum is $\frac{${x}/${D + 1}}{1-1/${D + 1}}=\frac{${x}}{${D}}${f.gcd(x, D) > 1 ? "=" + f.frac(x, D) : ""}$.`, w ? R`Add $${w}$: $${f.frac(w * D + x, D)}$.` : R`So the fraction is $${f.frac(x, D)}$.`] };
        },
        (r) => {
          const a = r.int(1, 6), p = r.pick([2, 3, -2]), q = r.nz(-5, 5), n = r.int(4, 5), T = [a]; for (let i = 1; i < n; i++) T.push(p * T[i - 1] + q);
          return { lv: 2, q: R`$a_1=${a}$ and $a_{n+1}=${f.co(p)}a_n${f.sg(q)}$. Find $a_{${n}}$.`, a: T[n - 1], v: (() => { const c = q / (1 - p); return (a - c) * p ** (n - 1) + c; })(), hint: R`Compute one term at a time from the one before.`, why: T.slice(1).map((t, i) => R`$a_{${i + 2}}=${p}(${T[i]})${f.sg(q)}=${t}$`) };
        },
        (r) => {
          const [n, d] = r.pick([[1, 2], [3, 5], [2, 3], [3, 4], [4, 5], [2, 5]]), h = d * r.int(2, 8), up = (h * n) / (d - n), tot = h + 2 * up;
          return {
            lv: 3, q: R`A ball is dropped from $${h}$ m. Each bounce reaches $${f.frac(n, d)}$ of the previous height. How far does it travel in total, up and down, before coming to rest, in meters?`, a: f.fr(h * (d - n) + 2 * h * n, d - n), v: h + num.sum((i) => 2 * h * (n / d) ** i, 1, 400), hint: R`After the first drop, every height is travelled twice: up and down.`,
            fig: fig.plot({ x: [0, 8], y: [0, h * 1.1], nonum: true, fns: [{ f: (x) => { const q = n / d; if (x <= 1) return h * (1 - x * x); let t = 1, H = h * q, w = Math.sqrt(q); while (x > t + 2 * w && w > 0.05) { t += 2 * w; H *= q; w *= Math.sqrt(q); } return w <= 0.05 ? 0 : Math.max(0, H * (1 - ((x - t - w) / w) ** 2)); } }] }),
            why: [R`The first drop is $${h}$ m. The bounce heights are $${f.num((h * n) / d)},\ ${f.num((h * n * n) / d / d, 3)},\ldots$, geometric with $r=${f.frac(n, d)}$.`, R`They add to $\frac{${f.num((h * n) / d)}}{1-${f.frac(n, d)}}=${f.frac(h * n, d - n)}$.`, R`Each is covered up and down: $${h}+2\cdot${f.frac(h * n, d - n)}=${f.frac(h * (d - n) + 2 * h * n, d - n)}$ m.`],
          };
        },
      ],
    },
  });
})();
