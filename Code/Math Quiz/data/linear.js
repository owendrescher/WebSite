/* Linear Algebra */
(function () {
  const { f, fig, num } = MQ, R = String.raw, T = MQ.tex, V = MQ.val;
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const st = (c, v) => (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
  const I = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  const tr = (M) => M[0].map((_, j) => M.map((r) => r[j]));
  const mul = f.mmul, mv = (A, x) => A.map((r) => r.reduce((s, a, i) => s + a * x[i], 0));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const same = (A, B) => A.flat().every((x, i) => near(x, B.flat()[i]));
  const big = (M) => Math.max(...M.flat().map(Math.abs));
  const row = (v) => `(${v.join(",\\,")})`;
  const rnd = (r, n, m, k) => Array.from({ length: n }, () => Array.from({ length: m }, () => r.int(-k, k)));
  /* integer matrix with determinant 1 */
  const uni = (r, n, lim = 5) => {
    for (;;) {
      const M = I(n);
      for (let k = 0; k < n + 2; k++) { const i = r.int(0, n - 1), j = (i + r.int(1, n - 1)) % n, c = r.pick([-2, -1, 1, 2]); for (let q = 0; q < n; q++) M[i][q] += c * M[j][q]; }
      if (big(M) <= lim && M.flat().filter((x) => x === 0).length <= n - 1) return M;
    }
  };
  /* adjugate; inverse = adj/det */
  const adj = (M) => M.map((_, i) => M.map((_, j) => ((i + j) % 2 ? -1 : 1) * (M.length === 2 ? M[1 - j][1 - i] : f.det(M.filter((_, a) => a !== j).map((rw) => rw.filter((_, b) => b !== i))))));
  /* reduced row echelon form, entries [n,d]; returns {M: typed strings, piv} */
  const rref = (A) => {
    const q = (n, d) => { const g = f.gcd(n, d), s = d < 0 ? -1 : 1; return [(s * n) / g, (s * d) / g]; }, M = A.map((r) => r.map((x) => [x, 1])), piv = [];
    let i = 0;
    for (let c = 0; c < A[0].length && i < A.length; c++) {
      const p = M.findIndex((r, k) => k >= i && r[c][0] !== 0);
      if (p < 0) continue;
      [M[i], M[p]] = [M[p], M[i]];
      const t = M[i][c];
      M[i] = M[i].map((x) => q(x[0] * t[1], x[1] * t[0]));
      M.forEach((r, k) => { if (k !== i && r[c][0] !== 0) { const m = r[c]; M[k] = r.map((x, j) => q(x[0] * m[1] * M[i][j][1] - m[0] * M[i][j][0] * x[1], x[1] * m[1] * M[i][j][1])); } });
      piv.push(c); i++;
    }
    return { M: M.map((r) => r.map((x) => f.fr(x[0], x[1]))), piv };
  };
  const rank = (A) => rref(A).piv.length;
  const aug = (A, b) => `\\left(\\begin{array}{${"r".repeat(A[0].length)}|r}${A.map((r, i) => r.join(" & ") + " & " + b[i]).join(" \\\\ ")}\\end{array}\\right)`;
  const sys = (A, b, v) => `\\begin{aligned}${A.map((r, i) => `${f.lc(r, v)}&=${b[i]}`).join("\\\\")}\\end{aligned}`;
  const M2 = (M) => f.mat(M);
  const sh = (a) => `A${a ? st(-a, "I") : ""}`;
  const xyz = ["x", "y", "z"];

  MQ.add("linear", {
    systems: {
      guide: {
        ideas: [
          R`**Row operations** (swap, scale by a nonzero number, add a multiple of one row to another) don't change the solution set.`,
          R`**Reduced row echelon form:** each nonzero row starts with a $1$ (a pivot), pivots step to the right, and each pivot is the only nonzero entry in its column. It is unique.`,
          R`A pivot in the last column of the augmented matrix means $0=1$: **no solution**.`,
          R`If consistent: every variable column has a pivot means one solution. Otherwise each column without a pivot gives a **free variable** and there are infinitely many.`,
          R`Solutions of $A\mathbf x=\mathbf b$ are one particular solution plus all solutions of $A\mathbf x=\mathbf0$.`,
        ],
        approach: [
          R`Write the augmented matrix. Work left to right, clearing below each pivot, then back up to clear above.`,
          R`Read the last column first: is any row $(0\,\cdots\,0\,|\,c)$ with $c\ne0$?`,
          R`Set free variables equal to parameters and write the pivot variables in terms of them.`,
          R`With an unknown $k$, reduce as usual, and treat separately the values of $k$ that make a pivot zero.`,
        ],
        ex: {
          q: R`Solve $x+2y+z=4$, $\;2x+5y+z=9$.`,
          s: [R`$R_2-2R_1$: $\;y-z=1$.`, R`$R_1-2R_2$: $\;x+3z=2$.`, R`$z=t$ is free, so $y=1+t$ and $x=2-3t$.`],
          a: R`$(x,y,z)=(2,1,0)+t(-3,1,1)$`,
        },
        traps: [
          R`Dividing a row by an expression in $k$ that might be $0$.`,
          R`"More unknowns than equations" guarantees that solutions are not unique. It doesn't guarantee that there are any.`,
          R`Doing $R_2-R_1$ and $R_1-R_2$ at the same moment. That isn't reversible and loses information.`,
        ],
        fig: fig.draw(320, 130, [[0, [[10, 100, 90, 20], [10, 30, 90, 90]], "one"], [110, [[10, 90, 80, 20], [30, 110, 100, 40]], "none"], [215, [[10, 95, 90, 25]], "infinitely many"]].flatMap(([x, L, t]) => [...L.map((l, i) => fig.P.line(x + l[0], l[1], x + l[2], l[3], { c: i + 1, w: 2.6 })), ...(t[0] === "i" ? [fig.P.line(x + 10, 98, x + 90, 28, { c: 2, w: 2, dash: true })] : []), ...(t === "one" ? [fig.P.dot(x + 48, 60, "", { c: 3 })] : []), fig.P.text(x + 52, 122, t, { size: 12 })])),
        figcap: R`Two lines in the plane meet once, never, or everywhere. Larger systems have the same three outcomes.`,
      },
      qs: [
        (r) => {
          let A, x, b;
          do { A = rnd(r, 3, 3, 3); x = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; A[0][0] = 1; } while (f.det(A) === 0 || Math.abs(f.det(A)) > 12 || A.some((q) => q.filter((t) => t === 0).length > 1) || x.every((t) => t === 0));
          b = mv(A, x);
          const e1 = A[1].map((a, j) => a - A[1][0] * A[0][j]), e2 = A[2].map((a, j) => a - A[2][0] * A[0][j]), c1 = b[1] - A[1][0] * b[0], c2 = b[2] - A[2][0] * b[0];
          return {
            q: R`Solve $$${sys(A, b, xyz)}$$`, a: x, labels: xyz, v: (() => { const D = f.det(A); return [0, 1, 2].map((j) => f.det(A.map((q, i) => q.map((t, k) => (k === j ? b[i] : t)))) / D); })(),
            hint: R`Use the first equation, which starts with $x$, to remove $x$ from the other two.`,
            why: [R`Subtract $${A[1][0]}$ times row 1 from row 2, and $${A[2][0]}$ times row 1 from row 3: $\;${f.lc(e1, xyz)}=${c1}$ and $${f.lc(e2, xyz)}=${c2}$.`, R`Those two equations in $y,z$ give $y=${x[1]}$, $z=${x[2]}$.`, R`Back in row 1: $x=${x[0]}$. Check in the third equation: the left side is $${mv(A, x)[2]}$.`],
          };
        },
        (r) => {
          let Q, A, L;
          do { const a = r.nz(-3, 3), b = r.int(-3, 3), c = r.int(-4, 4), d = r.int(-4, 4); Q = r.bool() ? [[1, 0, a, c], [0, 1, b, d], [0, 0, 0, 0]] : [[1, a, 0, c], [0, 0, 1, d], [0, 0, 0, 0]]; L = uni(r, 3, 3); A = mul(L, Q); } while (big(A) > 12 || A.some((q) => q.every((t) => t === 0)) || A[0][0] === 0);
          const p = rref(A).piv;
          return {
            q: R`Find the reduced row echelon form of $${M2(A)}$.`, mat: Q, v: rref(A).M.flat().map(Number),
            hint: R`Make the first pivot $1$ and clear its column. Then find the next column that can have a pivot.`,
            why: [R`Clearing column 1 and then column ${p[1] + 1} leaves pivots in columns ${p.map((x) => x + 1).join(" and ")}.`, R`The third row becomes zero: it was a combination of the other two.`, R`Scale the pivots to $1$ and clear above them: $${M2(Q)}$.`],
          };
        },
        (r) => {
          const p = r.nz(-4, 4), q = r.nz(-4, 4), s = r.nz(-5, 5), t = r.nz(-5, 5), m = r.nz(-3, 3), A = [[1, 0, p], [0, 1, q]], c = r.nz(-2, 2), B = [A[0].map((x, i) => x + c * A[1][i]), A[1].map((x, i) => x + m * (A[0][i] + c * A[1][i]))], b0 = s + c * t, b = [b0, t + m * b0];
          return {
            q: R`Solve in terms of $z=t$: $$${sys(B, b, xyz)}$$`, a: [`${s}-${f.par(p)}*t`, `${t}-${f.par(q)}*t`], labels: ["x", "y"], show: R`$x=${f.lc([s, -p], ["", "t"])}$, $y=${f.lc([t, -q], ["", "t"])}$`,
            v: [0, 2].every((z) => { const X = [s - p * z, t - q * z, z]; return near(dot(B[0], X), b[0]) && near(dot(B[1], X), b[1]); }),
            hint: R`Eliminate $x$ from one equation, then $y$ from the other.`,
            why: [R`$R_2${m > 0 ? "-" : "+"}${f.co(Math.abs(m))}R_1$: $\;y${st(q, "z")}=${t}$.`, R`Use it to remove $y$ from row 1: $\;x${st(p, "z")}=${s}$.`, R`With $z=t$: $x=${f.lc([s, -p], ["", "t"])}$, $y=${f.lc([t, -q], ["", "t"])}$. The solutions form a line with direction $${row([-p, -q, 1])}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 6), a = r.int(1, 3), b = r.nz(-3, 3), d = r.int(1, 9), s = r.pick([1, -1]);
          return {
            lv: 2, q: R`For which $k$ does this system have no solution, and for which infinitely many? $$\begin{aligned}x${st(a, "y")}+z&=${d}\\x${st(a + 1, "y")}${b === -1 ? "" : st(1 + b, "z")}&=${d + 1}\\2x${st(2 * a, "y")}+(k^2${f.sg(2 - c * c)})z&=k${f.sg(2 * d - s * c)}\end{aligned}$$`.replace("(k^2 + 0)", "k^2"), a: [-s * c, s * c], labels: [R`k_{\text{none}}`, R`k_{\infty}`],
            v: [-s * c, s * c].every((k, i) => { const A = [[1, a, 1], [1, a + 1, 1 + b], [2, 2 * a, k * k - c * c + 2]], bb = [d, d + 1, k + 2 * d - s * c]; return rank(A) === 2 && rank(A.map((q, j) => [...q, bb[j]])) === (i ? 2 : 3); }),
            hint: R`Reduce. The third row becomes (something with $k$)$\,z=$ (something with $k$).`,
            why: [R`$R_3-2R_1$: $(k^2-${c * c})z=k${f.sg(-s * c)}$. The first two rows always give pivots for $x$ and $y$.`, R`If $k^2\ne${c * c}$ there is exactly one solution.`, R`$k=${s * c}$: the row reads $0=0$, so $z$ is free: infinitely many.`, R`$k=${-s * c}$: the row reads $0=${-2 * s * c}$: no solution.`],
          };
        },
        (r) => {
          let A, p, q, r3;
          do { A = rnd(r, 2, 2, 4); p = r.nz(-3, 3); q = r.nz(-3, 3); r3 = A[0].map((x, j) => p * x + q * A[1][j]); } while (f.det(A) === 0 || A.flat().includes(0) || r3.includes(0));
          const B = [...A, r3], an = `${p}b_1+${q}b_2`;
          return {
            lv: 2, q: R`$${M2(B)}\mathbf x=\begin{pmatrix}b_1\\b_2\\b_3\end{pmatrix}$ has a solution only for some right sides. What must $b_3$ equal, in terms of $b_1,b_2$?`, a: an, v: [[1, 2], [-1, 3]].every(([b1, b2]) => rank(B.map((x, i) => [...x, [b1, b2, p * b1 + q * b2][i]])) === 2 && rank(B.map((x, i) => [...x, [b1, b2, p * b1 + q * b2 + 1][i]])) === 3),
            hint: R`Find the relation between the rows of the matrix.`,
            why: [R`The first two rows are independent, and $R_3=${f.lc([p, q], ["R_1", "R_2"])}$.`, R`Doing $R_3-(${f.lc([p, q], ["R_1", "R_2"])})$ gives $0=b_3-(${f.lc([p, q], ["b_1", "b_2"])})$.`, R`So it's consistent exactly when $b_3=${f.lc([p, q], ["b_1", "b_2"])}$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.int(-4, 4), c = r.int(-5, 5), X = r.sample([-2, -1, 0, 1, 2, 3], 3).sort((x, y) => x - y), Y = X.map((x) => a * x * x + b * x + c), A = `${a}x^2+${b}x+${c}`;
          return {
            lv: 2, q: R`Find the polynomial of degree at most $2$ through $(${X[0]},${Y[0]})$, $(${X[1]},${Y[1]})$, $(${X[2]},${Y[2]})$.`, a: A, v: X.every((x, i) => near(V(A, { x }), Y[i])),
            hint: R`Each point gives one linear equation in the coefficients of $ax^2+bx+c$.`,
            why: [R`System: ${X.map((x, i) => `$${x === 0 ? "" : f.lc([x * x, x], ["a", "b"]) + "+"}c=${Y[i]}$`).join(", ")}.`, R`Subtracting equations removes $c$. Solving gives $a=${a}$, $b=${b}$, $c=${c}$.`, R`$p(x)=${T(A)}$. The three $x$-values differ, so the solution is unique.`],
          };
        },
        (r) => {
          const m = r.int(3, 6), n = m + r.int(1, 3), k = r.int(2, m - 1), P = [
            [R`A consistent system $A\mathbf x=\mathbf b$ has $A$ of size $${m}\times${n}$ and rank $${k}$. How many free variables does it have?`, n - k, R`Free variables $=$ columns $-$ pivots $=${n}-${k}=${n - k}$.`, R`The number of equations, $${m}$, doesn't matter once the rank is known.`],
            [R`$A$ is $${n}\times${m}$ and $A\mathbf x=\mathbf0$ has a $${m - k}$-parameter family of solutions. What is the rank of $A$?`, k, R`The rank is the number of pivots: columns $-$ free variables $=${m}-${m - k}=${k}$.`, R`$${m}$ is the number of columns (unknowns), not $${n}$.`],
            [R`$A$ is $${m}\times${n}$ and $A\mathbf x=\mathbf b$ has a solution for **every** $\mathbf b\in\R^{${m}}$. What is the rank of $A$?`, m, R`If any row of the echelon form were zero, some $\mathbf b$ would give $0=1$.`, R`So every one of the $${m}$ rows has a pivot: rank $${m}$.`],
          ], x = r.pick(P);
          return { lv: 2, q: x[0], a: x[1], hint: R`Pivots plus free variables equals the number of columns.`, why: [x[2], x[3]] };
        },
        {
          lv: 3, q: R`$A$ is an $m\times n$ real matrix. Which statements are always true?`,
          multi: [[R`If $m<n$, then $A\mathbf x=\mathbf0$ has a nonzero solution`, true], [R`If $m<n$, then $A\mathbf x=\mathbf b$ is consistent for every $\mathbf b$`, false], [R`If $A\mathbf x=\mathbf b$ has two different solutions, it has infinitely many`, true], [R`If $A\mathbf x=\mathbf0$ has only $\mathbf x=\mathbf0$, then $A\mathbf x=\mathbf b$ has at most one solution`, true], [R`If $m=n$ and $A\mathbf x=\mathbf b$ has a solution for one $\mathbf b$, it does for all`, false]],
          hint: R`If $\mathbf x_1,\mathbf x_2$ both solve $A\mathbf x=\mathbf b$, what does $\mathbf x_1-\mathbf x_2$ solve?`,
          why: [R`At most $m$ pivots among $n>m$ columns leaves a free variable. But a zero matrix shows that $A\mathbf x=\mathbf b$ can still be inconsistent.`, R`If $\mathbf x_1\ne\mathbf x_2$ are solutions, so is $\mathbf x_1+t(\mathbf x_1-\mathbf x_2)$ for every $t$. If the homogeneous system has only $\mathbf0$, two solutions must be equal.`, R`$\mathbf b=\mathbf0$ always works, even for $A=0$, so being consistent for one $\mathbf b$ says nothing about the others.`],
        },
      ],
    },

    matrices: {
      guide: {
        ideas: [
          R`$(AB)_{ij}$ is row $i$ of $A$ dotted with column $j$ of $B$. The columns of $AB$ are $A$ times the columns of $B$.`,
          R`In general $AB\ne BA$. Associativity and distributivity still hold.`,
          R`$(AB)^T=B^TA^T$ and $(AB)^{-1}=B^{-1}A^{-1}$: the order reverses.`,
          R`$\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\dfrac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$ when $ad-bc\ne0$.`,
          R`For a **square** matrix these are equivalent: invertible, $A\mathbf x=\mathbf0$ only for $\mathbf x=\mathbf0$, rank $n$, $\det A\ne0$, a product of elementary matrices.`,
        ],
        approach: [
          R`Check sizes first: $(m\times n)(n\times p)$ gives $m\times p$.`,
          R`To invert a $3\times3$, row reduce $(A\,|\,I)$ to $(I\,|\,A^{-1})$, then multiply back to check one or two entries.`,
          R`Solve matrix equations by multiplying on the correct side. $AX=B$ gives $X=A^{-1}B$, but $XA=B$ gives $X=BA^{-1}$.`,
          R`For powers, compute $A^2,A^3$ and look for a pattern.`,
        ],
        ex: {
          q: R`Given $A^2-3A+I=0$, show $A$ is invertible and find $A^{-1}$.`,
          s: [R`Rearrange: $I=3A-A^2=A(3I-A)$.`, R`Also $(3I-A)A=I$. So $3I-A$ is the inverse.`],
          a: R`$A^{-1}=3I-A$`,
        },
        traps: [
          R`$(A+B)^2=A^2+AB+BA+B^2$. You can't merge $AB$ and $BA$.`,
          R`$AB=0$ doesn't force $A=0$ or $B=0$, and $AB=AC$ doesn't give $B=C$ unless $A$ is invertible.`,
          R`$(A+B)^{-1}$ is not $A^{-1}+B^{-1}$.`,
        ],
      },
      qs: [
        (r) => {
          const A = rnd(r, 2, 3, 4), B = rnd(r, 3, 2, 4), C = mul(A, B);
          return {
            q: R`Compute $AB$ for $A=${M2(A)}$ and $B=${M2(B)}$.`, mat: C, v: near(dot(mv(A, mv(B, [1, 10])), [1, 100]), dot(mv(C, [1, 10]), [1, 100])),
            hint: R`A $2\times3$ times a $3\times2$ is $2\times2$. Dot rows of $A$ with columns of $B$.`,
            why: [R`Top left: $${A[0].map((a, i) => `${f.par(a)}\\cdot${f.par(B[i][0])}`).join("+")}=${C[0][0]}$.`, R`Top right: $${A[0].map((a, i) => `${f.par(a)}\\cdot${f.par(B[i][1])}`).join("+")}=${C[0][1]}$.`, R`The second row of $A$ gives $${C[1][0]}$ and $${C[1][1]}$ in the same way.`],
          };
        },
        (r) => {
          let a, b, c, d, D;
          do { [a, b, c, d] = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)]; D = a * d - b * c; } while (D === 0 || Math.abs(D) > 9);
          return {
            q: R`Find the inverse of $A=${M2([[a, b], [c, d]])}$.`, mat: [[f.fr(d, D), f.fr(-b, D)], [f.fr(-c, D), f.fr(a, D)]], v: same(mul([[a, b], [c, d]], [[d / D, -b / D], [-c / D, a / D]]), I(2)),
            hint: R`Swap the diagonal, negate the rest, divide by $ad-bc$.`,
            why: [R`$ad-bc=${f.par(a)}\cdot${f.par(d)}-${f.par(b)}\cdot${f.par(c)}=${D}$.`, R`Swap and negate: $${M2([[d, -b], [-c, a]])}$.`, R`Divide every entry by $${D}$: $${M2([[f.frac(d, D), f.frac(-b, D)], [f.frac(-c, D), f.frac(a, D)]])}$.`],
          };
        },
        (r) => {
          const A = uni(r, 3, 4), B = adj(A);
          return {
            lv: 2, q: R`Find the inverse of $A=${M2(A)}$.`, mat: B, v: same(mul(A, B), I(3)) && same(mul(B, A), I(3)),
            hint: R`Row reduce $(A\,|\,I)$. Here $\det A=1$, so all entries come out whole.`,
            why: [R`$\det A=1$, so $A^{-1}$ is the adjugate: the transposed matrix of cofactors.`, R`Its first column is the cofactors of row 1 of $A$: $${f.vec(B.map((q) => q[0]))}$. Check: row 1 of $A$ times this is $${A[0].map((x, i) => `${f.par(x)}\\cdot${f.par(B[i][0])}`).join("+")}=1$.`, R`The other cofactors (or the row reduction) complete $A^{-1}=${M2(B)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), n = r.int(5, 20), z = r.int(0, 2), b = r.nz(-3, 3), c = r.nz(-3, 3);
          const C = [
            [[[1, a], [0, 1]], [[1, a * n], [0, 1]], [R`$A^2=${M2([[1, 2 * a], [0, 1]])}$ and $A^3=${M2([[1, 3 * a], [0, 1]])}$: each factor adds $${a}$ to the corner.`, R`So $A^{${n}}$ has corner $${n}\cdot${f.par(a)}=${n * a}$.`]],
            [[[0, -1], [1, 0]], [[[1, 0], [0, 1]], [[0, -1], [1, 0]], [[-1, 0], [0, -1]], [[0, 1], [-1, 0]]][n % 4], [R`$A$ rotates the plane by $90^\circ$, so $A^2=-I$ and $A^4=I$.`, R`$${n}=4\cdot${Math.floor(n / 4)}+${n % 4}$, so $A^{${n}}=${["I", "A", "A^2=-I", "A^3=-A"][n % 4]}$.`]],
            [[[0, b, a], [0, 0, c], [0, 0, 0]], [[0, 0, 0], [0, 0, 0], [0, 0, 0]], [R`$A^2=${M2([[0, 0, b * c], [0, 0, 0], [0, 0, 0]])}$: the nonzero entries move up one diagonal.`, R`$A^3=0$, and then every higher power is $0$ too.`]],
          ][z];
          return { q: R`Let $A=${M2(C[0])}$. Find $A^{${n}}$.`, mat: C[1], v: (() => { let M = C[0]; for (let i = 1; i < n; i++) M = mul(M, C[0]); return M.flat(); })(), hint: R`Work out $A^2$, $A^3$, $A^4$ and look for the pattern.`, why: C[2] };
        },
        (r) => {
          const L = [[1, 0, 0], [r.nz(-3, 3), 1, 0], [r.nz(-3, 3), r.nz(-3, 3), 1]], U = [[r.pick([1, 2, 3, -1, -2]), r.int(-3, 3), r.int(-3, 3)], [0, r.pick([1, 2, 3, -1, -2]), r.nz(-3, 3)], [0, 0, r.pick([1, 2, 3, -1])]], A = mul(L, U), B2 = A[2].map((x, j) => x - L[2][0] * U[0][j]);
          return {
            lv: 2, q: R`Write $A=${M2(A)}$ as $LU$, with $1$s on the diagonal of $L$. Find the entries $\ell_{21},\ell_{31},\ell_{32}$ of $L$ and $u_{33}$.`, a: [L[1][0], L[2][0], L[2][1], U[2][2]], labels: [R`\ell_{21}`, R`\ell_{31}`, R`\ell_{32}`, "u_{33}"], v: [A[1][0] / A[0][0], A[2][0] / A[0][0], B2[1] / (A[1][1] - (A[1][0] / A[0][0]) * A[0][1]), f.det(A) / (A[0][0] * A[1][1] - A[0][1] * A[1][0])],
            hint: R`Eliminate below the diagonal without swapping rows. The multipliers you subtract are the entries of $L$.`,
            why: [R`$\ell_{21}=\frac{${A[1][0]}}{${A[0][0]}}=${L[1][0]}$ and $\ell_{31}=\frac{${A[2][0]}}{${A[0][0]}}=${L[2][0]}$. After subtracting, rows 2 and 3 are $${row(U[1])}$ and $${row(B2)}$.`, R`$\ell_{32}=\frac{${B2[1]}}{${U[1][1]}}=${L[2][1]}$.`, R`What's left is $U=${M2(U)}$, so $u_{33}=${U[2][2]}$.`],
          };
        },
        (r) => {
          let p, q;
          do { p = r.nz(-6, 6); q = r.nz(-5, 5); } while (p * p === 4 * q);
          const C = [[0, -q], [1, p]], B = adj(C).map((w) => w.map((x) => x / q));
          return {
            lv: 2, q: R`An $n\times n$ matrix satisfies $A^2${st(-p, "A")}${st(q, "I")}=0$. Then $A^{-1}=\alpha A+\beta I$. Find $\alpha$ and $\beta$.`, a: [f.fr(-1, q), f.fr(p, q)], labels: [R`\alpha`, R`\beta`], v: same(B, C.map((w, i) => w.map((x, j) => (-x + (i === j ? p : 0)) / q))),
            hint: R`Move the $I$ term to the other side and factor out $A$.`,
            why: [R`$A^2${st(-p, "A")}=${f.co(-q)}I$, so $A(A${st(-p, "I")})=${f.co(-q)}I$.`, R`Divide by $${-q}$: $A\cdot\frac{A${st(-p, "I")}}{${-q}}=I$.`, R`So $\alpha=${f.frac(-1, q)}$ and $\beta=${f.frac(p, q)}$.`],
          };
        },
        (r) => {
          const P = [[R`$(AB)^T=B^TA^T$`, true, 0], [R`$(AB)^{-1}=B^{-1}A^{-1}$`, true, 0], [R`$(A^T)^{-1}=(A^{-1})^T$`, true, 0], [R`$A(A+B)^{-1}B=B(A+B)^{-1}A$ if $A+B$ is invertible`, true, 1], [R`$\tr(AB)=\tr(BA)$`, true, 0], [R`$(A+B)(A-B)=A^2-B^2$`, false, 0], [R`$(AB)^2=A^2B^2$`, false, 0], [R`$(A+B)^{-1}=A^{-1}+B^{-1}$ if $A+B$ is invertible`, false, 0], [R`If $A,B$ are symmetric, so is $AB$`, false, 0], [R`$\tr(AB)=\tr(A)\tr(B)$`, false, 0]];
          const why = { 0: R`Transposes and inverses reverse the order of a product.`, 3: R`Write $S=A+B$. $AS^{-1}B=(S-B)S^{-1}B=B-BS^{-1}B$, and $BS^{-1}A=BS^{-1}(S-B)$ is the same.`, 4: R`$\tr(AB)=\sum_{i,j}a_{ij}b_{ji}$, which is symmetric in $A$ and $B$.`, 5: R`$(A+B)(A-B)=A^2-AB+BA-B^2$. The middle terms cancel only if $AB=BA$.`, 6: R`$(AB)^2=ABAB$, and the middle $BA$ can't be swapped.`, 7: R`Inverses don't add. Already for numbers, $\frac1{1+1}\ne1+1$.`, 8: R`$(AB)^T=BA$, which equals $AB$ only if they commute.`, 9: R`With $A=B=I_2$: $\tr(AB)=2$ but $\tr A\,\tr B=4$.` };
          const idx = [...r.sample([0, 1, 2, 3, 4], 2), ...r.sample([5, 6, 7, 8, 9], 2)];
          return { lv: 2, q: R`$A$ and $B$ are invertible $n\times n$ matrices. Which identities always hold?`, multi: idx.map((i) => [P[i][0], P[i][1]]), hint: R`Test suspicious ones with small $2\times2$ matrices, or with $n=1$.`, why: [...new Set(idx.map((i) => why[i === 1 || i === 2 ? 0 : i]))] };
        },
        {
          lv: 3, q: R`Where does this fail? Claim: if $A^2=I$ for a real $n\times n$ matrix, then $A=I$ or $A=-I$.`, keep: true, ans: 2,
          mc: [R`$A^2-I=0$`, R`$(A-I)(A+I)=A^2+A-A-I=0$`, R`A product is zero, so $A-I=0$ or $A+I=0$`, R`Hence $A=I$ or $A=-I$`],
          hint: R`Try $A=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$.`,
          why: [R`The factoring is fine, because $A$ commutes with $I$.`, R`But two nonzero matrices can multiply to $0$. For $A=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$, $A-I$ and $A+I$ are both nonzero and their product is $0$.`, R`Every reflection satisfies $A^2=I$.`],
        },
        {
          lv: 3, q: R`Let $A,B$ be $n\times n$ matrices with $I-AB$ invertible. Prove that $I-BA$ is invertible.`,
          hint: R`Guess the inverse from the geometric series: $I+BA+BABA+\cdots=I+B(I+AB+\cdots)A$.`,
          proof: {
            model: [R`Let $C=(I-AB)^{-1}$. We claim $D=I+BCA$ is the inverse of $I-BA$.`, R`Compute $(I-BA)(I+BCA)=I-BA+BCA-BABCA=I-BA+B(I-AB)CA$.`, R`Since $(I-AB)C=I$, the last term is $BA$, so the product is $I-BA+BA=I$.`, R`For square matrices a one-sided inverse is a two-sided inverse, so $I-BA$ is invertible. (Directly: $(I+BCA)(I-BA)=I-BA+BC(I-AB)A=I$.)`, R`**Another way:** if $(I-BA)\mathbf x=\mathbf0$ then $\mathbf x=BA\mathbf x$. Put $\mathbf y=A\mathbf x$. Then $AB\mathbf y=A\mathbf x=\mathbf y$, so $(I-AB)\mathbf y=\mathbf0$, $\mathbf y=\mathbf0$, and $\mathbf x=B\mathbf y=\mathbf0$.`],
            rubric: [R`Produces a candidate inverse, or shows the kernel is $\{\mathbf0\}$`, R`Correct algebra that keeps the order of $A$ and $B$`, R`Uses $(I-AB)C=I$ (or injectivity of $I-AB$) at the right moment`, R`Mentions why one side, or trivial kernel, is enough for square matrices`],
          },
        },
      ],
    },

    det: {
      guide: {
        ideas: [
          R`$\det A\ne0$ exactly when $A$ is invertible. $|\det A|$ is the factor by which $A$ scales area or volume.`,
          R`Row operations: a swap changes the sign, scaling a row scales $\det$, adding a multiple of one row to another changes nothing.`,
          R`$\det(AB)=\det A\det B$, $\;\det A^T=\det A$, $\;\det A^{-1}=\frac1{\det A}$, $\;\det(cA)=c^n\det A$.`,
          R`Triangular matrices: multiply the diagonal. Cofactor expansion works along any row or column, with signs in a checkerboard starting with $+$.`,
          R`**Cramer:** if $\det A\ne0$, $x_j=\dfrac{\det A_j(\mathbf b)}{\det A}$, where column $j$ is replaced by $\mathbf b$.`,
        ],
        approach: [
          R`$3\times3$: expand along the row or column with the most zeros. Make zeros first if there are none.`,
          R`Larger: row reduce to triangular form, keeping track of swaps and scalings.`,
          R`For abstract questions use only the rules, and don't forget the power $n$ in $\det(cA)$.`,
          R`For patterned matrices: subtract neighbouring rows, add all rows to one, or find a recursion in $n$.`,
        ],
        ex: {
          q: R`$A$ is $3\times3$ with $\det A=2$. Find $\det(3A^{-1}A^T\!A)$.`,
          s: [R`$\det(3A^{-1}A^TA)=3^3\cdot\det A^{-1}\det A^T\det A$.`, R`$=27\cdot\frac12\cdot2\cdot2$.`],
          a: R`$54$`,
        },
        traps: [
          R`$\det(A+B)\ne\det A+\det B$.`,
          R`$\det(2A)=2^n\det A$, not $2\det A$.`,
          R`Replacing $R_1$ by $2R_1+R_2$ does change the determinant: it doubles it.`,
        ],
        fig: fig.lintrans([[2, 1], [1, 2]]),
        figcap: R`$\begin{pmatrix}2&1\\1&2\end{pmatrix}$ sends the unit square (area $1$) to a parallelogram of area $\det=3$.`,
      },
      qs: [
        (r) => {
          let A, D;
          do { A = rnd(r, 3, 3, 4); D = f.det(A); } while (D === 0 || A.flat().filter((x) => x === 0).length > 2);
          const m = [A[1][1] * A[2][2] - A[1][2] * A[2][1], A[1][0] * A[2][2] - A[1][2] * A[2][0], A[1][0] * A[2][1] - A[1][1] * A[2][0]];
          return {
            q: R`Compute $\det${M2(A)}$.`, a: D, v: A[0][0] * A[1][1] * A[2][2] + A[0][1] * A[1][2] * A[2][0] + A[0][2] * A[1][0] * A[2][1] - A[0][2] * A[1][1] * A[2][0] - A[0][0] * A[1][2] * A[2][1] - A[0][1] * A[1][0] * A[2][2],
            hint: R`Expand along the first row, with signs $+,-,+$.`,
            why: [R`The $2\times2$ minors for the first row are $${m[0]}$, $${m[1]}$ and $${m[2]}$.`, R`$\det=${f.par(A[0][0])}\cdot${f.par(m[0])}-${f.par(A[0][1])}\cdot${f.par(m[1])}+${f.par(A[0][2])}\cdot${f.par(m[2])}$.`, R`$=${A[0][0] * m[0]}${f.sg(-A[0][1] * m[1])}${f.sg(A[0][2] * m[2])}=${D}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), a = r.pick([-3, -2, 2, 3, 4, 5]), b = r.pick([-4, -3, -2, 2, 3]), c = r.pick([2, 3, -2]), z = r.int(0, 2);
          const C = [[R`\det(${c}AB^{-1})`, c ** n * a, b, R`$${f.par(c)}^{${n}}\cdot\det A\cdot\frac1{\det B}=${c ** n}\cdot\frac{${a}}{${b}}$.`], [R`\det(${c}A^2B^T)`, c ** n * a * a * b, 1, R`$${f.par(c)}^{${n}}\cdot(\det A)^2\cdot\det B=${c ** n}\cdot${a * a}\cdot${f.par(b)}$.`], [R`\det(A^{-1}(${c}B)A)`, c ** n * b, 1, R`The factors $\det A^{-1}$ and $\det A$ cancel, leaving $\det(${c}B)=${f.par(c)}^{${n}}\cdot${f.par(b)}$.`]][z];
          const A = I(n), B = I(n); A[0][0] = a; A[0][1] = 2; B[n - 1][n - 1] = b; B[1][0] = 3;
          const Ai = I(n); Ai[0][0] = 1 / a; Ai[0][1] = -2 / a;
          return {
            q: R`$A$ and $B$ are $${n}\times${n}$ with $\det A=${a}$, $\det B=${b}$. Find $${C[0]}$.`, a: f.fr(C[1], C[2]), v: (() => { const s = (M) => M.map((q) => q.map((x) => c * x)), Bi = adj(B).map((q) => q.map((x) => x / f.det(B))); return f.det([() => s(mul(A, Bi)), () => s(mul(mul(A, A), tr(B))), () => mul(mul(Ai, s(B)), A)][z]()); })(),
            hint: R`Use $\det(cM)=c^n\det M$ with $n=${n}$.`,
            why: [R`A factor $${c}$ multiplies every one of the $${n}$ rows, giving $${f.par(c)}^{${n}}=${c ** n}$.`, C[3], R`$=${f.frac(C[1], C[2])}$.`],
          };
        },
        (r) => {
          const d = r.pick([-5, -4, -3, 2, 3, 4, 5, 6]), p = r.pick([2, 3, -2, 4]), q = r.nz(-5, 5), z = r.int(0, 2);
          const C = [
            [[[0, 1, 0], [p, 0, 0], [q, 0, 1]], [R`Swap rows 1 and 2: sign changes.`, R`The row $${p}\mathbf a$ has a factor $${p}$.`, R`Adding $${q}\mathbf a$ to $\mathbf c$ changes nothing.`], -p],
            [[[1, 0, q], [0, p, 0], [0, 0, -1]], [R`Adding $${q}\mathbf c$ to $\mathbf a$ changes nothing.`, R`$${p}\mathbf b$ gives a factor $${p}$.`, R`$-\mathbf c$ gives a factor $-1$.`], -p],
            [[[p, 1, 0], [0, 1, q], [0, 0, 1]], [R`Subtract $${q}\mathbf c$ from row 2, then row 2 from row 1: no change. The rows are now $${p}\mathbf a,\mathbf b,\mathbf c$.`, R`$${p}\mathbf a$ gives a factor $${p}$.`], p],
          ][z], rows = C[0].map((x) => f.lc(x, ["\\mathbf a", "\\mathbf b", "\\mathbf c"]));
          return {
            q: R`A $3\times3$ matrix with rows $\mathbf a,\mathbf b,\mathbf c$ has determinant $${d}$. Find the determinant of the matrix with rows $${rows.join(",\\;\\;")}$.`, a: C[2] * d, v: f.det(mul(C[0], [[d, 1, 2], [0, 1, 5], [0, 0, 1]])),
            hint: R`Undo the changes one row operation at a time.`, why: [...C[1], R`Total: $${f.par(C[2])}\cdot${f.par(d)}=${C[2] * d}$.`],
          };
        },
        (r) => {
          const p = r.int(-4, 3), q = p + r.int(1, 5), b = r.nz(-3, 3), s = p + q, m = p * q;
          const c = r.pick([1, 2, 3]), e = r.nz(-4, 4), A = (k) => [[k, 1, e], [-m, k - s, b], [0, 0, c]];
          return {
            lv: 2, q: R`For which $k$ is $${M2([["k", 1, e], [-m, s === 0 ? "k" : `k${f.sg(-s)}`, b], [0, 0, c]])}$ **not** invertible?`, set: [p, q], v: near(f.det(A(p)), 0) && near(f.det(A(q)), 0) && !near(f.det(A(q + 1)), 0),
            hint: R`Expand along the last row and set the determinant equal to $0$.`,
            why: [R`The last row has one nonzero entry, so $\det=${c === 1 ? "" : c}\left[k(${s === 0 ? "k" : `k${f.sg(-s)}`})${f.sg(m)}\right]$.`, R`$${f.poly([1, -s, m], "k")}=(${f.poly([1, -p], "k")})(${f.poly([1, -q], "k")})$.`, R`It's $0$ at $k=${p}$ and $k=${q}$.`],
          };
        },
        (r) => {
          let A, D;
          do { A = rnd(r, 2, 2, 3); D = f.det(A); } while (D === 0 || Math.abs(D) === 1 || Math.abs(D) > 10);
          const [nm, ar] = r.pick([["a disk of area $3\\pi$", "3*pi"], ["a triangle of area $5$", 5], ["a region of area $4$", 4], ["a disk of radius $2$", "4*pi"], ["a region of area $\\frac12$", "1/2"]]), k = V(ar), n = Math.abs(D), A0 = String(ar).includes("pi") ? `${parseInt(ar) * n}*pi` : ar === "1/2" ? f.fr(n, 2) : ar * n;
          return {
            q: R`$T(\mathbf x)=${M2(A)}\mathbf x$ is applied to ${nm}. What is the area of the image?`, a: A0, v: (() => { const P = [[0, 0], [1, 0], [1, 1], [0, 1]].map((x) => mv(A, x)); return (k * Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % 4]; return s + p[0] * q[1] - p[1] * q[0]; }, 0))) / 2; })(),
            fig: fig.lintrans(A), hint: R`Every area is multiplied by $|\det|$.`,
            why: [R`$\det=${f.par(A[0][0])}\cdot${f.par(A[1][1])}-${f.par(A[0][1])}\cdot${f.par(A[1][0])}=${D}$.`, R`Areas are multiplied by $|${D}|=${n}$, whatever the shape.${D < 0 ? " The negative sign only says the orientation flips." : ""}`, R`New area: $${n}\cdot${T(ar)}=${T(A0)}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 6), b = r.pick([1, 2, -1, 3]), a = b + r.pick([1, 2, -1, -2, 3]), k = a + (n - 1) * b, D = (a - b) ** (n - 1) * k;
          return {
            lv: 3, q: R`Find the determinant of the $${n}\times${n}$ matrix with $${a}$ in every diagonal entry and $${b}$ everywhere else.`, a: D, v: f.det(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? a : b)))),
            hint: R`Add all the other rows to the first row. What do you notice?`,
            why: [R`Adding all rows to row 1 makes every entry of it $${a}+${n - 1}\cdot${f.par(b)}=${k}$.`, k === 0 ? R`Row 1 is now zero, so the determinant is $0$.` : R`Factor out $${k}$, leaving a row of $1$s. Subtract $${b}$ times it from each other row.`, ...(k === 0 ? [] : [R`The result is triangular with diagonal $1,${a - b},\dots,${a - b}$ (with $${n - 1}$ copies).`, R`$\det=${k}\cdot${f.par(a - b)}^{${n - 1}}=${D}$.`])],
          };
        },
        (r) => {
          let A, x, b, D;
          do { A = rnd(r, 3, 3, 3); D = f.det(A); x = [r.int(-3, 3), r.nz(-4, 4), r.int(-3, 3)]; } while (D === 0 || Math.abs(D) > 15 || A.some((q) => q.filter((t) => t === 0).length > 1));
          b = mv(A, x);
          const B = A.map((q, i) => [q[0], b[i], q[2]]);
          return {
            lv: 2, q: R`Use Cramer's rule to find only $y$: $$${sys(A, b, xyz)}$$`, a: [f.det(B), D, x[1]], labels: [R`\det A_2`, R`\det A`, "y"], v: near(f.det(tr(B)) / f.det(tr(A)), x[1]) && same([mv(A, x)], [b]),
            hint: R`$y=\frac{\det A_2}{\det A}$, where $A_2$ is $A$ with its second column replaced by the right side.`,
            why: [R`$\det A=\det${M2(A)}=${D}$.`, R`$\det A_2=\det${M2(B)}=${f.det(B)}$.`, R`$y=\frac{${f.det(B)}}{${D}}=${x[1]}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.pick([1, 2, 3, -4, -5]), s = a + b, p = a * b, n = r.int(4, 5), D = [1, s];
          for (let i = 2; i <= n; i++) D.push(s * D[i - 1] - p * D[i - 2]);
          return {
            lv: 3, q: R`$D_n$ is the determinant of the $n\times n$ matrix with $${s}$ on the diagonal, $1$ just above it, $${p}$ just below it, and $0$ elsewhere. Find $D_${n}$.`, a: D[n], v: f.det(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? s : j === i + 1 ? 1 : j === i - 1 ? p : 0)))),
            hint: R`Expand along the first row to get a recursion for $D_n$.`,
            why: [R`Expanding twice gives $D_n=${s}D_{n-1}-${f.par(p)}D_{n-2}$.`, R`$D_1=${s}$ and $D_2=${s}^2-${f.par(p)}=${D[2]}$.`.replace(`=${s}^2`, `=${f.par(s)}^2`), R`${Array.from({ length: n - 2 }, (_, i) => `$D_${i + 3}=${f.par(s)}\\cdot${f.par(D[i + 2])}-${f.par(p)}\\cdot${f.par(D[i + 1])}=${D[i + 3]}$`).join(", ")}.`],
          };
        },
        {
          lv: 3, q: R`A real $n\times n$ matrix is **skew-symmetric** if $A^T=-A$. Prove that if $n$ is odd, a skew-symmetric matrix is not invertible. Then give an invertible skew-symmetric matrix for $n=2$.`,
          hint: R`Take determinants of both sides of $A^T=-A$.`,
          proof: {
            model: [R`Take determinants: $\det(A^T)=\det(-A)$.`, R`The left side is $\det A$. On the right, $-A=(-1)A$ multiplies each of the $n$ rows by $-1$, so $\det(-A)=(-1)^n\det A$.`, R`If $n$ is odd this reads $\det A=-\det A$, so $2\det A=0$ and $\det A=0$. Hence $A$ is not invertible.`, R`For $n=2$ take $A=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$, which is skew-symmetric with $\det A=1$.`],
            rubric: [R`Uses $\det A^T=\det A$`, R`Uses $\det(-A)=(-1)^n\det A$, with the power $n$`, R`Concludes $\det A=0$, hence not invertible`, R`Gives a correct $2\times2$ example`],
          },
        },
      ],
    },

    spaces: {
      guide: {
        ideas: [
          R`A subset $W$ is a **subspace** if $\mathbf0\in W$ and it's closed under addition and scalar multiplication.`,
          R`$\mathbf v_1,\dots,\mathbf v_k$ are **independent** if $c_1\mathbf v_1+\cdots+c_k\mathbf v_k=\mathbf0$ forces all $c_i=0$. A **basis** is an independent spanning set. Its size is the dimension.`,
          R`In an $n$-dimensional space, $n$ independent vectors already span, and $n$ spanning vectors are already independent.`,
          R`For a matrix: $\dim\operatorname{Col}A=\dim\operatorname{Row}A=\rank A$ and $\dim\operatorname{Null}A=(\text{columns})-\rank A$.`,
          R`$\dim(U+W)=\dim U+\dim W-\dim(U\cap W)$.`,
        ],
        approach: [
          R`Subspace test: is $\mathbf0$ in it? Then look for nonlinear conditions ($\ge$, products, squares), which usually break closure.`,
          R`Independence in $\R^n$: put the vectors in a matrix and row reduce. A pivot in every column means independent.`,
          R`Column space basis: the columns of the **original** matrix where the pivots are. Row space: nonzero rows of the echelon form. Null space: one vector per free variable.`,
          R`For polynomials or matrices, write coordinates in a standard basis and work with columns of numbers.`,
        ],
        ex: {
          q: R`Find the dimension of $W=\{p\in P_3: p(1)=0\}$, where $P_3$ is polynomials of degree $\le3$.`,
          s: [R`$\dim P_3=4$.`, R`$p(1)=a+b+c+d=0$ is one nonzero linear condition, which removes one dimension.`, R`A basis is $(x-1),(x-1)x,(x-1)x^2$.`],
          a: R`$3$`,
        },
        traps: [
          R`Taking columns of the **reduced** matrix as a basis of $\operatorname{Col}A$. Row operations change the column space.`,
          R`The union of two subspaces is usually not a subspace.`,
          R`Pairwise independent doesn't mean independent: $(1,0),(0,1),(1,1)$.`,
        ],
        fig: fig.plot({ x: [-3, 3], y: [-2.4, 2.4], equal: true, w: 300, segs: [[-3, -1.5, 3, 1.5, { c: 1, w: 2.4 }], [-3, -0.5, 3, 2.5, { c: 2, w: 2.4, dash: true }]], pts: [[0, 0, "", { c: 1 }]], labels: [[2.3, 0.75, "subspace", { c: 1 }], [-1.7, 1, "not a subspace", { c: 2 }]] }),
        figcap: R`A line through the origin is a subspace of $\R^2$. A line that misses the origin isn't.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 5), P = [
            [R`$\{(x,y,z):x+${k}y-z=0\}$`, true, R`A homogeneous linear equation always gives a subspace.`], [R`$\{p\in P_3:p(${k})=0\}$`, true, R`If $p(${k})=q(${k})=0$, then $(p+q)(${k})=0$ and $(cp)(${k})=0$.`], [R`$\{A\in M_n(\R):\tr A=0\}$`, true, R`Trace is linear, so trace $0$ is preserved.`], [R`$\{f\in C(\R):f(-x)=f(x)\}$`, true, R`Sums and multiples of even functions are even.`], [R`$\{A\in M_n(\R):A^T=-A\}$`, true, R`Skew-symmetry is preserved by sums and multiples.`],
            [R`$\{(x,y,z):x+y+z=${k}\}$`, false, R`$x+y+z=${k}$ misses the zero vector.`], [R`$\{(x,y):xy\ge0\}$`, false, R`$(1,2)$ and $(-2,-1)$ satisfy $xy\ge0$, but their sum $(-1,1)$ doesn't.`], [R`$\{A\in M_n(\R):\det A=0\}$, $n\ge2$`, false, R`$\det$ isn't linear: two singular matrices can add up to $I$.`], [R`$\{p\in P_3:\deg p=3\}\cup\{0\}$`, false, R`$x^3$ and $-x^3+x$ have degree $3$, but their sum has degree $1$.`], [R`$\{(x,y,z):x^2=z^2\}$`, false, R`$(1,0,1)$ and $(1,0,-1)$ satisfy $x^2=z^2$, but their sum $(2,0,0)$ doesn't.`],
          ];
          const s = [...r.sample(P.slice(0, 5), 2), ...r.sample(P.slice(5), 2)];
          return { q: R`Which are subspaces of the space they sit in?`, multi: s.map((x) => [x[0], x[1]]), hint: R`Check $\mathbf0$, sums and scalar multiples.`, why: s.map((x) => x[2]) };
        },
        (r) => {
          let u, w, a, b, k, v;
          do { u = [1, r.nz(-3, 3), r.nz(-3, 3)]; w = [r.nz(-2, 2), r.int(-3, 3), r.nz(-3, 3)]; a = r.nz(-3, 3); b = r.nz(-3, 3); v = u.map((x, i) => a * x + b * w[i]); } while (u[0] * w[1] - u[1] * w[0] === 0 || v[0] === 0);
          k = v[2];
          return {
            q: R`For which $k$ are $${row(u)}$, $${row(w)}$, $${row([v[0], v[1], "k"])}$ linearly dependent?`, a: k, v: near(f.det([u, w, [v[0], v[1], k]]), 0) && !near(f.det([u, w, [v[0], v[1], k + 1]]), 0),
            hint: R`The third vector must be a combination of the first two. Use the first two coordinates to find which.`,
            why: [R`The first two vectors aren't multiples of each other, so the third must equal $\alpha${row(u)}+\beta${row(w)}$.`, R`The first two coordinates force $\alpha=${a}$, $\beta=${b}$.`, R`Third coordinate: $k=${a}\cdot${f.par(u[2])}+${f.par(b)}\cdot${f.par(w[2])}=${k}$.`],
          };
        },
        (r) => {
          let A, m, n, k;
          do { m = r.int(3, 4); n = r.int(4, 5); k = r.int(1, 3); A = mul(rnd(r, m, k, 2), rnd(r, k, n, 2)); } while (rank(A) !== k || big(A) > 9 || A.some((q) => q.every((x) => x === 0)) || tr(A).some((q) => q.every((x) => x === 0)));
          const E = rref(A), red = E.M.filter((q) => q.some((x) => x !== "0"));
          return {
            q: R`Let $A=${M2(A)}$. Find the rank of $A$, $\dim\operatorname{Null}A$ and $\dim\operatorname{Null}A^T$.`, a: [k, n - k, m - k], labels: [R`\rank A`, R`\dim\operatorname{Null}A`, R`\dim\operatorname{Null}A^T`], v: [rank(tr(A)), n - rank(tr(A)), m - rank(A)],
            hint: R`Row reduce and count pivots.`,
            why: [R`The reduced form has nonzero row${k > 1 ? "s" : ""} $${red.map((q) => row(q.map((x) => T(x)))).join(",\\;")}$, so the rank is $${k}$.`, R`$\dim\operatorname{Null}A=${n}-${k}=${n - k}$ (columns minus rank).`, R`$A^T$ has the same rank and $${m}$ columns, so $\dim\operatorname{Null}A^T=${m}-${k}=${m - k}$.`],
          };
        },
        (r) => {
          let B, c, w;
          do { B = [[r.nz(-3, 4), r.nz(-3, 4)], [r.nz(-3, 4), r.nz(-3, 4)]]; c = [r.nz(-4, 4), r.nz(-4, 4)]; w = B[0].map((x, i) => c[0] * x + c[1] * B[1][i]); } while (f.det(B) === 0 || big([w]) > 14);
          const D = f.det(B);
          return {
            q: R`Find the coordinates of $\mathbf w=${row(w)}$ in the basis $\mathbf b_1=${row(B[0])}$, $\mathbf b_2=${row(B[1])}$ of $\R^2$.`, a: c, labels: ["c_1", "c_2"], v: [(w[0] * B[1][1] - w[1] * B[1][0]) / D, (B[0][0] * w[1] - B[0][1] * w[0]) / D],
            hint: R`Solve $c_1\mathbf b_1+c_2\mathbf b_2=\mathbf w$.`,
            why: [R`$${f.lc([B[0][0], B[1][0]], ["c_1", "c_2"])}=${w[0]}$ and $${f.lc([B[0][1], B[1][1]], ["c_1", "c_2"])}=${w[1]}$.`, R`The determinant is $${D}\ne0$, so there is one solution: $c_1=${c[0]}$, $c_2=${c[1]}$.`, R`Check: $${c[0]}${row(B[0])}+${f.par(c[1])}${row(B[1])}=${row(w)}$.`],
            whyfig: (() => { const p = [c[0] * B[0][0], c[0] * B[0][1]], xs = [0, p[0], w[0]], ys = [0, p[1], w[1]]; return fig.plot({ x: [Math.min(...xs) - 1.5, Math.max(...xs) + 1.5], y: [Math.min(...ys) - 1.5, Math.max(...ys) + 1.5], h: 200, segs: [[0, 0, ...p, { c: 1, arrow: true }], [...p, ...w, { c: 2, arrow: true }], [0, 0, ...w, { c: 3, arrow: true, dash: true }]], labels: [[p[0] / 2, p[1] / 2 + 0.6, "c_1b_1", { c: 1 }], [(p[0] + w[0]) / 2, (p[1] + w[1]) / 2 + 0.6, "c_2b_2", { c: 2 }]] }); })(),
          };
        },
        (r) => {
          let a, b, L, A;
          do { a = r.nz(-4, 4); b = r.nz(-4, 4); L = uni(r, 2, 3); A = mul(L, [[1, 0, -a], [0, 1, -b]]); } while (big(A) > 9 || A.flat().includes(0));
          return {
            q: R`The null space of $${M2(A)}$ is spanned by one vector $(p,q,1)$. Find $p$ and $q$.`, a: [a, b], labels: ["p", "q"], v: mv(A, [a, b, 1]).every((x) => x === 0),
            hint: R`Row reduce. The third variable is free.`,
            why: [R`Reduced form: $${M2([[1, 0, -a], [0, 1, -b]])}$.`, R`So $x_1=${f.co(a)}x_3$ and $x_2=${f.co(b)}x_3$ with $x_3$ free.`, R`Taking $x_3=1$ gives $${row([a, b, 1])}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 6), P = [
            [R`symmetric $${n}\times${n}$ real matrices`, (n * (n + 1)) / 2, R`The $${n}$ diagonal entries and the $\binom{${n}}2=${(n * (n - 1)) / 2}$ entries above the diagonal are free. The rest are copies.`],
            [R`skew-symmetric $${n}\times${n}$ real matrices`, (n * (n - 1)) / 2, R`The diagonal must be $0$. Only the $\binom{${n}}2$ entries above the diagonal are free.`],
            [R`$${n}\times${n}$ real matrices whose rows all sum to $0$`, n * n - n, R`Each of the $${n}$ rows satisfies one condition, and the conditions are independent: $${n * n}-${n}$.`],
            [R`$${n}\times${n}$ upper triangular real matrices with trace $0$`, (n * (n + 1)) / 2 - 1, R`Upper triangular gives $\frac{${n}\cdot${n + 1}}2=${(n * (n + 1)) / 2}$, and trace $0$ removes one more.`],
            [R`polynomials $p$ of degree at most $${n + 1}$ with $p(1)=p'(1)=0$`, n, R`Polynomials of degree at most $${n + 1}$ have dimension $${n + 2}$. The two independent conditions say $(x-1)^2$ divides $p$.`],
            [R`even polynomials of degree at most $${2 * n}$`, n + 1, R`A basis is $1,x^2,x^4,\dots,x^{${2 * n}}$.`],
          ], x = r.pick(P);
          return { lv: 2, q: R`What is the dimension of the space of ${x[0]}?`, a: x[1], hint: R`Count how many entries or coefficients you can choose freely.`, why: [x[2], R`Dimension: $${x[1]}$.`] };
        },
        (r) => {
          const n = r.int(5, 9), u = r.int(3, n - 1), w = r.int(3, n - 1), lo = Math.max(0, u + w - n), hi = Math.min(u, w);
          return {
            lv: 2, q: R`$U$ and $W$ are subspaces of $\R^{${n}}$ with $\dim U=${u}$, $\dim W=${w}$. What are the smallest and largest possible values of $\dim(U\cap W)$?`, a: [lo, hi], labels: [R`\min`, R`\max`], v: (() => { const s = new Set(); for (let k = 0; k <= Math.min(u, w); k++) if (u + w - k <= n) s.add(k); return [Math.min(...s), Math.max(...s)]; })(),
            hint: R`$\dim(U+W)=\dim U+\dim W-\dim(U\cap W)$, and $U+W\subseteq\R^{${n}}$.`,
            why: [R`$\dim(U\cap W)=${u}+${w}-\dim(U+W)$.`, R`$\dim(U+W)\le${n}$, so the intersection has dimension at least $${u + w - n}$${u + w < n ? " and of course at least $0$" : ""}: the minimum is $${lo}$.`, R`It's contained in both, so at most $${hi}$, reached when one contains the other.`],
          };
        },
        (r) => {
          const B = uni(r, 2, 4), C = uni(r, 2, 4), P = mul(adj(C), B), cb = tr(B), cc = tr(C);
          return {
            lv: 3, q: R`$\mathcal B=\{${row(cb[0])},${row(cb[1])}\}$ and $\mathcal C=\{${row(cc[0])},${row(cc[1])}\}$ are bases of $\R^2$. Find the matrix $P$ that turns $\mathcal B$-coordinates into $\mathcal C$-coordinates.`, mat: P, v: same(mul(C, P), B),
            hint: R`The columns of $P$ are the $\mathcal C$-coordinates of the $\mathcal B$ vectors.`,
            why: [R`Put the vectors in columns: $B=${M2(B)}$, $C=${M2(C)}$. If $[\mathbf v]_{\mathcal B}=\mathbf x$, then $\mathbf v=B\mathbf x$.`, R`$[\mathbf v]_{\mathcal C}=C^{-1}\mathbf v=C^{-1}B\mathbf x$, so $P=C^{-1}B$.`, R`$C^{-1}=${M2(adj(C))}$, giving $P=${M2(P)}$.`],
          };
        },
        {
          lv: 3, q: R`Let $\mathbf u,\mathbf v,\mathbf w$ be linearly independent vectors in a real vector space. Prove that $\mathbf u+\mathbf v$, $\mathbf v+\mathbf w$, $\mathbf w+\mathbf u$ are linearly independent. Is the same true for $\mathbf u-\mathbf v$, $\mathbf v-\mathbf w$, $\mathbf w-\mathbf u$?`,
          hint: R`Set a combination equal to $\mathbf0$ and collect the coefficients of $\mathbf u,\mathbf v,\mathbf w$.`,
          proof: {
            model: [R`Suppose $a(\mathbf u+\mathbf v)+b(\mathbf v+\mathbf w)+c(\mathbf w+\mathbf u)=\mathbf0$.`, R`Collecting terms: $(a+c)\mathbf u+(a+b)\mathbf v+(b+c)\mathbf w=\mathbf0$.`, R`Since $\mathbf u,\mathbf v,\mathbf w$ are independent, $a+c=0$, $a+b=0$, $b+c=0$.`, R`From the first two, $b=c=-a$. The third gives $-2a=0$, so $a=0$ and then $b=c=0$. Hence the three sums are independent.`, R`The differences are always dependent: $(\mathbf u-\mathbf v)+(\mathbf v-\mathbf w)+(\mathbf w-\mathbf u)=\mathbf0$ with all coefficients $1$.`],
            rubric: [R`Starts from an arbitrary combination equal to $\mathbf0$`, R`Uses independence of $\mathbf u,\mathbf v,\mathbf w$ to get three equations`, R`Solves them to get all coefficients $0$`, R`Says no for the differences and gives the explicit relation`],
          },
        },
      ],
    },

    maps: {
      guide: {
        ideas: [
          R`$T$ is **linear** if $T(\mathbf u+\mathbf v)=T(\mathbf u)+T(\mathbf v)$ and $T(c\mathbf v)=cT(\mathbf v)$. A linear map is determined by what it does to a basis.`,
          R`The matrix of $T$ has as columns the (coordinates of the) images of the basis vectors. Composition of maps is multiplication of matrices.`,
          R`$\ker T$ is everything sent to $\mathbf0$, $\operatorname{im}T$ is everything reached. $T$ is injective exactly when $\ker T=\{\mathbf0\}$.`,
          R`**Rank-nullity:** for $T:V\to W$ with $V$ finite-dimensional, $\dim\ker T+\dim\operatorname{im}T=\dim V$.`,
          R`Changing basis by $P$ (new basis vectors as columns) turns the matrix $A$ into $P^{-1}AP$. Such matrices are called **similar**.`,
        ],
        approach: [
          R`Linearity test: check $T(\mathbf0)=\mathbf0$ first, then look for squares, products or constants.`,
          R`For maps on polynomials or matrices, apply $T$ to each basis element and write the results as columns.`,
          R`Find whichever of kernel and image is easier, and get the other dimension from rank-nullity.`,
          R`For reflections and projections, use a basis where the map is obvious, then change back.`,
        ],
        ex: {
          q: R`$T:P_2\to P_2$, $T(p)=p'+2p$. Find its matrix in the basis $1,x,x^2$ and decide whether $T$ is invertible.`,
          s: [R`$T(1)=2$, $\;T(x)=1+2x$, $\;T(x^2)=2x+2x^2$.`, R`Columns: $\begin{pmatrix}2&1&0\\0&2&2\\0&0&2\end{pmatrix}$, with determinant $8\ne0$.`],
          a: R`Invertible: for each $q\in P_2$ there is exactly one $p\in P_2$ with $p'+2p=q$`,
        },
        traps: [
          R`$T(x)=2x+3$ is a line, but not a linear map, because $T(0)\ne0$.`,
          R`In rank-nullity the sum is the dimension of the **domain**, not the target.`,
          R`Between spaces of different dimension, injective and surjective are not equivalent.`,
        ],
        fig: fig.lintrans([[1, 1], [0, 1]]),
        figcap: R`The shear $\begin{pmatrix}1&1\\0&1\end{pmatrix}$. The columns are the images of $\mathbf e_1$ (blue) and $\mathbf e_2$ (orange).`,
      },
      qs: [
        (r) => {
          let A;
          do { A = rnd(r, 2, 2, 3); } while (f.det(A) === 0 || same(A, I(2)));
          return {
            q: R`The picture shows the unit square and its image under a linear map $T$. The blue arrow is $T(\mathbf e_1)$ and the orange one is $T(\mathbf e_2)$. Find the matrix of $T$.`, mat: A, fig: fig.lintrans(A),
            hint: R`The columns of the matrix are $T(\mathbf e_1)$ and $T(\mathbf e_2)$.`,
            why: [R`The blue arrow ends at $${row([A[0][0], A[1][0]])}$. That is the first column.`, R`The orange arrow ends at $${row([A[0][1], A[1][1]])}$. That is the second column.`, R`$A=${M2(A)}$.`],
          };
        },
        (r) => {
          let A, U, u, w, a, b;
          do { A = rnd(r, 2, 2, 4); U = [[1, r.nz(-3, 3)], [r.nz(-2, 2), r.nz(-3, 3)]]; } while (Math.abs(f.det(U)) !== 1 || same(A, [[0, 0], [0, 0]]));
          [u, w] = U; a = mv(A, u); b = mv(A, w);
          const D = f.det(U), e1 = [w[1] * D, -u[1] * D], e2 = [-w[0] * D, u[0] * D];
          return {
            q: R`$T:\R^2\to\R^2$ is linear, $T${row(u)}=${row(a)}$ and $T${row(w)}=${row(b)}$. Find the matrix of $T$.`, mat: A, v: same(mul(A, tr(U)), tr([a, b])),
            hint: R`Write $\mathbf e_1$ and $\mathbf e_2$ as combinations of the two given vectors.`,
            why: [R`$\mathbf e_1=${f.lc(e1, [row(u), row(w)])}$, so $T(\mathbf e_1)=${f.lc(e1, [row(a), row(b)])}=${row([A[0][0], A[1][0]])}$.`, R`$\mathbf e_2=${f.lc(e2, [row(u), row(w)])}$, so $T(\mathbf e_2)=${row([A[0][1], A[1][1]])}$.`, R`These are the columns: $A=${M2(A)}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 3), q0 = r.nz(-3, 3), g = f.gcd(p, q0), p1 = p / g, q = q0 / g, n = p1 * p1 + q * q, ref = r.bool(), N = ref ? [[p1 * p1 - q * q, 2 * p1 * q], [2 * p1 * q, q * q - p1 * p1]] : [[p1 * p1, p1 * q], [p1 * q, q * q]], A = N.map((x) => x.map((y) => f.fr(y, n))), K = N.map((x) => x.map((y) => y / n));
          const line = p1 === 1 ? `y=${f.co(q)}x` : R`y=${q < 0 ? "-" : ""}\frac{${Math.abs(q)}}{${p1}}x`;
          return {
            lv: 2, q: R`Find the matrix of the ${ref ? "reflection of $\\R^2$ across" : "orthogonal projection of $\\R^2$ onto"} the line $${line}$.`, mat: A, v: same([mv(K, [p1, q])], [[p1, q]]) && same([mv(K, [-q, p1])], [ref ? [q, -p1] : [0, 0]]),
            hint: R`With $\mathbf u=${row([p1, q])}$ along the line, the projection is $\frac{\mathbf u\mathbf u^T}{\mathbf u\cdot\mathbf u}$.${ref ? " A reflection is $2P-I$." : ""}`,
            why: [R`$\mathbf u=${row([p1, q])}$ lies on the line and $\mathbf u\cdot\mathbf u=${n}$. The projection is $P=\frac1{${n}}${M2([[p1 * p1, p1 * q], [p1 * q, q * q]])}$.`, ref ? R`The reflection keeps the part along the line and reverses the rest: $2P-I=\frac1{${n}}${M2(N)}$.` : R`Each column of $P$ is a multiple of $\mathbf u$, so the image is the line.`, R`Check: the matrix sends $${row([p1, q])}$ to itself and $${row([-q, p1])}$ to ${ref ? "its negative" : "$\\mathbf0$"}.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-3, 3), c = r.int(-3, 3), A = [[c, a, 2 * b], [0, 1 + c, 2 * a], [0, 0, 2 + c]];
          const op = `(x${f.sg(a)})p'${st(b, "p''")}${c ? st(c, "p") : ""}`;
          return {
            q: R`$T:P_2\to P_2$ is given by $T(p)=${op}$. Find its matrix in the basis $1,x,x^2$.`, mat: A, v: [[1, 2, 3], [-1, 1, 2]].every(([s, t, u]) => [0.5, 2, -1].every((x) => { const g = mv(A, [s, t, u]); return near(g[0] + g[1] * x + g[2] * x * x, (x + a) * (t + 2 * u * x) + b * 2 * u + c * (s + t * x + u * x * x)); })),
            hint: R`Compute $T(1)$, $T(x)$, $T(x^2)$. Each gives one column.`,
            why: [R`$T(1)=${c}$, giving column $${f.vec([c, 0, 0])}$.`, R`$T(x)=${f.poly([1 + c, a], "x")}$, giving column $${f.vec([a, 1 + c, 0])}$.`, R`$T(x^2)=${f.poly([2 + c, 2 * a, 2 * b], "x")}$, giving column $${f.vec([2 * b, 2 * a, 2 + c])}$.`],
          };
        },
        (r) => {
          const n = r.int(4, 8), m = r.int(3, 7), k = r.int(1, Math.min(n, m) - 1), P = [
            [R`$T:\R^{${n}}\to\R^{${m}}$ is linear and its kernel has dimension $${n - k}$. What is the dimension of its image?`, k, R`$\dim\operatorname{im}T=${n}-${n - k}=${k}$. The target dimension $${m}$ only limits how large this can be.`],
            [R`$T:\R^{${n}}\to\R^{${m}}$ is linear and $\operatorname{im}T$ has dimension $${k}$. What is $\dim\ker T$?`, n - k, R`$\dim\ker T=${n}-${k}=${n - k}$.`],
            [R`$T:\R^{${m + k}}\to\R^{${m}}$ is linear and surjective. What is $\dim\ker T$?`, k, R`Surjective means $\dim\operatorname{im}T=${m}$, so $\dim\ker T=${m + k}-${m}=${k}$.`],
            [R`$T:P_{${n}}\to\R^3$ sends $p$ to $(p(0),p(1),p(2))$, where $P_{${n}}$ is polynomials of degree at most $${n}$. What is $\dim\ker T$?`, n - 2, R`$\dim P_{${n}}=${n + 1}$. $T$ is surjective, since a quadratic can take any three values at $0,1,2$. So $\dim\ker T=${n + 1}-3=${n - 2}$.`],
          ], x = r.pick(P);
          return { q: x[0], a: x[1], hint: R`$\dim\ker T+\dim\operatorname{im}T=\dim(\text{domain})$.`, why: [R`Rank-nullity uses the dimension of the domain.`, x[2]] };
        },
        (r) => {
          const k = r.int(2, 5), P = [
            [R`$T(x,y)=(${k}x-y,\,y)$ on $\R^2$`, true, R`Each component of $(${k}x-y,y)$ is a combination of $x$ and $y$ with no constant.`], [R`$T(p)=xp'(x)$ on polynomials`, true, R`Differentiating and multiplying by the fixed function $x$ both respect sums and multiples.`], [R`$T(f)=\int_0^{${k}}f(t)\,dt$ on $C[0,${k}]$`, true, R`Integrals of sums and constant multiples split.`], [R`$T(A)=A^T+${k}A$ on $M_n(\R)$`, true, R`Transpose is linear, and so is the sum of linear maps.`],
            [R`$T(x,y)=(x+${k},\,y)$ on $\R^2$`, false, R`$(x,y)\mapsto(x+${k},y)$ sends $(0,0)$ to $(${k},0)$.`], [R`$T(A)=\det A$ on $M_2(\R)$`, false, R`$\det(2A)=4\det A$ for $2\times2$ matrices, not $2\det A$.`], [R`$T(x,y)=|x|+y$ on $\R^2$`, false, R`$|x|+y$ gives $T(-1,0)=1$, not $-T(1,0)=-1$.`], [R`$T(p)=p(0)\,p(1)$ on polynomials`, false, R`For a product of two values, $T(2p)=4T(p)$.`],
          ];
          const s = [...r.sample(P.slice(0, 4), 2), ...r.sample(P.slice(4), 2)];
          return { q: R`Which of these maps are linear?`, multi: s.map((x) => [x[0], x[1]]), hint: R`Check $T(\mathbf0)=\mathbf0$, then compare $T(2\mathbf v)$ with $2T(\mathbf v)$.`, why: s.map((x) => x[2]) };
        },
        (r) => {
          let B, E, z = r.int(0, 3);
          do { const p = r.nz(-3, 3), q = r.nz(-3, 3), s = r.nz(-3, 3); B = [[p, q], [s * p, s * q]]; E = rnd(r, 2, 2, 3); } while (E[0][1] === 0 || E[1][0] === 0);
          const X = [[[1, 0], [0, 0]], [[0, 1], [0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]]], sb = (U, W) => U.map((x, i) => x.map((y, j) => y - W[i][j]));
          const C = [
            [R`T(X)=AX$ with $A=${M2(B)}`, (x) => mul(B, x), 2, [R`$\det A=0$ but $A\ne0$, so $\operatorname{Null}A$ is $1$-dimensional.`, R`$AX=0$ means both columns of $X$ are in $\operatorname{Null}A$: two free choices.`]],
            [R`T(X)=AX-XA$ with $A=${M2(E)}`, (x) => sb(mul(E, x), mul(x, E)), 2, [R`The kernel is all $X$ that commute with $A$. It contains $I$ and $A$, which are independent because $A$ isn't a multiple of $I$.`, R`Writing $AX=XA$ out for $X=(x_{ij})$ gives $${f.co(E[0][1])}x_{21}=${f.co(E[1][0])}x_{12}$ and one more independent equation, so $4-2=2$ dimensions remain.`]],
            [R`T(X)=X-X^T`, (x) => sb(x, tr(x)), 3, [R`$T(X)=0$ means $X=X^T$: symmetric matrices.`, R`A symmetric $2\times2$ matrix has $3$ free entries. The image (skew-symmetric matrices) has dimension $1$, and $3+1=4$.`]],
            [R`T(X)=X+X^T`, (x) => sb(x, tr(x).map((q) => q.map((y) => -y))), 1, [R`$T(X)=0$ means $X^T=-X$: skew-symmetric matrices.`, R`These are the multiples of $\begin{pmatrix}0&1\\-1&0\end{pmatrix}$. The image is the symmetric matrices, dimension $3$.`]],
          ][z];
          return { lv: 2, q: R`Let $T:M_2(\R)\to M_2(\R)$ be $${C[0]}$. Find $\dim\ker T$.`, a: C[2], v: 4 - rank(X.map((x) => C[1](x).flat())), hint: R`Describe in words which $X$ satisfy $T(X)=0$. The whole space has dimension $4$.`, why: [...C[3], R`$\dim\ker T=${C[2]}$.`] };
        },
        (r) => {
          let A, P, B;
          do { A = rnd(r, 2, 2, 3); P = uni(r, 2, 3); B = mul(mul(adj(P), A), P); } while (big(B) > 20 || same(A, B));
          const c = tr(P);
          return {
            lv: 3, q: R`$T(\mathbf x)=${M2(A)}\mathbf x$. Find the matrix of $T$ in the basis $\mathbf b_1=${row(c[0])}$, $\mathbf b_2=${row(c[1])}$.`, mat: B, v: same(mul(P, B), mul(A, P)),
            hint: R`It's $P^{-1}AP$ with $\mathbf b_1,\mathbf b_2$ as the columns of $P$.`,
            why: [R`$T(\mathbf b_1)=${row(mv(A, c[0]))}=${f.lc([B[0][0], B[1][0]], ["\\mathbf b_1", "\\mathbf b_2"])}$. These coefficients are the first column.`, R`$T(\mathbf b_2)=${row(mv(A, c[1]))}=${f.lc([B[0][1], B[1][1]], ["\\mathbf b_1", "\\mathbf b_2"])}$.`, R`The matrix is $${M2(B)}$. Check: trace $${B[0][0] + B[1][1]}$ and determinant $${f.det(B)}$ are the same as for $A$.`],
          };
        },
        {
          lv: 3, q: R`$T:V\to W$ is linear, with $V$ and $W$ finite-dimensional. Which statements are always true?`,
          multi: [[R`If $\dim V>\dim W$, then $T$ is not injective`, true], [R`If $\dim V<\dim W$, then $T$ is injective`, false], [R`If $\dim V=\dim W$ and $T$ is injective, then $T$ is surjective`, true], [R`If $T$ sends some basis of $V$ to independent vectors, then $T$ is injective`, true], [R`If $V=W$, then $\ker T\cap\operatorname{im}T=\{\mathbf0\}$`, false]],
          hint: R`Use rank-nullity. For kernel and image in the same space, try $T(x,y)=(y,0)$.`,
          why: [R`$\dim\ker T=\dim V-\dim\operatorname{im}T\ge\dim V-\dim W$. This is positive if $\dim V>\dim W$. The zero map is never injective (for $V\ne0$), even if $\dim V<\dim W$.`, R`With equal dimensions, $\ker T=\{\mathbf0\}$ exactly when $\dim\operatorname{im}T=\dim W$.`, R`$T(x,y)=(y,0)$ has kernel and image both equal to the $x$-axis.`],
        },
        {
          lv: 3, q: R`Let $V$ be a vector space and $T:V\to V$ linear with $T^2=T$. Prove that $V=\ker T\oplus\operatorname{im}T$: every vector is uniquely a sum of one from each.`,
          hint: R`Where does $\mathbf v-T\mathbf v$ live?`,
          proof: {
            model: [R`**Sum.** For any $\mathbf v\in V$ write $\mathbf v=(\mathbf v-T\mathbf v)+T\mathbf v$.`, R`The second part is in $\operatorname{im}T$. For the first, $T(\mathbf v-T\mathbf v)=T\mathbf v-T^2\mathbf v=\mathbf0$, so it's in $\ker T$.`, R`**Intersection.** Let $\mathbf w\in\ker T\cap\operatorname{im}T$. Then $\mathbf w=T\mathbf u$ for some $\mathbf u$, and $\mathbf0=T\mathbf w=T^2\mathbf u=T\mathbf u=\mathbf w$.`, R`**Uniqueness.** If $\mathbf k+\mathbf m=\mathbf k'+\mathbf m'$ with $\mathbf k,\mathbf k'\in\ker T$ and $\mathbf m,\mathbf m'\in\operatorname{im}T$, then $\mathbf k-\mathbf k'=\mathbf m'-\mathbf m$ is in the intersection, so it's $\mathbf0$.`],
            rubric: [R`Gives the decomposition $\mathbf v=(\mathbf v-T\mathbf v)+T\mathbf v$`, R`Checks that $\mathbf v-T\mathbf v\in\ker T$ using $T^2=T$`, R`Shows the intersection is $\{\mathbf0\}$ and connects it to uniqueness`, R`Doesn't assume $V$ is finite-dimensional (rank-nullity alone isn't enough)`],
          },
        },
      ],
    },

    eigen: {
      guide: {
        ideas: [
          R`$A\mathbf v=\lambda\mathbf v$ with $\mathbf v\ne\mathbf0$. The eigenvalues are the roots of $\det(A-\lambda I)=0$, and the eigenvectors for $\lambda$ fill $\operatorname{Null}(A-\lambda I)$.`,
          R`Trace $=$ sum of eigenvalues, determinant $=$ product (counted with multiplicity, over $\mathbb C$).`,
          R`$A=PDP^{-1}$ exactly when there is a basis of eigenvectors. They are the columns of $P$, in the same order as the $\lambda$s in $D$.`,
          R`Eigenvectors for different eigenvalues are independent, so $n$ distinct eigenvalues are enough. With repeated roots, compare $\dim\operatorname{Null}(A-\lambda I)$ to the multiplicity.`,
          R`$A^k=PD^kP^{-1}$. The eigenvalues of $p(A)$ are $p(\lambda)$, with the same eigenvectors.`,
        ],
        approach: [
          R`$2\times2$: use $\lambda^2-(\operatorname{tr}A)\lambda+\det A=0$. Triangular: read the diagonal.`,
          R`For each $\lambda$, row reduce $A-\lambda I$. If it has no free variable, $\lambda$ is wrong.`,
          R`Powers and recursions: write the start vector in eigenvectors, then multiply each part by $\lambda^k$.`,
          R`Real matrix with complex eigenvalues $a\pm bi$: it acts as rotation by the angle of $a+bi$ with scaling $\sqrt{a^2+b^2}$, in a suitable basis.`,
        ],
        ex: {
          q: R`Diagonalize $A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$.`,
          s: [R`$\lambda^2-7\lambda+10=(\lambda-5)(\lambda-2)$.`, R`$\lambda=5$: $-x+y=0$, so $(1,1)$. $\;\lambda=2$: $2x+y=0$, so $(1,-2)$.`],
          a: R`$P=\begin{pmatrix}1&1\\1&-2\end{pmatrix}$, $D=\begin{pmatrix}5&0\\0&2\end{pmatrix}$`,
        },
        traps: [
          R`$\mathbf0$ is never an eigenvector, but $0$ can be an eigenvalue (exactly when $A$ isn't invertible).`,
          R`A repeated eigenvalue doesn't by itself prevent diagonalization: $I$ is diagonal.`,
          R`Row operations change eigenvalues. Don't reduce $A$ before finding them.`,
        ],
        fig: fig.plot({ x: [-2.5, 5.6], y: [-2.6, 5.6], equal: true, w: 300, segs: [[-2.5, -2.5, 5.5, 5.5, { c: 3, dash: true, w: 1.2 }], [-2.5, 2.5, 2.5, -2.5, { c: 3, dash: true, w: 1.2 }], [0, 0, 5, 5, { c: 2, arrow: true, w: 2 }], [0, 0, 1, 1, { c: 1, arrow: true, w: 2.6 }], [0, 0, 1, -1, { c: 1, arrow: true, w: 2.6 }], [0, 0, 1, 0, { c: 1, arrow: true, w: 2.6 }], [0, 0, 3, 2, { c: 2, arrow: true, w: 2 }]] }),
        figcap: R`$A=\begin{pmatrix}3&2\\2&3\end{pmatrix}$: blue $\mathbf v$, orange $A\mathbf v$. $(1,1)$ is stretched by $5$, $(1,-1)$ is unchanged ($\lambda=1$), and $(1,0)$ changes direction.`,
      },
      qs: [
        (r) => {
          let p, q, P, A;
          do { p = r.int(-5, 6); q = r.int(-5, 6); P = uni(r, 2, 3); A = mul(mul(P, [[p, 0], [0, q]]), adj(P)); } while (p === q || big(A) > 15 || A.flat().includes(0));
          const t = p + q, d = p * q;
          return {
            q: R`Find the eigenvalues of $${M2(A)}$.`, set: [p, q], v: [p, q].every((L) => f.det([[A[0][0] - L, A[0][1]], [A[1][0], A[1][1] - L]]) === 0),
            hint: R`$\lambda^2-(\operatorname{tr}A)\lambda+\det A=0$.`,
            why: [R`Trace $${t}$, determinant $${d}$.`, R`$${f.poly([1, -t, d], "\\lambda")}=0$ factors as $(${f.poly([1, -p], "\\lambda")})(${f.poly([1, -q], "\\lambda")})=0$.`, R`The eigenvalues are $${p}$ and $${q}$. They add to $${t}$ and multiply to $${d}$.`],
          };
        },
        (r) => {
          let P, L, A, v;
          do { P = uni(r, 3, 3); L = r.shuffle([r.int(-2, 4), r.int(-2, 4), r.int(-2, 4)]); v = tr(P)[0]; A = mul(mul(P, L.map((x, i) => L.map((_, j) => (i === j ? x : 0)))), adj(P)); } while (v[2] !== 1 || new Set(L).size < 3 || big(A) > 14 || v[0] === 0 && v[1] === 0);
          const l = L[0], S = A.map((x, i) => x.map((y, j) => y - (i === j ? l : 0))), E = rref(S).M;
          return {
            q: R`$\lambda=${l}$ is an eigenvalue of $A=${M2(A)}$. Find its eigenvector of the form $(p,q,1)$.`, a: [v[0], v[1]], labels: ["p", "q"], v: same([mv(A, v)], [v.map((x) => l * x)]),
            hint: R`Solve $(${sh(l)})\mathbf v=\mathbf0$ with third entry $1$.`,
            why: [R`$${sh(l)}=${M2(S)}$.`, R`It row reduces to $${M2(E.map((q) => q.map((x) => T(x))))}$.`, R`With third entry $1$: $${row(v)}$. Check: $A${f.vec(v)}=${f.vec(mv(A, v))}$, which is $${l}$ times the vector.`],
          };
        },
        (r) => {
          let B, c, p, q, P, A;
          do { p = r.int(-4, 5); q = r.int(-4, 5); c = r.int(-4, 5); P = uni(r, 2, 3); B = mul(mul(P, [[p, 0], [0, q]]), adj(P)); } while (new Set([p, q, c]).size < 3 || big(B) > 12 || B.flat().includes(0));
          const e = r.nz(-4, 4), g = r.nz(-4, 4), low = r.bool();
          A = low ? [[c, 0, 0], [e, ...B[0]], [g, ...B[1]]] : [[...B[0], e], [...B[1], g], [0, 0, c]];
          return {
            q: R`Find the eigenvalues of $${M2(A)}$.`, set: [p, q, c], v: [p, q, c].every((L) => f.det(A.map((x, i) => x.map((y, j) => y - (i === j ? L : 0)))) === 0),
            hint: R`Expand $\det(A-\lambda I)$ along the ${low ? "first" : "last"} row.`,
            why: [R`The ${low ? "first" : "last"} row has a single nonzero entry, so $\det(A-\lambda I)=(${c}-\lambda)\det(B-\lambda I)$ with $B=${M2(B)}$.`, R`$B$ has trace $${p + q}$ and determinant $${p * q}$: eigenvalues $${p}$ and $${q}$.`, R`All eigenvalues: $${c},${p},${q}$. Their sum $${c + p + q}$ is the trace of $A$.`],
          };
        },
        (r) => {
          const L = r.sample([-3, -2, -1, 1, 2, 3, 4], 3), k = r.int(1, 4), pr = (g) => L.reduce((s, x) => s * g(x), 1), z = r.int(0, 2);
          const C = [[R`\det(A^2+${k}I)`, (x) => x * x + k, R`x^2+${k}`, 0], [R`\det(A-${k + 4}I)`, (x) => x - k - 4, R`x-${k + 4}`, 0], [R`\tr(A^2-${k}A)`, (x) => x * x - k * x, R`x^2-${k === 1 ? "" : k}x`, 1]][z], V0 = L.map(C[1]), an = C[3] ? V0.reduce((s, x) => s + x, 0) : pr(C[1]);
          const M = mul(mul([[1, 2, 0], [0, 1, 1], [1, 2, 1]], L.map((x, i) => L.map((_, j) => (i === j ? x : 0)))), adj([[1, 2, 0], [0, 1, 1], [1, 2, 1]])), M_2 = mul(M, M), G = M.map((x, i) => x.map((y, j) => [M_2[i][j] + (i === j ? k : 0), y - (i === j ? k + 4 : 0), M_2[i][j] - k * y][z]));
          return {
            lv: 2, q: R`A $3\times3$ matrix $A$ has eigenvalues $${L.join(",")}$. Find $${C[0].replace("-1A", "-A")}$.`, a: an, v: C[3] ? G[0][0] + G[1][1] + G[2][2] : f.det(G),
            hint: R`If $A\mathbf v=\lambda\mathbf v$, then $p(A)\mathbf v=p(\lambda)\mathbf v$.`,
            why: [R`Apply $p(x)=${C[2]}$ to each eigenvalue: $${L.map((x, i) => `p(${x})=${V0[i]}`).join(",\\;")}$.`, R`These are the eigenvalues of the new matrix.`, C[3] ? R`The trace is their sum: $${an}$.` : R`The determinant is their product: $${V0.map((x) => f.par(x)).join("\\cdot")}=${an}$.`],
          };
        },
        (r) => {
          let p, q, P, A;
          do { [p, q] = r.sample([1, 2, 3, 4, 5], 2); P = uni(r, 2, 3); A = mul(mul(P, [[p, 0], [0, q]]), adj(P)); } while (big(A) > 15 || A[0][1] === 0 || A[0][0] === 0 || A[1][0] === 0);
          const i = r.int(0, 1), c1 = i ? -P[0][0] * P[0][1] : P[0][0] * P[1][1], c2 = i ? P[0][1] * P[0][0] : -P[0][1] * P[1][0];
          const an = `${c1}*${p === 1 ? "1" : p + "^n"}+${f.par(c2)}*${q === 1 ? "1" : q + "^n"}`, show = f.lc([c1, c2], [p === 1 ? "" : `\\cdot${p}^n`, q === 1 ? "" : `\\cdot${q}^n`]);
          const pn = (b) => (b === 1 ? "1" : `${b}^n`);
          return {
            lv: 3, q: R`Let $A=${M2(A)}$. Find a formula in $n$ for the entry of $A^n$ in row 1, column ${i + 1}.`, a: an, v: [0, 1, 2, 5].every((n) => { let M = I(2); for (let k = 0; k < n; k++) M = mul(M, A); return near(V(an, { n }), M[0][i]); }),
            hint: R`Diagonalize: $A^n=PD^nP^{-1}$.`,
            why: [R`The eigenvalues are $${p}$ and $${q}$, with eigenvectors $${row(tr(P)[0])}$ and $${row(tr(P)[1])}$.`, R`$A^n=${M2(P)}${M2([[pn(p), 0], [0, pn(q)]])}${M2(adj(P))}$.`, R`Multiplying out the entry: $${T(an)}$.`, R`Check $n=1$: $${c1 * p}${f.sg(c2 * q)}=${A[0][i]}$, the entry of $A$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 4), b = a + r.pick([-3, -2, -1, 1, 2, 3]), x = r.nz(-4, 4), y = r.nz(-4, 4), d = b - a;
          return {
            lv: 3, q: R`For which $k$ is $A=${M2([[a, x, "k"], [0, b, y], [0, 0, a]])}$ diagonalizable?`, a: f.fr(x * y, d), v: rank([[0, x, (x * y) / d], [0, d, y], [0, 0, 0]].map((q) => q.map((t) => t * d))) === 1 && rank([[0, x * d, x * y + 1], [0, d, y], [0, 0, 0]]) === 2,
            hint: R`The eigenvalue $${a}$ is double. You need two independent eigenvectors for it.`,
            why: [R`The eigenvalues are $${a},${a},${b}$. $A$ is diagonalizable exactly when $\operatorname{Null}(${sh(a)})$ has dimension $2$, so the rank must be $1$.`, R`$${sh(a)}=${M2([[0, x, "k"], [0, d, y], [0, 0, 0]])}$. Rank $1$ means the first two rows are proportional.`, R`$${f.par(x)}\cdot${f.par(y)}=${f.par(d)}k$, so $k=${f.frac(x * y, d)}$.`],
          };
        },
        (r) => {
          let a, b, P, A;
          do { a = r.int(-3, 4); b = r.int(1, 4); P = uni(r, 2, 3); A = mul(mul(P, [[a, -b], [b, a]]), adj(P)); } while (big(A) > 14 || A[0][0] === A[1][1]);
          return {
            lv: 2, q: R`The eigenvalues of $${M2(A)}$ are $a\pm bi$ with $b>0$. Find $a$ and $b$.`, a: [a, b], labels: ["a", "b"], v: [(A[0][0] + A[1][1]) / 2, Math.sqrt(f.det(A) - (A[0][0] + A[1][1]) ** 2 / 4)],
            hint: R`Use the quadratic formula on $\lambda^2-(\operatorname{tr}A)\lambda+\det A$.`,
            why: [R`Trace $${2 * a}$, determinant $${f.det(A)}$: $\;${f.poly([1, -2 * a, a * a + b * b], "\\lambda")}=0$.`, R`The discriminant is $${4 * a * a}-${4 * (a * a + b * b)}=${-4 * b * b}$, whose square roots are $\pm${2 * b}i$.`, R`$\lambda=\frac{${2 * a}\pm${2 * b}i}2$, so $a=${a}$, $b=${b}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 8), b = r.int(1, 8), g = f.gcd(a, b), [A1, B1] = [a / g, b / g];
          return {
            lv: 2, q: R`Each year $${a}0\%$ of the people in city $X$ move to $Y$, and $${b}0\%$ of those in $Y$ move to $X$. Nobody else moves. In the long run, what fraction of all the people live in $X$?`, a: f.fr(B1, A1 + B1), v: (() => { let x = 0.3; for (let i = 0; i < 400; i++) x = x * (1 - a / 10) + (1 - x) * (b / 10); return x; })(),
            fig: fig.draw(300, 130, [fig.P.circle(70, 65, 26), fig.P.text(70, 65, "X", { size: 16 }), fig.P.circle(230, 65, 26), fig.P.text(230, 65, "Y", { size: 16 }), fig.P.arrow(98, 52, 202, 52, { c: 1 }), fig.P.arrow(202, 78, 98, 78, { c: 2 }), fig.P.text(150, 40, `${a}0%`, { size: 13 }), fig.P.text(150, 96, `${b}0%`, { size: 13 })]),
            hint: R`Look for the eigenvector of the transition matrix with eigenvalue $1$: moves out balance moves in.`,
            why: [R`The matrix is $\begin{pmatrix}${f.num(1 - a / 10)}&${f.num(b / 10)}\\${f.num(a / 10)}&${f.num(1 - b / 10)}\end{pmatrix}$, with eigenvalues $1$ and $1-\frac{${a + b}}{10}$.`, R`The second eigenvalue has size less than $1$, so that part dies out.`, R`For $\lambda=1$: $${f.num(a / 10)}x=${f.num(b / 10)}y$, so $x:y=${B1}:${A1}$ and the fraction in $X$ is $${f.frac(B1, A1 + B1)}$.`],
          };
        },
        {
          lv: 3, q: R`$A$ is a real $n\times n$ matrix. Which statements are always true?`,
          multi: [[R`$A$ and $A^T$ have the same eigenvalues`, true], [R`$A$ and $A^T$ have the same eigenvectors`, false], [R`If $A$ has $n$ distinct real eigenvalues, it's diagonalizable`, true], [R`If $A$ is diagonalizable, it has $n$ distinct eigenvalues`, false], [R`If $A^2=0$ and $A$ is diagonalizable, then $A=0$`, true], [R`If $n$ is odd, $A$ has a real eigenvalue`, true]],
          hint: R`Test the suspicious ones with $I$ and with $\begin{pmatrix}0&1\\0&0\end{pmatrix}$.`,
          why: [R`$\det(A-\lambda I)=\det(A^T-\lambda I)$, so the eigenvalues agree. For $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ the eigenvectors are multiples of $(1,0)$, for its transpose $(0,1)$.`, R`$I$ is diagonal with only one distinct eigenvalue.`, R`$A^2=0$ forces every eigenvalue to be $0$, so $A=P0P^{-1}=0$.`, R`A real polynomial of odd degree has a real root.`],
        },
        {
          lv: 3, q: R`Let $\mathbf v_1,\dots,\mathbf v_k$ be eigenvectors of $A$ for **distinct** eigenvalues $\lambda_1,\dots,\lambda_k$. Prove that they are linearly independent.`,
          hint: R`Induction on $k$. Apply $A-\lambda_kI$ to a relation $c_1\mathbf v_1+\cdots+c_k\mathbf v_k=\mathbf0$.`,
          proof: {
            model: [R`Induct on $k$. For $k=1$, $\mathbf v_1\ne\mathbf0$ is independent.`, R`Assume it holds for $k-1$ and let $c_1\mathbf v_1+\cdots+c_k\mathbf v_k=\mathbf0$. Apply $A-\lambda_kI$, which multiplies $\mathbf v_i$ by $\lambda_i-\lambda_k$: $$c_1(\lambda_1-\lambda_k)\mathbf v_1+\cdots+c_{k-1}(\lambda_{k-1}-\lambda_k)\mathbf v_{k-1}=\mathbf0.$$`, R`By the induction hypothesis, $c_i(\lambda_i-\lambda_k)=0$ for all $i<k$. The eigenvalues are distinct, so $c_i=0$ for $i<k$.`, R`The original relation is now $c_k\mathbf v_k=\mathbf0$ with $\mathbf v_k\ne\mathbf0$, so $c_k=0$ too.`],
            rubric: [R`Sets up induction, or a shortest relation, correctly`, R`Removes one vector by applying $A-\lambda_kI$ or an equivalent subtraction`, R`Uses that the eigenvalues are distinct`, R`Uses $\mathbf v_k\ne\mathbf0$ to finish`],
          },
        },
      ],
    },

    inner: {
      guide: {
        ideas: [
          R`An **inner product** on a real space is bilinear, symmetric, and $\langle\mathbf v,\mathbf v\rangle>0$ for $\mathbf v\ne\mathbf0$. $\|\mathbf v\|=\sqrt{\langle\mathbf v,\mathbf v\rangle}$, and $|\langle\mathbf u,\mathbf v\rangle|\le\|\mathbf u\|\|\mathbf v\|$.`,
          R`Projection onto a line: $\dfrac{\langle\mathbf b,\mathbf u\rangle}{\langle\mathbf u,\mathbf u\rangle}\mathbf u$. For an **orthogonal** basis of a subspace, add these up.`,
          R`**Gram-Schmidt** makes a basis orthogonal: from each vector subtract its projections onto the earlier ones.`,
          R`The projection is the closest point of the subspace, and the error is orthogonal to the subspace.`,
          R`**Least squares:** the best $\mathbf x$ for $A\mathbf x\approx\mathbf b$ solves $A^TA\mathbf x=A^T\mathbf b$.`,
        ],
        approach: [
          R`Line fit $y\approx mx+c$: the columns of $A$ are the $x$-values and ones. Solve a $2\times2$ system.`,
          R`Projecting onto a plane in $\R^3$: subtract the part along the normal. That's faster than using a basis.`,
          R`Always check that the error is orthogonal to the subspace.`,
          R`For functions, replace dot products by integrals such as $\int_0^1fg\,dx$. All the formulas stay the same.`,
        ],
        ex: {
          q: R`Find the point of the plane $x+y+z=0$ closest to $(1,2,6)$.`,
          s: [R`Normal $\mathbf n=(1,1,1)$, $\;\mathbf b\cdot\mathbf n=9$, $\;\mathbf n\cdot\mathbf n=3$.`, R`Subtract $3\mathbf n$: $(1,2,6)-(3,3,3)$.`],
          a: R`$(-2,-1,3)$. Its coordinates add to $0$, and the error is $3\mathbf n$`,
        },
        traps: [
          R`Adding up projections onto basis vectors only works if the basis is orthogonal.`,
          R`In Gram-Schmidt, project onto the **new** vectors, not the original ones.`,
          R`If $Q$ is $m\times n$ with orthonormal columns, $Q^TQ=I$, but $QQ^T$ is a projection, not $I$, when $m>n$.`,
        ],
        fig: fig.plot({ x: [-0.6, 5], y: [-0.6, 3.6], equal: true, w: 300, segs: [[-0.5, -0.25, 5, 2.5, { c: 3, w: 1.6 }], [0, 0, 2, 3, { c: 1, arrow: true, w: 2.4 }], [0, 0, 2.8, 1.4, { c: 2, arrow: true, w: 2.8 }], [2, 3, 2.8, 1.4, { dash: true }]], labels: [[0.75, 2, "b", { c: 1 }], [1.9, 0.55, "proj", { c: 2 }], [2.95, 2.4, "error"], [4.5, 1.8, "W", { c: 3 }]] }),
        figcap: R`The projection of $\mathbf b$ onto a subspace $W$ is its closest point. The error is perpendicular to $W$.`,
      },
      qs: [
        (r) => {
          let u, b, n, d;
          do { u = [r.nz(-4, 4), r.nz(-4, 4)]; b = [r.int(-5, 5), r.int(-5, 5)]; n = dot(u, u); d = dot(u, b); } while (d === 0 || f.gcd(u[0], u[1]) > 1 || u[0] * b[1] === u[1] * b[0]);
          const p = u.map((x) => (d * x) / n);
          return {
            q: R`Find the orthogonal projection of $\mathbf b=${row(b)}$ onto the line through $\mathbf0$ and $\mathbf u=${row(u)}$.`, a: u.map((x) => f.fr(d * x, n)), labels: ["x", "y"], v: near(dot(b.map((x, i) => x - p[i]), u), 0) && near(p[0] * u[1], p[1] * u[0]),
            whyfig: fig.plot({ ...(() => { const X = [0, b[0], p[0], u[0]], Y = [0, b[1], p[1], u[1]], a = (Math.max(...X) + Math.min(...X)) / 2, c = (Math.max(...Y) + Math.min(...Y)) / 2, h = Math.max(Math.max(...X) - a, Math.max(...Y) - c) + 0.8; return { x: [a - h * 1.2, a + h * 1.2], y: [c - h, c + h] }; })(), equal: true, w: 300, segs: [[-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { c: 3, w: 1.4 }], [0, 0, ...b, { c: 1, arrow: true }], [0, 0, ...p, { c: 2, arrow: true, w: 2.8 }], [...b, ...p, { dash: true }]] }),
            hint: R`$\dfrac{\mathbf b\cdot\mathbf u}{\mathbf u\cdot\mathbf u}\,\mathbf u$.`,
            why: [R`$\mathbf b\cdot\mathbf u=${d}$ and $\mathbf u\cdot\mathbf u=${n}$.`, R`$\frac{${d}}{${n}}${row(u)}=\left(${u.map((x) => f.frac(d * x, n)).join(",\\,")}\right)$.`, R`The error $\mathbf b-\operatorname{proj}$ is perpendicular to $\mathbf u$.`],
          };
        },
        (r) => {
          const u = r.int(2, 6), v = r.int(2, 6), k = r.int(-u * v + 2, u * v - 2), a = r.nz(-3, 3), b = r.nz(-3, 3), N = a * a * u * u + 2 * a * b * k + b * b * v * v;
          return {
            q: R`$\|\mathbf u\|=${u}$, $\|\mathbf v\|=${v}$ and $\langle\mathbf u,\mathbf v\rangle=${k}$ in a real inner product space. Find $\|${f.lc([a, b], ["\\mathbf u", "\\mathbf v"])}\|$.`, a: `sqrt(${N})`, v: (() => { const c = k / (u * v), V2 = [v * c, v * Math.sqrt(1 - c * c)]; return Math.hypot(a * u + b * V2[0], b * V2[1]); })(),
            hint: R`Expand $\langle\mathbf w,\mathbf w\rangle$ like a square.`,
            why: [R`$\|${f.lc([a, b], ["\\mathbf u", "\\mathbf v"])}\|^2=${a * a}\|\mathbf u\|^2${f.sg(2 * a * b)}\langle\mathbf u,\mathbf v\rangle+${b * b}\|\mathbf v\|^2$.`, R`$=${a * a}\cdot${u * u}${f.sg(2 * a * b)}\cdot${f.par(k)}+${b * b}\cdot${v * v}=${N}$.`, R`The norm is $\sqrt{${N}}$${f.root(N) === `\\sqrt{${N}}` ? "" : `$=${f.root(N)}$`}.`],
          };
        },
        (r) => {
          let u, w, e, k;
          do { u = [1, r.int(-2, 2), r.nz(-2, 2)]; e = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; k = r.nz(-3, 3); w = e.map((x, i) => x + k * u[i]); } while (dot(u, e) !== 0 || e.every((x) => x === 0));
          return {
            q: R`Apply Gram-Schmidt (without normalizing) to $\mathbf v_1=${row(u)}$, $\mathbf v_2=${row(w)}$. Find the second vector $\mathbf w_2=(x,y,z)$.`, a: e, labels: xyz, v: w.map((x, i) => x - (dot(u, w) / dot(u, u)) * u[i]),
            hint: R`$\mathbf w_2=\mathbf v_2-\dfrac{\mathbf v_2\cdot\mathbf v_1}{\mathbf v_1\cdot\mathbf v_1}\mathbf v_1$.`,
            why: [R`$\mathbf v_2\cdot\mathbf v_1=${dot(u, w)}$ and $\mathbf v_1\cdot\mathbf v_1=${dot(u, u)}$, so the factor is $${k}$.`, R`$\mathbf w_2=${row(w)}-${f.par(k)}${row(u)}=${row(e)}$.`, R`Check: $\mathbf w_2\cdot\mathbf v_1=0$.`],
          };
        },
        (r) => {
          let n, b, d, N, p;
          do { n = [r.int(1, 3), r.nz(-3, 3), r.nz(-3, 3)]; b = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; d = dot(n, b); N = dot(n, n); } while (d === 0 || f.gcd(f.gcd(n[0], n[1]), n[2]) > 1);
          p = b.map((x, i) => f.fr(x * N - d * n[i], N));
          return {
            q: R`Find the point of the plane $${f.lc(n, xyz)}=0$ closest to $${row(b)}$.`, a: p, labels: xyz, v: near(dot(p.map((x) => V(x)), n), 0) && near(Math.hypot(...b.map((x, i) => x - V(p[i]))), Math.abs(d) / Math.sqrt(N)),
            hint: R`Subtract the component along the normal vector.`,
            why: [R`$\mathbf n=${row(n)}$, $\;\mathbf b\cdot\mathbf n=${d}$, $\;\mathbf n\cdot\mathbf n=${N}$.`, R`$\mathbf b-\frac{${d}}{${N}}\mathbf n=\left(${p.map((x) => T(x)).join(",\\,")}\right)$.`, R`This is in the plane, and the error $\frac{${d}}{${N}}\mathbf n$ is perpendicular to the plane.`],
          };
        },
        (r) => {
          const X = r.pick([[-1, 0, 1], [0, 1, 2], [0, 1, 3], [-1, 0, 1, 2], [0, 1, 2, 3], [-2, -1, 1, 2]]), n = X.length, s = r.pick([-2, -1, 1, 2]), i0 = r.int(-1, 3);
          let Y, sx, sy, sxx, sxy, D;
          do { Y = X.map((x) => s * x + i0 + r.int(-2, 2)); sx = X.reduce((a, b) => a + b); sy = Y.reduce((a, b) => a + b); sxx = dot(X, X); sxy = dot(X, Y); D = n * sxx - sx * sx; } while (Y.every((y, i) => (y - Y[0]) * (X[1] - X[0]) === (Y[1] - Y[0]) * (X[i] - X[0])));
          const m = f.fr(n * sxy - sx * sy, D), c = f.fr(sxx * sy - sx * sxy, D), pl = (fn) => fig.plot({ x: [Math.min(...X) - 1, Math.max(...X) + 1], y: [Math.min(0, ...Y) - 1.5, Math.max(0, ...Y) + 1.5], h: 210, pts: X.map((x, i) => [x, Y[i]]), fns: fn ? [{ f: (x) => V(m) * x + V(c), c: 2 }] : [], segs: fn ? X.map((x, i) => [x, Y[i], x, V(m) * x + V(c), { dash: true, w: 1.2 }]) : [] });
          return {
            lv: 2, q: R`Find the least squares line $y=mx+c$ for the points ${X.map((x, i) => `$(${x},${Y[i]})$`).join(", ")}.`, a: [m, c], labels: ["m", "c"], fig: pl(false), whyfig: pl(true),
            v: (() => { const e = X.map((x, i) => Y[i] - V(m) * x - V(c)); return near(e.reduce((a, b) => a + b), 0) && near(dot(e, X), 0); })(),
            hint: R`Solve $A^TA\begin{pmatrix}m\\c\end{pmatrix}=A^T\mathbf y$, where $A$ has the $x$-values and a column of ones.`,
            why: [R`$A^TA=${M2([[sxx, sx], [sx, n]])}$ (from $\sum x^2,\sum x,n$) and $A^T\mathbf y=${f.vec([sxy, sy])}$ (from $\sum xy,\sum y$).`, R`$${f.lc([sxx, sx], ["m", "c"])}=${sxy}$ and $${f.lc([sx, n], ["m", "c"])}=${sy}$.`, R`$m=${T(m)}$, $c=${T(c)}$. The vertical errors add to $0$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), R0 = r.int(1, 5), N = a * a + b * b + c * c;
          return {
            lv: 2, q: R`Use Cauchy-Schwarz to find the largest value of $${f.lc([a, b, c], xyz)}$ when $x^2+y^2+z^2=${R0 * R0}$.`, a: `${R0}*sqrt(${N})`, v: (() => { let m = 0; for (let i = 0; i <= 400; i++) for (let j = 0; j < 800; j++) { const p = (Math.PI * i) / 400, t = (2 * Math.PI * j) / 800; m = Math.max(m, R0 * (a * Math.sin(p) * Math.cos(t) + b * Math.sin(p) * Math.sin(t) + c * Math.cos(p))); } return Math.abs(m - R0 * Math.sqrt(N)) < 1e-3 * R0 * Math.sqrt(N); })(),
            hint: R`The expression is the dot product of $(x,y,z)$ with $${row([a, b, c])}$.`,
            why: [R`$${row([a, b, c])}\cdot(x,y,z)\le\|${row([a, b, c])}\|\,\|(x,y,z)\|$.`, R`The norms are $\sqrt{${N}}$ and $${R0}$.`, R`Equality holds when $(x,y,z)$ is a positive multiple of $${row([a, b, c])}$, so the maximum is $${T(`${R0}*sqrt(${N})`)}$.`],
          };
        },
        (r) => {
          const a = r.pick([1, 2, 3, 6, -1, -2, -3, -6]), b = r.int(-3, 3), m = a + b, c = f.fr(-a, 6), an = `${m}*x+${f.par(c)}`, g = (x) => a * x * x + b * x, h = (x) => m * x - a / 6;
          return {
            lv: 3, q: R`With $\langle f,g\rangle=\int_0^1f(x)g(x)\,dx$, find the polynomial of degree at most $1$ closest to $${f.poly([a, b, 0], "x")}$.`, a: an, v: near(num.int((x) => g(x) - h(x), 0, 1), 0, 1e-6) && near(num.int((x) => x * (g(x) - h(x)), 0, 1), 0, 1e-6),
            whyfig: fig.plot({ x: [-0.1, 1.1], y: (() => { const t = [0, 0.25, 0.5, 0.75, 1, 1.1].flatMap((x) => [g(x), h(x)]); return [Math.min(0, ...t) - 0.3, Math.max(0, ...t) + 0.3]; })(), h: 200, fns: [{ f: g }, { f: h, c: 2 }] }),
            hint: R`Write it as $\alpha x+\beta$ and require the error to be orthogonal to $1$ and to $x$.`,
            why: [R`$\langle1,1\rangle=1$, $\langle1,x\rangle=\frac12$, $\langle x,x\rangle=\frac13$. The inner products of $f$ with $1$ and $x$ are $${f.frac(2 * a + 3 * b, 6)}$ and $${f.frac(3 * a + 4 * b, 12)}$.`, R`So $\frac\alpha2+\beta=${f.frac(2 * a + 3 * b, 6)}$ and $\frac\alpha3+\frac\beta2=${f.frac(3 * a + 4 * b, 12)}$.`, R`$\alpha=${m}$ and $\beta=${f.frac(-a, 6)}$. The closest line is $${T(an)}$.`],
          };
        },
        {
          lv: 2, q: R`$Q$ is a real $n\times n$ **orthogonal** matrix ($Q^TQ=I$) and $P$ is an orthogonal projection matrix ($P^2=P=P^T$). Which are always true?`,
          multi: [[R`$\|Q\mathbf x\|=\|\mathbf x\|$ for all $\mathbf x$`, true], [R`$\det Q=1$`, false], [R`$\|P\mathbf x\|\le\|\mathbf x\|$ for all $\mathbf x$`, true], [R`$I-P$ is an orthogonal projection`, true], [R`$P$ is invertible`, false], [R`$I-2P$ is an orthogonal matrix`, true]],
          hint: R`Expand $\|Q\mathbf x\|^2=\mathbf x^TQ^TQ\mathbf x$. For $I-2P$, compute its square.`,
          why: [R`$\|Q\mathbf x\|^2=\mathbf x^TQ^TQ\mathbf x=\|\mathbf x\|^2$. Reflections have $\det Q=-1$.`, R`$\|\mathbf x\|^2=\|P\mathbf x\|^2+\|\mathbf x-P\mathbf x\|^2$. $P$ is invertible only if $P=I$.`, R`$(I-P)^2=I-2P+P=I-P$, and it's symmetric. $(I-2P)^T(I-2P)=I-4P+4P=I$.`],
        },
        {
          lv: 3, q: R`Let $A$ be a real $m\times n$ matrix. Prove that $\operatorname{Null}(A^TA)=\operatorname{Null}(A)$, and deduce that $A^TA$ is invertible exactly when the columns of $A$ are linearly independent.`,
          hint: R`If $A^TA\mathbf x=\mathbf0$, multiply on the left by $\mathbf x^T$.`,
          proof: {
            model: [R`If $A\mathbf x=\mathbf0$, then $A^TA\mathbf x=A^T\mathbf0=\mathbf0$. So $\operatorname{Null}(A)\subseteq\operatorname{Null}(A^TA)$.`, R`Conversely, let $A^TA\mathbf x=\mathbf0$. Then $0=\mathbf x^TA^TA\mathbf x=(A\mathbf x)^T(A\mathbf x)=\|A\mathbf x\|^2$, so $A\mathbf x=\mathbf0$.`, R`$A^TA$ is square ($n\times n$), so it's invertible exactly when its null space is $\{\mathbf0\}$.`, R`By the first part, that happens exactly when $A\mathbf x=\mathbf0$ only for $\mathbf x=\mathbf0$, which says the columns of $A$ are independent.`],
            rubric: [R`Proves both inclusions`, R`Uses $\mathbf x^TA^TA\mathbf x=\|A\mathbf x\|^2$`, R`Notes that $A^TA$ is square, so trivial null space means invertible`, R`Translates $\operatorname{Null}A=\{\mathbf0\}$ into independent columns`],
          },
        },
      ],
    },

    canonical: {
      guide: {
        ideas: [
          R`**Spectral theorem:** a real symmetric matrix has real eigenvalues and an orthonormal basis of eigenvectors: $A=QDQ^T$ with $Q$ orthogonal.`,
          R`On unit vectors, $\mathbf x^TA\mathbf x$ ranges from $\lambda_{\min}$ to $\lambda_{\max}$ ($A$ symmetric). $A$ is **positive definite** when all $\lambda>0$, or when all leading principal minors are positive.`,
          R`**SVD:** every $A=U\Sigma V^T$. The singular values $\sigma_i\ge0$ are the square roots of the eigenvalues of $A^TA$. The largest one is the operator norm.`,
          R`**Jordan form:** over $\mathbb C$, every matrix is similar to one made of blocks with $\lambda$ on the diagonal and $1$s just above it. It is unique up to the order of the blocks.`,
          R`Number of blocks for $\lambda$: $\dim\operatorname{Null}(A-\lambda I)$. Largest block: the power of $(x-\lambda)$ in the minimal polynomial.`,
        ],
        approach: [
          R`Symmetric: find eigenvalues, then eigenvectors. Different eigenvalues give perpendicular eigenvectors automatically. Normalize at the end.`,
          R`Singular values of a $2\times2$: $\sigma_1^2+\sigma_2^2=$ sum of the squared entries, and $\sigma_1\sigma_2=|\det A|$.`,
          R`Jordan blocks: with $N=A-\lambda I$, the number of blocks of size at least $k$ is $\rank N^{k-1}-\rank N^k$.`,
          R`To count similarity classes, list partitions for each eigenvalue, then discard those that break the conditions.`,
        ],
        ex: {
          q: R`$A$ is $5\times5$ with characteristic polynomial $(x-2)^5$ and minimal polynomial $(x-2)^3$, and $\dim\operatorname{Null}(A-2I)=2$. Find its Jordan form.`,
          s: [R`Two blocks, with the larger of size $3$.`, R`Sizes add to $5$, so they are $3$ and $2$.`],
          a: R`One $3\times3$ block and one $2\times2$ block, both with $2$ on the diagonal`,
        },
        traps: [
          R`Singular values are not $|\lambda|$ in general: $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ has $\lambda=0,0$ but $\sigma=1,0$.`,
          R`Positive entries don't make a matrix positive definite: $\begin{pmatrix}1&2\\2&1\end{pmatrix}$ has $\lambda=-1$.`,
          R`Same characteristic **and** minimal polynomial doesn't always mean similar. The first failures are $4\times4$.`,
        ],
        fig: fig.plot({ x: [-3.6, 3.6], y: [-3, 3], equal: true, w: 300, par: [{ x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 2 * Math.PI], c: 3, dash: true }, { x: (t) => 2 * Math.cos(t) + Math.sin(t), y: (t) => Math.cos(t) + 2 * Math.sin(t), t: [0, 2 * Math.PI], c: 1 }], segs: [[0, 0, 2.121, 2.121, { c: 2, arrow: true, w: 2.4 }], [0, 0, -0.707, 0.707, { c: 2, arrow: true, w: 2.4 }]] }),
        figcap: R`$\begin{pmatrix}2&1\\1&2\end{pmatrix}$ maps the unit circle (dashed) to an ellipse. The half-axes have lengths $\sigma_1=3$ and $\sigma_2=1$.`,
      },
      qs: [
        (r) => {
          const m = r.pick([1, 2, 3, -1, -2, -3]), n = 1 + m * m, k = r.nz(-2, 2), l2 = r.int(-4, 4), l1 = l2 + k * n, A = [[l2 + k, k * m], [k * m, l2 + k * m * m]];
          return {
            q: R`$A=${M2(A)}$. One eigenvalue is $${l1}$. Find the other, and the $m$ for which $(1,m)$ is an eigenvector for $${l1}$.`, a: [l2, m], labels: [R`\lambda_2`, "m"], v: [A[0][0] + A[1][1] - l1, (l1 - A[0][0]) / A[0][1]],
            hint: R`The trace is the sum of the eigenvalues.`,
            why: [R`Trace: $${A[0][0] + A[1][1]}=${l1}+\lambda_2$, so $\lambda_2=${l2}$.`, R`First row of $A(1,m)^T=${l1}(1,m)^T$: $\;${A[0][0]}${st(A[0][1], "m")}=${l1}$, so $m=${m}$.`, R`Since $A$ is symmetric, the eigenvectors for $${l2}$ are perpendicular to it: multiples of $${row([-m, 1])}$.`],
          };
        },
        (r) => {
          const m = r.pick([1, 2, -1, -2]), n = 1 + m * m, k = r.nz(-2, 2), l2 = r.int(-3, 4), l1 = l2 + k * n, a = l2 + k, b = k * m, c = l2 + k * m * m, hi = Math.max(l1, l2), lo = Math.min(l1, l2), Q = (x, y) => a * x * x + 2 * b * x * y + c * y * y, ex = `${a}*x^2+${f.par(2 * b)}*x*y+${f.par(c)}*y^2`;
          const s = Math.sqrt(n), dir = [1 / s, m / s], per = [-m / s, 1 / s], M = l1 > l2 ? dir : per;
          return {
            lv: 2, q: R`Find the largest and smallest values of $${T(ex)}$ on the circle $x^2+y^2=1$.`, a: [hi, lo], labels: [R`\max`, R`\min`], v: (() => { const g = Array.from({ length: 7200 }, (_, i) => Q(Math.cos((i * Math.PI) / 3600), Math.sin((i * Math.PI) / 3600))); return Math.abs(Math.max(...g) - hi) < 1e-4 * (1 + Math.abs(hi) + 10) && Math.abs(Math.min(...g) - lo) < 2e-3; })(),
            whyfig: fig.plot({ x: [-1.7, 1.7], y: [-1.5, 1.5], equal: true, w: 280, par: [{ x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 2 * Math.PI], c: 1 }], pts: [[M[0], M[1], "max", { c: 2 }], [-M[0], -M[1], "max", { c: 2 }], [-M[1], M[0], "min", { c: 3 }], [M[1], -M[0], "min", { c: 3 }]] }),
            hint: R`Write it as $\mathbf x^TA\mathbf x$ with $A$ symmetric. Half of the $xy$ coefficient goes in each corner.`,
            why: [R`$A=${M2([[a, b], [b, c]])}$, with trace $${a + c}$ and determinant $${a * c - b * b}$.`, R`$${f.poly([1, -(a + c), a * c - b * b], "\\lambda")}=0$ gives $\lambda=${hi}$ and $\lambda=${lo}$.`, R`In coordinates along the eigenvectors the form is $${f.lc([l1, l2], ["u^2", "w^2"])}$ with $u^2+w^2=1$, so it ranges from $${lo}$ to $${hi}$.`],
          };
        },
        (r) => {
          const z = r.bool(), s = r.int(2, 6), a = r.pick([1, 2, 3, 4]), b = r.int(1, 9), c = r.int(1, 4), d = r.nz(-2, 2);
          if (z) {
            const n = a * b;
            return {
              lv: 2, q: R`For which $k$ is $${M2([[a, "k"], ["k", b]])}$ positive definite?`, iv: `(-sqrt(${n}),sqrt(${n}))`, v: [-1.01, -0.99, 0, 0.99, 1.01].map((t) => a * b - n * t * t > 0).join() === "false,true,true,true,false",
              hint: R`The leading principal minors must be positive.`,
              why: [R`The minors are $${a}>0$ and $${a}\cdot${b}-k^2$.`, R`$${n}-k^2>0$ means $|k|<${f.root(n)}$.`, R`At $k=\pm${f.root(n)}$ the determinant is $0$, so the matrix is only positive semidefinite.`],
            };
          }
          const e = d * d + s;
          return {
            lv: 2, q: R`For which $k$ is $${M2([[1, d, 0], [d, e, c], [0, c, "k"]])}$ positive definite?`, iv: `(${f.fr(c * c, s)},inf)`, v: near(f.det([[1, d, 0], [d, e, c], [0, c, (c * c) / s]]), 0),
            hint: R`Use the three leading principal minors.`,
            why: [R`$1>0$, and $1\cdot${e}-${d * d}=${s}>0$.`, R`The determinant is $${s}k-${c * c}$.`, R`It's positive for $k>${f.frac(c * c, s)}$.`],
          };
        },
        (r) => {
          let A, t, D, s;
          do { A = rnd(r, 2, 2, 5); t = dot(A.flat(), A.flat()); D = f.det(A); s = Math.sqrt(t * t - 4 * D * D); } while (A.flat().filter((x) => x === 0).length > 1 || D === 0 || s === 0 || !Number.isInteger(s));
          const p = (t + s) / 2, q = (t - s) / 2, G = mul(tr(A), A);
          return {
            lv: 2, q: R`Find the singular values of $${M2(A)}$.`, set: [`sqrt(${p})`, `sqrt(${q})`], v: near(Math.max(...Array.from({ length: 3600 }, (_, i) => Math.hypot(...mv(A, [Math.cos((i * Math.PI) / 3600), Math.sin((i * Math.PI) / 3600)])))), Math.sqrt(p), 1e-5) && near(p * q, D * D),
            hint: R`They are the square roots of the eigenvalues of $A^TA$.`,
            why: [R`$A^TA=${M2(G)}$, with trace $${t}$ and determinant $(${D})^2=${D * D}$.`, R`$${f.poly([1, -t, D * D], "\\lambda")}=(\lambda-${p})(\lambda-${q})$.`, R`$\sigma_1=${f.root(p)}$ and $\sigma_2=${f.root(q)}$. Their product is $|\det A|=${Math.abs(D)}$.`],
          };
        },
        (r) => {
          const [c, b, a] = r.sample([1, 2, 3, 4, 5, 6, 7, 8], 3).sort((x, y) => x - y);
          return {
            lv: 2, q: R`A real $3\times3$ matrix $A$ has singular values $${a},${b},${c}$. Find $|\det A|$, the operator norms $\|A\|$ and $\|A^{-1}\|$, and the smallest possible $\|A-B\|$ over matrices $B$ of rank $1$.`, a: [a * b * c, a, f.fr(1, c), b], labels: [R`|\det A|`, R`\|A\|`, R`\|A^{-1}\|`, R`\min\|A-B\|`],
            hint: R`Write $A=U\Sigma V^T$. Orthogonal matrices change neither lengths nor $|\det|$.`,
            why: [R`$|\det A|=${a}\cdot${b}\cdot${c}=${a * b * c}$, since $|\det U|=|\det V|=1$.`, R`$\|A\|$ is the largest stretch, $${a}$. $A^{-1}$ has singular values $\frac1{${a}},\frac1{${b}},${f.frac(1, c)}$, so $\|A^{-1}\|=${f.frac(1, c)}$.`, R`The best rank $1$ matrix keeps only the $\sigma_1$ part. What remains has largest singular value $\sigma_2=${b}$ (Eckart-Young).`],
          };
        },
        (r) => {
          const part = r.pick([[3, 2, 1], [3, 1, 1], [2, 2, 1], [3, 2], [4, 1], [2, 2, 2], [3, 3], [4, 2], [4, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1], [5, 2], [3, 2, 2]]), n = part.reduce((a, b) => a + b), a = r.nz(-4, 5), rk = (k) => part.reduce((s, p) => s + Math.max(0, p - k), 0), K = part.length, mx = part[0];
          const J = Array.from({ length: n }, () => Array(n).fill(0)); let o = 0; part.forEach((p) => { for (let i = 0; i < p - 1; i++) J[o + i][o + i + 1] = 1; o += p; });
          let W = J, rs = [];
          for (let k = 1; k <= mx; k++) { rs.push(rank(W)); W = mul(W, J); }
          const c2 = part.filter((p) => p >= 2).length, ones = part.filter((p) => p === 1).length;
          return {
            lv: 3, q: R`$A$ is $${n}\times${n}$ with only the eigenvalue $${a}$. With $N=${sh(a)}$: ${rs.map((x, i) => `$\\rank N${i ? `^${i + 1}` : ""}=${x}$`).join(", ")}. Find the number of Jordan blocks, the size of the largest, and the number of $1\times1$ blocks.`, a: [K, mx, ones], labels: [R`\text{blocks}`, R`\text{largest}`, R`1\times1`], v: [n - rk(1), rs.indexOf(0) + 1, n - 2 * rk(1) + rk(2)],
            hint: R`The number of blocks of size at least $k$ is $\rank N^{k-1}-\rank N^k$, with $N^0=I$.`,
            why: [R`Blocks: $\dim\operatorname{Null}N=${n}-${rs[0]}=${K}$.`, R`$N^{${mx}}=0$ is the first zero power, so the largest block has size $${mx}$.`, R`Blocks of size at least $2$: $\rank N-\rank N^2=${c2}$, so $${K}-${c2}=${ones}$ have size $1$. The sizes are $${part.join(",")}$.`],
          };
        },
        (r) => {
          const pt = (n, m) => (n === 0 ? 1 : m === 0 ? 0 : pt(n, m - 1) + (n >= m ? pt(n - m, m) : 0)), p = r.int(3, 6), q = r.int(2, 4), a = r.int(0, 3), b = -r.int(1, 3), z = r.bool(), m = r.int(2, p - 1), wa = a === 0 ? "x" : `(x-${a})`, wb = `(x+${-b})`;
          const list = (n, M) => { const o = []; const g = (l, k, acc) => { if (!l) o.push(acc.join("+")); for (let i = Math.min(l, k); i > 0; i--) g(l - i, i, [...acc, i]); }; g(n, M, []); return o; };
          const A1 = list(p, p), A2 = list(p, m).filter((x) => +x[0] === m), B1 = list(q, q);
          return z
            ? { lv: 3, q: R`How many similarity classes of complex matrices have characteristic polynomial $${wa}^${p}${wb}^${q}$?`, a: A1.length * B1.length, v: pt(p, p) * pt(q, q), hint: R`For each eigenvalue, the block sizes form a partition of its multiplicity.`, why: [R`For $\lambda=${a}$: partitions of $${p}$, namely $${A1.length}$ (${A1.map((x) => `$${x}$`).join(", ")}).`, R`For $\lambda=${b}$: partitions of $${q}$, namely $${B1.length}$.`, R`The choices are independent: $${A1.length}\cdot${B1.length}=${A1.length * B1.length}$.`] }
            : { lv: 3, q: R`How many similarity classes of complex matrices have characteristic polynomial $${wa}^${p}${wb}^${q}$ and minimal polynomial $${wa}^${m}${wb}$?`, a: A2.length, v: pt(p - m, m), hint: R`The minimal polynomial gives the size of the largest block for each eigenvalue.`, why: [R`For $\lambda=${b}$ all blocks have size $1$: one way.`, R`For $\lambda=${a}$: partitions of $${p}$ with largest part exactly $${m}$: ${A2.map((x) => `$${x}$`).join(", ")}.`, R`Total: $${A2.length}$.`] };
        },
        {
          lv: 3, q: R`Which statements are always true?`,
          multi: [[R`Every real symmetric matrix is diagonalizable over $\R$`, true], [R`Every complex symmetric matrix ($A^T=A$) is diagonalizable`, false], [R`$A$ is diagonalizable over $\mathbb C$ exactly when its minimal polynomial has no repeated roots`, true], [R`$A^TA$ and $AA^T$ have the same nonzero eigenvalues`, true], [R`$4\times4$ matrices with equal characteristic and minimal polynomials are similar`, false]],
          hint: R`For complex symmetric matrices, look at $\begin{pmatrix}1&i\\i&-1\end{pmatrix}$. For $4\times4$, compare block sizes $2,2$ and $2,1,1$.`,
          why: [R`Real symmetric matrices are covered by the spectral theorem. But $\begin{pmatrix}1&i\\i&-1\end{pmatrix}$ is symmetric, nonzero, and has square $0$, so it isn't diagonalizable.`, R`No repeated roots in the minimal polynomial means all Jordan blocks have size $1$.`, R`If $A^TA\mathbf v=\lambda\mathbf v$ with $\lambda\ne0$, then $AA^T(A\mathbf v)=\lambda A\mathbf v$ and $A\mathbf v\ne\mathbf0$.`, R`With all eigenvalues $0$, block sizes $2,2$ and $2,1,1$ share $x^4$ and $x^2$, but have ranks $2$ and $1$.`],
        },
        {
          lv: 2, q: R`Let $A$ be a real symmetric matrix. Prove that (a) every eigenvalue of $A$ is real, and (b) eigenvectors for different eigenvalues are orthogonal.`,
          hint: R`(a) Let $A\mathbf v=\lambda\mathbf v$ with $\mathbf v\in\mathbb C^n$, and compute $\overline{\mathbf v}^TA\mathbf v$ in two ways.`,
          proof: {
            model: [R`**(a)** Let $A\mathbf v=\lambda\mathbf v$ with $\mathbf v\in\mathbb C^n$, $\mathbf v\ne\mathbf0$. Then $\overline{\mathbf v}^TA\mathbf v=\lambda\,\overline{\mathbf v}^T\mathbf v=\lambda\|\mathbf v\|^2$.`, R`Conjugating $A\mathbf v=\lambda\mathbf v$ gives $A\overline{\mathbf v}=\bar\lambda\overline{\mathbf v}$ since $A$ is real. Since $A^T=A$, $\overline{\mathbf v}^TA=(A\overline{\mathbf v})^T=\bar\lambda\overline{\mathbf v}^T$, so $\overline{\mathbf v}^TA\mathbf v=\bar\lambda\|\mathbf v\|^2$.`, R`As $\|\mathbf v\|^2>0$, $\lambda=\bar\lambda$, so $\lambda$ is real.`, R`**(b)** Let $A\mathbf v=\lambda\mathbf v$, $A\mathbf w=\mu\mathbf w$, $\lambda\ne\mu$. Then $\lambda\,\mathbf v^T\mathbf w=(A\mathbf v)^T\mathbf w=\mathbf v^TA\mathbf w=\mu\,\mathbf v^T\mathbf w$.`, R`So $(\lambda-\mu)\mathbf v^T\mathbf w=0$ and $\mathbf v^T\mathbf w=0$.`],
            rubric: [R`Works with a possibly complex eigenvector and its conjugate`, R`Uses both that $A$ is real and that $A^T=A$`, R`Divides by $\|\mathbf v\|^2\ne0$`, R`Part (b): moves $A$ across the dot product and uses $\lambda\ne\mu$`],
          },
        },
        {
          lv: 3, q: R`Let $A$ be a real symmetric $n\times n$ matrix with $A^k=I$ for some integer $k\ge1$. Prove that $A^2=I$.`,
          hint: R`What can the eigenvalues be?`,
          proof: {
            model: [R`By the spectral theorem, $A=QDQ^T$ with $Q$ orthogonal and $D$ diagonal with real entries $\lambda_1,\dots,\lambda_n$.`, R`Then $I=A^k=QD^kQ^T$, so $D^k=Q^TIQ=I$ and $\lambda_i^k=1$ for each $i$.`, R`Each $\lambda_i$ is real with $|\lambda_i|^k=1$, so $|\lambda_i|=1$ and $\lambda_i=\pm1$.`, R`Hence $D^2=I$ and $A^2=QD^2Q^T=QQ^T=I$.`],
            rubric: [R`Uses the spectral theorem, so $A$ is diagonalizable with real eigenvalues`, R`Shows $\lambda_i^k=1$`, R`Concludes $\lambda_i=\pm1$ because $\lambda_i$ is real`, R`Returns to $A$ through the diagonalization`],
          },
        },
      ],
    },
  });
})();
