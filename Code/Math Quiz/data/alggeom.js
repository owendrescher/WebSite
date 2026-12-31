/* Algebraic Geometry */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const isSq = (n) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  const facTex = (n) => f.factor(n).map(([p, e]) => (e > 1 ? p + "^{" + e + "}" : p)).join(R`\cdot`);
  const C2 = (n) => (n * (n - 1)) / 2;
  const ratRoot = (cs) => { const c = Math.abs(cs[cs.length - 1]); for (let d = 1; d <= c; d++) if (c % d === 0 && (f.polyV(cs, d) === 0 || f.polyV(cs, -d) === 0)) return true; return c === 0; };
  /* projective points over F_p, normalized */
  const proj = (n, p) => { const o = [], go = (v) => { if (v.length === n + 1) { const i = v.findIndex((x) => x); if (i >= 0 && v[i] === 1) o.push(v); return; } for (let x = 0; x < p; x++) go([...v, x]); }; go([]); return o; };
  const sing = (F, p, n = 2) => proj(n, p).filter((v) => f.mod(F(...v), p) === 0 && v.every((_, i) => { /* formal partial via dual numbers: F(v+e_i t) mod t^2 by interpolation over many t */ return f.mod(F.d[i](...v), p) === 0; }));
  const pol = (g, ...d) => { g.d = d; return g; };
  const lin = (c, v = "x") => "(" + f.poly([1, -c], v) + ")";
  const pow = (b, e) => b + (e === 1 ? "" : "^{" + e + "}");

  const nodeFig = (o = {}) => fig.plot({ x: [-1.5, 1.6], y: [-2, 2], nonum: true, h: 180, w: 250, par: [{ x: (t) => t * t - 1, y: (t) => t * (t * t - 1), t: [-1.6, 1.6], c: 1 }], pts: [[0, 0, "", { c: 2 }]], alt: "Nodal cubic", ...o });
  const ellPar = (g, lo, hi) => ({ x: (t) => lo + (hi - lo) * t * t, y: (t) => Math.sign(t) * Math.sqrt(Math.max(0, g(lo + (hi - lo) * t * t))), t: [-1, 1], c: 1 });

  MQ.add("alggeom", {
    /* ============================================================ */
    affine: {
      guide: {
        ideas: [
          R`$k$ is algebraically closed. $V(J)=\{a\in\mathbb A^n:g(a)=0\ \forall g\in J\}$ are the closed sets of the **Zariski topology**, and $I(V(J))=\sqrt J$.`,
          R`$X$ is **irreducible** if it isn't a union of two proper closed subsets, if and only if $I(X)$ is prime. Every closed set is a finite union of irreducible components, uniquely.`,
          R`The **coordinate ring** $k[X]=k[x_1,\dots,x_n]/I(X)$ is the ring of regular functions on $X$. On the open set $D(g)$ the regular functions are $k[X][\frac1g]$.`,
          R`$X\mapsto k[X]$ is an anti-equivalence between affine varieties and finitely generated reduced $k$-algebras. So $X\cong Y$ if and only if $k[X]\cong k[Y]$.`,
          R`$\varphi:X\to Y$ has dense image if and only if $\varphi^*:k[Y]\to k[X]$ is injective. $\varphi$ is a closed embedding if and only if $\varphi^*$ is surjective.`,
        ],
        approach: [
          R`Components: factor equations and split into cases. $V(fg,h)=V(f,h)\cup V(g,h)$. Then discard pieces inside others.`,
          R`Irreducible? Show the coordinate ring is a domain, or exhibit $X$ as the image of an irreducible variety.`,
          R`Isomorphic to $\mathbb A^1$? Check whether $k[X]\cong k[t]$: look at units, at factoriality, at smoothness.`,
          R`To disprove "affine", compute the global functions and compare with a known affine variety that has the same ring.`,
        ],
        ex: [{
          q: R`Find the irreducible components of $V(x^2-yz,\ xz-x)\subset\mathbb A^3$.`,
          s: [R`$x(z-1)=0$, so $x=0$ or $z=1$.`, R`If $x=0$, then $yz=0$: the lines $V(x,y)$ and $V(x,z)$.`, R`If $z=1$, then $y=x^2$: a parabola in the plane $z=1$, isomorphic to $\mathbb A^1$.`],
          a: R`Three components, each of dimension $1$`,
        }],
        traps: [
          R`The Zariski topology on $\mathbb A^2$ isn't the product topology. The diagonal is closed, but $\mathbb A^1$ isn't Hausdorff.`,
          R`Nonempty open subsets of an irreducible variety are dense. Two of them always meet.`,
          R`The image of a morphism needn't be closed: $V(xy-1)\to\mathbb A^1$, $(x,y)\mapsto x$, misses $0$.`,
        ],
        fig: fig.plot({ x: [-3, 3], y: [-3, 3], nonum: true, h: 200, w: 220, fns: [{ f: (x) => 1 / x, c: 1 }], segs: [[0, -0.15, 0, 0.15, { c: 2, w: 3 }]], pts: [[0, 0, "missed", { c: 2, open: true, dx: 34, dy: 13 }]], alt: "Hyperbola projecting to the x-axis minus the origin" }),
        figcap: R`$V(xy-1)\cong\mathbb A^1\setminus0$ projects onto the $x$-axis without the origin.`,
      },
      qs: [
        (r) => {
          const L = [[R`V(xy,xz)`, 3, 2, 2, R`$x=0$, or $y=z=0$: a plane and a line not inside it.`], [R`V(xyz)`, 3, 3, 2, R`Three coordinate planes.`], [R`V(xy,yz,xz)`, 3, 3, 1, R`At most one coordinate is nonzero: the three axes.`], [R`V(x^2-yz,xz-x)`, 3, 3, 1, R`$x=0$ gives two lines and $z=1$ gives the parabola $y=x^2$.`], [R`V(y^2-x^3)`, 2, 1, 1, R`It is the image of $t\mapsto(t^2,t^3)$, so it is irreducible.`], [R`V(x^2y-xy^2)`, 2, 3, 1, R`$xy(x-y)=0$: three lines through the origin.`], [R`V(x^2-1,y^2-y)`, 2, 4, 0, R`$x=\pm1$ and $y\in\{0,1\}$: four points.`], [R`V(y-x^2,z-x^3)`, 3, 1, 1, R`It is the image of $t\mapsto(t,t^2,t^3)$, the twisted cubic.`], [R`V(xy-xz)`, 3, 2, 2, R`$x(y-z)=0$: two planes.`]], [X, n, c, d, w] = r.pick(L);
          return { q: R`Over $\C$, how many irreducible components does $${X}\subset\mathbb A^{${n}}$ have, and what is its dimension?`, a: [c, d], labels: [R`\text{components}`, R`\dim`], hint: R`Factor the equations and split into cases.`, why: [R`A product vanishes when one factor does, so split into cases and drop any piece contained in another.`, w, R`So there ${c === 1 ? "is $1$ component" : R`are $${c}$ components`} and the dimension is $${d}$.`] };
        },
        (r) => {
          const p = r.nz(-5, 5), tan = r.bool(0.35); let s; if (tan) s = 2 * Math.abs(p) * r.pick([1, -1]); else do { s = r.int(-9, 9); } while (Math.abs(s) === 2 * Math.abs(p)); const A = s + 2 * p, B = s - 2 * p, n = A === 0 || B === 0 ? 2 : 4;
          const roots = new Set(); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([e, g]) => { const rt = (x, k) => (x >= 0 ? [k * Math.sqrt(x), 0] : [0, k * Math.sqrt(-x)]), u = rt(A, e), v = rt(B, g); roots.add([u[0] + v[0], u[1] + v[1], u[0] - v[0], u[1] - v[1]].map((x) => (Math.round(x * 1e6) / 1e6 + 0).toFixed(5)).join().replace(/-0\.00000/g, "0.00000")); });
          return {
            q: R`Over $\C$, how many points does $V(x^2+y^2${f.sg(-s)},\ xy${f.sg(-p)})\subset\mathbb A^2$ have?`, a: n, v: roots.size, hint: R`Compute $(x+y)^2$ and $(x-y)^2$.`,
            why: [R`$(x+y)^2=${s}+2\cdot${f.par(p)}=${A}$ and $(x-y)^2=${s}-2\cdot${f.par(p)}=${B}$.`, n === 4 ? R`Both are nonzero, so $x+y$ and $x-y$ have two values each.` : R`One of these is $0$ and the other isn't, so there are $1\cdot2$ choices.`, R`$(x,y)$ is determined by $(x+y,x-y)$, so there are $${n}$ points.${n === 2 ? " Each counts with multiplicity $2$: the curves are tangent there." : ""}`],
          };
        },
        {
          lv: 2, q: R`Over $\C$, which of these are isomorphic to $\mathbb A^1$?`,
          multi: [[R`$V(y-x^2)\subset\mathbb A^2$`, true], [R`$V(xy-1)\subset\mathbb A^2$`, false], [R`$V(y^2-x^3)\subset\mathbb A^2$`, false], [R`$V(y-x^2,z-x^3)\subset\mathbb A^3$`, true], [R`$V(x-y^3+y)\subset\mathbb A^2$`, true], [R`$V(y^2-x^2)\subset\mathbb A^2$`, false]],
          hint: R`Compute each coordinate ring and compare with $\C[t]$.`,
          why: [R`Graphs are isomorphic to their domain: $\C[x,y]/(y-x^2)\cong\C[x]$, and $\C[x,y]/(x-y^3+y)\cong\C[y]$. The twisted cubic is a graph over the $x$-axis.`, R`$\C[x,x^{-1}]$ has nonconstant units and $\C[t]$ doesn't.`, R`$\C[t^2,t^3]$ isn't integrally closed. $V(y^2-x^2)$ is two lines, so it is reducible.`],
        },
        {
          lv: 2, q: R`$X$ is an irreducible affine variety over $k=\bar k$ with $\dim X\ge1$. Which are true?`,
          multi: [[R`Any two nonempty open subsets of $X$ intersect`, true], [R`Every nonempty open subset of $X$ is affine`, false], [R`$D(g)\subset X$ is affine for every $0\neq g\in k[X]$`, true], [R`The Zariski topology on $X$ is Hausdorff`, false], [R`$X$ is compact (every open cover has a finite subcover)`, true], [R`A regular function vanishing on a nonempty open subset of $X$ is $0$`, true]],
          hint: R`For the second, remove a point from a surface.`,
          why: [R`Two disjoint nonempty opens would make $X$ the union of two proper closed sets. This rules out Hausdorff as well.`, R`$D(g)$ has coordinate ring $k[X][1/g]$: it is $V(tg-1)\subset X\times\mathbb A^1$. But $\mathbb A^2\setminus\{0\}$ isn't affine.`, R`The zero set of $g$ is closed. If it contains a dense open set, it is everything.`],
        },
        {
          lv: 3, q: R`Let $U=\mathbb A^2\setminus\{(0,0)\}$ over $k=\bar k$. Order the steps proving $U$ isn't affine.`,
          order: [R`$U=D(x)\cup D(y)$, so a regular function on $U$ restricts to $g_1\in k[x,y][\frac1x]$ and $g_2\in k[x,y][\frac1y]$.`, R`They agree on $D(xy)$, so $g_1=\frac a{x^m}=\frac b{y^n}$ in $k(x,y)$, and $k[x,y]$ is a UFD.`, R`So $x^m\mid a$, and the function is a polynomial. Hence $\mathcal O(U)=k[x,y]$.`, R`If $U$ were affine, the inclusion $U\to\mathbb A^2$, which induces an isomorphism on rings of functions, would be an isomorphism.`, R`The inclusion isn't surjective, so $U$ isn't affine.`],
          why: [R`Cover $U$ by two affine opens on which functions are known.`, R`Unique factorization shows that no denominators survive: removing a point of codimension $2$ adds no functions.`, R`The equivalence between affine varieties and their rings turns an isomorphism of rings into one of varieties, which is contradicted by the missing point.`],
        },
        {
          lv: 2, q: R`Claim: the image of a morphism of affine varieties is closed. Where does this argument fail for $\varphi:X\to Y$?`,
          mc: [R`Let $J=\ker(\varphi^*:k[Y]\to k[X])$.`, R`Every $g\in J$ vanishes on $\varphi(X)$, so $\varphi(X)\subseteq V(J)$.`, R`$k[Y]/J\hookrightarrow k[X]$, so every point of $V(J)$ is the image of a point of $X$.`, R`So $\varphi(X)=V(J)$ is closed.`], keep: true, ans: 2,
          hint: R`Test $X=V(xy-1)$ and $Y=\mathbb A^1$.`,
          why: [R`An injective ring map gives a map with **dense** image, not a surjective one.`, R`For $k[x]\subset k[x,x^{-1}]$, $J=0$ and $V(J)=\mathbb A^1$, but $0$ isn't in the image.`, R`If $k[X]$ is integral over $k[Y]/J$, lying over applies and the image is closed. That is why finite morphisms are closed.`],
        },
        (r) => {
          const n = r.int(2, 3), a = Array.from({ length: n }, () => r.int(2, 4)), tot = a.reduce((x, y) => x * y, 1), dele = r.int(1, 2), V0 = ["x", "y", "z"].slice(0, n);
          return {
            q: R`$X\subset\mathbb A^{${n}}$ is the set of points with $${V0.map((v, i) => `${v}\\in\\{1,\\dots,${a[i]}\\}`).join(R`,\ `)}$, with $${dele}$ of those points removed. What is $\dim_\C\C[X]$?`, a: tot - dele, v: (() => { let c = 0; const go = (i) => { if (i === n) { c++; return; } for (let k = 0; k < a[i]; k++) go(i + 1); }; go(0); return c - dele; })(), hint: R`What are the regular functions on a finite set of points?`,
            why: [R`$X$ has $${a.join(R`\cdot`)}-${dele}=${tot - dele}$ points.`, R`For a finite set, interpolation shows every function is a polynomial function, so $\C[X]\cong\C^{|X|}$.`, R`Equivalently $I(X)=\bigcap\mathfrak m_P$, and CRT gives $\C[X]\cong\prod_P\C$. The dimension is $${tot - dele}$.`],
          };
        },
        {
          lv: 3, q: R`Prove that a nonempty algebraic set $X\subseteq\mathbb A^n$ is irreducible if and only if $I(X)$ is a prime ideal.`,
          hint: R`Translate $fg\in I(X)$ into $X\subseteq V(f)\cup V(g)$. Use $V(I(X))=X$.`,
          proof: {
            model: [R`$X\neq\varnothing$, so $1\notin I(X)$ and $I(X)$ is a proper ideal. Also $V(I(X))=X$ because $X$ is closed.`, R`Suppose $X$ is irreducible and $fg\in I(X)$. Each point of $X$ is a zero of $f$ or of $g$, so $X=(X\cap V(f))\cup(X\cap V(g))$, a union of closed sets.`, R`By irreducibility one of them, say $X\cap V(f)$, is all of $X$. So $f$ vanishes on $X$: $f\in I(X)$. Hence $I(X)$ is prime.`, R`Conversely suppose $X=X_1\cup X_2$ with $X_i\subsetneq X$ closed. Then $I(X_i)\supsetneq I(X)$, since equality would give $X_i=V(I(X_i))=V(I(X))=X$.`, R`Choose $f_i\in I(X_i)\setminus I(X)$. Then $f_1f_2$ vanishes on $X_1\cup X_2=X$, so $f_1f_2\in I(X)$ with neither factor in $I(X)$. So $I(X)$ isn't prime.`],
            rubric: [R`Turns $fg\in I(X)$ into a decomposition of $X$ into closed sets`, R`Uses irreducibility to conclude $f$ or $g$ is in $I(X)$`, R`For the converse, uses $V(I(X_i))=X_i$ to get a strictly larger ideal`, R`Multiplies $f_1f_2$ and concludes $I(X)$ isn't prime`],
          },
        },
      ],
    },

    /* ============================================================ */
    projective: {
      guide: {
        ideas: [
          R`$\P^n=(k^{n+1}\setminus0)/k^\times$ is covered by charts $U_i=\{x_i\ne0\}\cong\mathbb A^n$. Closed sets are zero sets of **homogeneous** ideals.`,
          R`**Projective Nullstellensatz** ($k=\bar k$). $V(J)=\varnothing$ in $\P^n$ if and only if $\sqrt J\supseteq(x_0,\dots,x_n)$. Otherwise $I(V(J))=\sqrt J$.`,
          R`Regular functions on a connected projective variety are constant. The image of a projective variety under a morphism is closed.`,
          R`**Veronese** $v_d:\P^n\hookrightarrow\P^N$, $N=\binom{n+d}d-1$, has image of degree $d^n$. **Segre** $\P^m\times\P^n\hookrightarrow\P^{mn+m+n}$ has image of degree $\binom{m+n}m$.`,
          R`**Dimension:** closed irreducible $X,Y\subseteq\P^n$ with $\dim X+\dim Y\ge n$ always meet, and each component of $X\cap Y$ has dimension at least $\dim X+\dim Y-n$.`,
        ],
        approach: [
          R`Homogenize an affine equation with a new variable $z$, then set $z=0$ to find points at infinity.`,
          R`Work chart by chart: set one coordinate to $1$. Use a chart containing the point you care about.`,
          R`Parameter counts: forms of degree $d$ in $n+1$ variables have dimension $\binom{n+d}d$. Passing through a point is one linear condition.`,
          R`Over $\F_q$, count points by counting solutions in $\F_q^{n+1}\setminus0$ and dividing by $q-1$.`,
        ],
        ex: [{
          q: R`Find the points at infinity of $xy=1$ and of $y=x^2$ in $\P^2$.`,
          s: [R`$xy=z^2$ at $z=0$: $xy=0$, so $[1:0:0]$ and $[0:1:0]$.`, R`$yz=x^2$ at $z=0$: $x^2=0$, so $[0:1:0]$ only, where the conic is tangent to the line at infinity.`],
          a: R`Two points for the hyperbola, one for the parabola. In $\P^2$ both are smooth conics.`,
        }],
        traps: [
          R`A homogeneous polynomial isn't a function on $\P^n$. Only its vanishing makes sense, and so do ratios of equal degree.`,
          R`Homogenizing generators of an ideal may not give the projective closure. The twisted cubic needs $3$ quadrics, not the $2$ you get from $y-x^2$, $z-x^3$.`,
          R`$(1)$ and $(x_0,\dots,x_n)$ both define the empty set in $\P^n$.`,
        ],
        fig: fig.draw(320, 170, [
          P.line(20, 130, 300, 130, { c: 0 }), P.text(300, 146, "z = 1", { size: 12 }), P.dot(160, 30, "0", { c: 0, dx: 12, dy: -6 }),
          ...[[60, 1], [130, 1], [230, 1]].map(([x]) => P.line(160 + (160 - x) * 0.15, 30 - 15, 160 + (x - 160) * 1.3, 160, { c: 1, w: 1.6 }) + P.dot(x, 130, "", { c: 2 })), P.line(20, 30, 300, 30, { c: 2, dash: true }), P.text(60, 18, "point at infinity", { c: 2, size: 12 }),
        ], "Lines through the origin as points of the projective line"),
        figcap: R`$\P^1$: lines through $0$ meet $z=1$ in one point, except the horizontal one, which is the point at infinity.`,
      },
      qs: [
        (r) => {
          const L = [["y=x^2", "yz=x^2", "x^2", 1], ["xy=1", "xy=z^2", "xy", 2], ["y^2=x^3+x", "y^2z=x^3+xz^2", "x^3", 1], ["x^3+y^3=1", "x^3+y^3=z^3", "x^3+y^3", 3], ["x^2-4y^2=1", "x^2-4y^2=z^2", "x^2-4y^2", 2], ["y^2=x^4+1", "y^2z^2=x^4+z^4", "x^4", 1], ["x^2+y^2=1", "x^2+y^2=z^2", "x^2+y^2", 2], ["x^2y=x+1", "x^2y=xz^2+z^3", "x^2y", 2], ["x^4+y^4=x", "x^4+y^4=xz^3", "x^4+y^4", 4], ["x^3=xy^2+1", "x^3=xy^2+z^3", "x^3-xy^2", 3]], [A, H, T, n] = r.pick(L);
          return { q: R`How many points at infinity does the projective closure in $\P^2_\C$ of $${A}$ have?`, a: n, hint: R`Homogenize with $z$ and set $z=0$. Count distinct linear factors of the top-degree part.`, why: [R`Homogenize: $${H}$.`, R`Setting $z=0$ leaves $${T}=0$.`, R`Over $\C$ this form has $${n}$ distinct linear factor${n > 1 ? "s" : ""}, so there ${n > 1 ? "are" : "is"} $${n}$ point${n > 1 ? "s" : ""} $[x:y:0]$.`] };
        },
        (r) => {
          const n = r.int(1, 4), d = r.int(2, n > 2 ? 3 : 5), N = f.binom(n + d, d) - 1; let c = 0; const go = (i, s) => { if (i === n) { c++; return; } for (let k = 0; k <= s; k++) go(i + 1, s - k); }; go(0, d);
          return { q: R`The Veronese map $v_{${d}}:\P^{${n}}\to\P^N$ uses all monomials of degree $${d}$. Find $N$ and the degree of the image.`, a: [N, d ** n], labels: ["N", R`\deg`], v: [c - 1, d ** n], hint: R`Count monomials. For the degree, intersect with $${n}$ general hyperplanes and pull back to $\P^{${n}}$.`, why: [R`There are $\binom{${n}+${d}}{${d}}=${N + 1}$ monomials of degree $${d}$ in $${n + 1}$ variables, so $N=${N}$.`, R`Hyperplanes in $\P^N$ pull back to hypersurfaces of degree $${d}$ in $\P^{${n}}$.`, R`$${n}$ general ones meet in $${d}^{${n}}=${d ** n}$ points (Bezout), which is the degree of the image.`] };
        },
        (r) => {
          const q = r.pick([2, 3, 5]), L = [["xy=z^2", 2, (x, y, z) => x * y - z * z, (q) => q + 1, R`a smooth conic with a rational point, so it is isomorphic to $\P^1$: $q+1$ points`], ["xw=yz", 3, (x, y, z, w) => x * w - y * z, (q) => (q + 1) ** 2, R`the image of $\P^1\times\P^1$ under the Segre map: $(q+1)^2$ points`], ["xyz=0", 2, (x, y, z) => x * y * z, (q) => 3 * q, R`three lines with $q+1$ points each, meeting pairwise in $3$ points: $3(q+1)-3=3q$`], ["xy=z^2", 3, (x, y, z) => x * y - z * z, (q) => q * q + q + 1, R`a cone over a conic: the vertex $[0:0:0:1]$ and $q$ more points on each of $q+1$ lines, so $q(q+1)+1$`], ["y^2z=x^3", 2, (x, y, z) => y * y * z - x ** 3, (q) => q + 1, R`parametrized bijectively by $[s:t]\mapsto[s^2t:s^3:t^3]$: $q+1$ points`]], [E, n, F, g, w] = r.pick(L);
          return { lv: 2, q: R`How many points over $\F_{${q}}$ does the projective variety $${E}$ in $\P^{${n}}$ have?`, a: g(q), v: proj(n, q).filter((v) => f.mod(F(...v), q) === 0).length, hint: R`Recognize the variety, or count solutions in $\F_{${q}}^{${n + 1}}\setminus0$ and divide by $${q - 1}$.`, why: [R`$|\P^{m}(\F_q)|=q^m+\dots+q+1$.`, R`This variety is ${w}.`, R`With $q=${q}$: $${g(q)}$.`] };
        },
        (r) => {
          const m = r.int(1, 3), n = r.int(1, 4), N = m * n + m + n; let pth = Array.from({ length: m + 1 }, () => Array(n + 1).fill(1)); for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) pth[i][j] = pth[i - 1][j] + pth[i][j - 1];
          return { lv: 2, q: R`The Segre embedding sends $\P^{${m}}\times\P^{${n}}$ into $\P^N$. Find $N$ and the degree of the image.`, a: [N, f.binom(m + n, m)], labels: ["N", R`\deg`], v: [(m + 1) * (n + 1) - 1, pth[m][n]], hint: R`The hyperplane class pulls back to $h_1+h_2$. Compute $(h_1+h_2)^{${m + n}}$.`, why: [R`The coordinates are the products $x_iy_j$: $${m + 1}\cdot${n + 1}=${N + 1}$ of them, so $N=${N}$.`, R`Let $h_1,h_2$ be the hyperplane classes, with $h_1^{${m + 1}}=0=h_2^{${n + 1}}$ and $h_1^{${m}}h_2^{${n}}=1$.`, R`$(h_1+h_2)^{${m + n}}=\binom{${m + n}}{${m}}h_1^{${m}}h_2^{${n}}$, so the degree is $${f.binom(m + n, m)}$.`] };
        },
        (r) => {
          const n = r.int(4, 8), k = r.int(2, n - 2), q = 2; return { lv: 2, q: R`Let $G(${k},${n})$ be the Grassmannian of $${k}$-dimensional subspaces of $\C^{${n}}$. Find its dimension, and the $N$ for which the Plucker embedding lands in $\P^N$.`, a: [k * (n - k), f.binom(n, k) - 1], labels: [R`\dim`, "N"], v: [k * n - k * k, (() => { let c = 0; for (let m = 0; m < 2 ** n; m++) if (m.toString(2).split("1").length - 1 === k) c++; return c - 1; })()], hint: R`On a chart, a subspace is the row space of $(I\mid A)$.`, why: [R`On the open chart where the first $${k}$ columns are independent, a subspace is the row space of a unique matrix $(I_{${k}}\mid A)$ with $A$ of size $${k}\times${n - k}$.`, R`So the dimension is $${k}\cdot${n - k}=${k * (n - k)}$.`, R`Plucker coordinates are the $\binom{${n}}{${k}}=${f.binom(n, k)}$ maximal minors, so $N=${f.binom(n, k) - 1}$.`] };
        },
        {
          lv: 2, q: R`Work over $k=\bar k$. Which are true?`,
          multi: [[R`Every regular function on $\P^n$ is constant`, true], [R`Two curves in $\P^2$ always meet`, true], [R`Two curves in $\P^1\times\P^1$ always meet`, false], [R`A closed subvariety of $\P^n$ that is also affine is a finite set`, true], [R`Two curves in $\P^3$ always meet`, false], [R`$\P^2$ and $\P^1\times\P^1$ are isomorphic`, false]],
          hint: R`Look at the two rulings of $\P^1\times\P^1$.`,
          why: [R`On a variety that is both projective and affine, coordinate functions are constant on each connected component. So it is finite.`, R`In $\P^n$ subvarieties with $\dim X+\dim Y\ge n$ meet. This covers curves in $\P^2$ but not in $\P^3$, where skew lines exist.`, R`$\{a\}\times\P^1$ and $\{b\}\times\P^1$ are disjoint curves in $\P^1\times\P^1$. So it isn't isomorphic to $\P^2$, where curves always meet.`],
        },
        {
          lv: 2, q: R`Claim: if $J\subseteq k[x_0,\dots,x_n]$ is a homogeneous ideal with no zeros in $\P^n$, then $J=(1)$ ($k=\bar k$). Where does this argument fail?`,
          mc: [R`Let $C(J)\subseteq\mathbb A^{n+1}$ be the affine zero set of $J$. If $a\in C(J)$, then $\lambda a\in C(J)$ for all $\lambda\ne0$.`, R`A nonzero point of $C(J)$ would give a zero of $J$ in $\P^n$.`, R`There is none, so $C(J)=\varnothing$.`, R`By the affine Nullstellensatz $J=(1)$.`], keep: true, ans: 2,
          hint: R`Which point of $\mathbb A^{n+1}$ isn't a point of $\P^n$?`,
          why: [R`$C(J)$ can be $\{0\}$, because the origin gives no point of $\P^n$.`, R`$J=(x_0,\dots,x_n)$ and $J=(x_0^2,\dots,x_n^2)$ are examples.`, R`What follows is $\sqrt J\supseteq(x_0,\dots,x_n)$, that is, $J$ contains all forms of some large degree.`],
        },
        {
          lv: 3, q: R`Prove directly that every regular function on $\P^1$ is constant ($k$ algebraically closed). Deduce that every morphism from $\P^1$ to an affine variety is constant.`,
          hint: R`On the two charts the function is a polynomial in $t$ and a polynomial in $1/t$.`,
          proof: {
            model: [R`Cover $\P^1=U_0\cup U_1$ with $U_0=\{x_0\neq0\}$, coordinate $t=x_1/x_0$, and $U_1=\{x_1\ne0\}$, coordinate $s=x_0/x_1$. On $U_0\cap U_1$, $s=t^{-1}$.`, R`$U_0\cong U_1\cong\mathbb A^1$, so a regular function $g$ on $\P^1$ restricts to a polynomial $p(t)$ on $U_0$ and a polynomial $q(s)$ on $U_1$.`, R`On the overlap $p(t)=q(t^{-1})$ as elements of $k[t,t^{-1}]$. The left side has only powers $t^i$ with $i\ge0$, and the right side only $i\le0$. So both are the same constant $c$.`, R`Hence $g=c$ on $U_0$ and on $U_1$, so $g$ is constant.`, R`Let $\varphi:\P^1\to X\subseteq\mathbb A^m$ be a morphism to an affine variety. Each coordinate $x_i\circ\varphi$ is a regular function on $\P^1$, so it is constant. So $\varphi$ is constant.`],
            rubric: [R`Sets up the two charts and the relation $s=t^{-1}$`, R`Uses that regular functions on $\mathbb A^1$ are polynomials`, R`Compares exponents in $k[t,t^{-1}]$`, R`Applies the result to each coordinate function for the second claim`],
          },
        },
      ],
    },

    /* ============================================================ */
    morphisms: {
      guide: {
        ideas: [
          R`A **rational map** $X\dashrightarrow Y$ ($X$ irreducible) is a morphism on a nonempty open set, with two identified if they agree on a smaller one. Dominant rational maps correspond to field maps $k(Y)\hookrightarrow k(X)$ over $k$.`,
          R`$X$ and $Y$ are **birational** if and only if $k(X)\cong k(Y)$ over $k$, if and only if they have isomorphic nonempty open subsets. $X$ is **rational** if birational to $\P^n$.`,
          R`A rational map from a **smooth curve** to a projective variety extends to a morphism everywhere. From a smooth variety it extends outside a closed set of codimension at least $2$.`,
          R`A nonconstant morphism of smooth projective curves is finite and surjective. Its **degree** is $[k(X):k(Y)]$, and every fibre has that many points counted with multiplicity.`,
          R`The **blow-up** of $\mathbb A^2$ at $0$ is $\{((x,y),[s:t]):xt=ys\}$. It replaces $0$ by $E\cong\P^1$. In the chart $y=xt$ it has coordinates $(x,t)$.`,
        ],
        approach: [
          R`To extend a map to $\P^n$ at a point of a smooth curve, multiply all coordinates by a power of a uniformizer so they are regular and not all zero.`,
          R`To parametrize a conic or a nodal cubic, use lines through a point on the conic, or through the node.`,
          R`Isomorphism? Find an inverse morphism, or compare invariants: singular points, units, genus, coordinate rings.`,
          R`To resolve a singular curve, substitute $y=xt$ (and $x=ys$), divide by the power of $x$, and look again.`,
        ],
        ex: [{
          q: R`Resolve the node $y^2=x^2(x+1)$ by one blow-up.`,
          s: [R`Put $y=xt$: $x^2t^2=x^2(x+1)$.`, R`Remove the exceptional factor $x^2$: $t^2=x+1$, the strict transform.`, R`It is smooth, and meets $E$ ($x=0$) at $t=\pm1$, the two tangent directions.`],
          a: R`$t^2=x+1$, with two points over the node`,
          fig: nodeFig({ segs: [[-0.8, -0.8, 0.8, 0.8, { c: 2, dash: true }], [-0.8, 0.8, 0.8, -0.8, { c: 2, dash: true }]] }),
        }],
        traps: [
          R`A bijective morphism needn't be an isomorphism: $t\mapsto(t^2,t^3)$, or Frobenius.`,
          R`Birational isn't isomorphic. $\P^2$ and $\P^1\times\P^1$ are birational.`,
          R`For a rational map $[f_0:\dots:f_n]$ from $\P^2$, cancel common factors before looking for points of indeterminacy.`,
        ],
      },
      qs: [
        (r) => {
          const k = r.int(1, 5), x0 = r.pick([1, -1]), sg = x0 === 1 ? "-" : "+";
          return {
            q: R`The line $y=t(x${f.sg(-x0)})$ meets the conic $x^2${k > 1 ? "+" + k : "+"}y^2=1$ at $(${x0},0)$ and at one more point. Find the $x$-coordinate of that point as a function of $t$.`, a: `${x0 === 1 ? "" : "-"}(${k}t^2-1)/(${k}t^2+1)`, in: "t", v: (t) => { /* numerically solve by bisection-free quadratic */ const A = 1 + k * t * t, B = -2 * x0 * k * t * t, C = k * t * t - 1, D = Math.sqrt(B * B - 4 * A * C), r1 = (-B + D) / (2 * A), r2 = (-B - D) / (2 * A); return Math.abs(r1 - x0) > Math.abs(r2 - x0) ? r1 : r2; },
            fig: fig.plot({ x: [-1.8, 1.8], y: [-1.4, 1.4], nonum: true, h: 180, w: 240, par: [{ x: (t) => Math.cos(t), y: (t) => Math.sin(t) / Math.sqrt(k), t: [0, 6.2832], c: 1 }], fns: [{ f: (x) => 0.6 * (x - x0) * -x0, c: 2 }], pts: [[x0, 0, "", { c: 2 }]], alt: "Conic with a line through a rational point" }),
            hint: R`Substitute and use the product of the roots, since $x=${x0}$ is one of them.`,
            why: [R`Substitute: $x^2+${f.co(k)}t^2(x${f.sg(-x0)})^2=1$, that is, $(1+${f.co(k)}t^2)x^2${x0 === 1 ? "-" : "+"}${2 * k}t^2x+(${f.co(k)}t^2-1)=0$.`, R`The product of the roots is $\frac{${f.co(k)}t^2-1}{${f.co(k)}t^2+1}$, and one root is $${x0}$.`, R`So the other is $x=${x0 === 1 ? "" : "-"}\frac{${f.co(k)}t^2-1}{${f.co(k)}t^2+1}$. This shows the conic is rational.`],
          };
        },
        (r) => {
          const [a, b, c] = r.sample([-3, -2, -1, 1, 2, 3, 4], 3), m = r.int(1, 3), n = r.int(1, 3), cm = r.int(0, 1), nu = pow(lin(a, "t"), m) + (cm ? lin(c, "t") : ""), de = pow(lin(b, "t"), n) + (cm ? lin(c, "t") : "");
          let v = 0; { /* count roots of N - w D with distinct-root polynomial degree */ const ex = (z, k) => { let o = [1]; for (let i = 0; i < k; i++) o = f.polyMul(o, [1, -z]); return o; }; const N = ex(a, m), D = ex(b, n), L = Math.max(N.length, D.length), pad = (u) => [...Array(L - u.length).fill(0), ...u]; const S = pad(N).map((x, i) => x - 7.3 * pad(D)[i]); v = S.length - 1 - S.findIndex((x) => Math.abs(x) > 1e-9); }
          return { q: R`What is the degree of the morphism $\P^1\to\P^1$ given by $t\mapsto\dfrac{${nu}}{${de}}$?`, a: Math.max(m, n), v, hint: R`Cancel common factors, then count solutions of $\varphi(t)=w$ for general $w$.`, why: [cm ? R`Cancel the common factor $${lin(c, "t")}$. The map extends over $t=${c}$.` : R`Numerator and denominator have no common factor.`, R`$\varphi(t)=w$ becomes $${pow(lin(a, "t"), m)}-w${pow(lin(b, "t"), n)}=0$, of degree $\max(${m},${n})$ in $t$ for general $w$.`, R`So the degree is $${Math.max(m, n)}$.`] };
        },
        (r) => {
          const L = [["yz:xz:xy", [(x, y, z) => y * z, (x, y, z) => x * z, (x, y) => x * y], 3, R`at least two coordinates vanish: the three coordinate points`], ["x:y", [(x) => x, (x, y) => y], 1, R`$x=y=0$: the point $[0:0:1]$`], [R`x^2:y^2:z^2`, [(x) => x * x, (x, y) => y * y, (x, y, z) => z * z], 0, R`$x=y=z=0$, which isn't a point of $\P^2$`], [R`x^2-z^2:y^2-z^2`, [(x, y, z) => x * x - z * z, (x, y, z) => y * y - z * z], 4, R`$x=\pm z$ and $y=\pm z$: four points $[\pm1:\pm1:1]$`], [R`xy:z^2`, [(x, y) => x * y, (x, y, z) => z * z], 2, R`$z=0$ and $xy=0$: $[1:0:0]$ and $[0:1:0]$`], [R`x^2:xy:yz`, [(x) => x * x, (x, y) => x * y, (x, y, z) => y * z], 2, R`$x=0$ and $yz=0$: $[0:0:1]$ and $[0:1:0]$`], [R`xy+yz+zx:xyz:z^3`, [(x, y, z) => x * y + y * z + z * x, (x, y, z) => x * y * z, (x, y, z) => z ** 3], -1, ""]].filter((x) => x[2] >= 0).concat([[R`x^2-xy:y^2-xz`, [(x, y) => x * x - x * y, (x, y, z) => y * y - x * z], 2, R`$x=0$ forces $y=0$, giving $[0:0:1]$. $x=y\ne0$ forces $z=y$, giving $[1:1:1]$`]]), [T, F, n, w] = r.pick(L);
          return { lv: 2, q: R`Over $\C$, at how many points of $\P^2$ is the rational map $[${T}]$ undefined?`, a: n, v: proj(2, 7).filter((v) => F.every((g) => f.mod(g(...v), 7) === 0)).length, hint: R`The forms have no common factor, so it is undefined exactly where they all vanish.`, why: [R`The coordinates have no common factor, so on the smooth surface $\P^2$ the map is undefined exactly where all of them vanish.`, R`Common zeros: ${w}.`, R`So there are $${n}$ such points.`] };
        },
        (r) => {
          const n = r.int(1, 6) * 2 + r.int(0, 1) + 1, m = Math.floor(n / 2); let k = n, s = 0; while (k > 1) { k -= 2; s++; }
          return { lv: 2, q: R`How many successive blow-ups (at the singular point each time) are needed before the strict transform of $y^2=x^{${n}}$ over $\C$ is smooth?`, a: m, v: s, hint: R`Substitute $y=xt$ and cancel $x^2$.`, why: [R`$y=xt$ turns $y^2=x^{${n}}$ into $x^2t^2=x^{${n}}$, so the strict transform is $t^2=x^{${n - 2}}$.`, R`Each blow-up lowers the exponent by $2$. The curve $t^2=x^m$ is singular at the origin as long as $m\ge2$.`, n % 2 ? R`From $${n}$ we reach exponent $1$, which is smooth, after $${m}$ steps.` : R`From $${n}$ we reach exponent $0$, $t^2=1$ (two separate smooth branches), after $${m}$ steps.`] };
        },
        {
          lv: 2, q: R`Which varieties are **rational** (birational to $\P^n$ over the given field)?`,
          multi: [[R`The nodal cubic $y^2z=x^2(x+z)$ over $\C$`, true], [R`The cubic $y^2z=x^3-xz^2$ over $\C$`, false], [R`The quadric $xw=yz$ in $\P^3$ over any field`, true], [R`$x^2+y^2+z^2=0$ in $\P^2$ over $\R$`, false], [R`The quartic $x^4+y^4+z^4=0$ in $\P^2$ over $\C$`, false], [R`$xy=zw+w^2$ in $\P^3$ over $\C$`, true]],
          hint: R`For curves over $\C$, compare genus. Over $\R$, check for real points.`,
          why: [R`Project from the node: $t=y/x$ gives $x=t^2-1$. A quadric with a smooth rational point projects birationally to a plane from that point.`, R`The smooth cubic has genus $1$ and the smooth quartic genus $3$. A curve birational to $\P^1$ has geometric genus $0$.`, R`$x^2+y^2+z^2=0$ has no real points. A conic birational to $\P^1$ over $\R$ would have infinitely many.`],
        },
        {
          lv: 2, q: R`Claim: $\varphi:\mathbb A^1\to C=V(y^2-x^3)$, $t\mapsto(t^2,t^3)$, is an isomorphism. Where does this argument fail?`,
          mc: [R`$\varphi$ is a morphism, as its coordinates are polynomials.`, R`$\varphi$ is bijective: the inverse is $t=y/x$ for $x\neq0$, and $0$ at the origin.`, R`A bijective morphism with continuous inverse is an isomorphism.`, R`So $C\cong\mathbb A^1$.`], keep: true, ans: 2,
          hint: R`What has to hold for functions, not only for points?`,
          why: [R`$\varphi$ really is a homeomorphism, but an isomorphism also needs the inverse to be a regular map.`, R`The inverse is $y/x$ near the origin, and $t\notin k[t^2,t^3]=k[C]$.`, R`So $\varphi^*:k[t^2,t^3]\hookrightarrow k[t]$ isn't surjective. Also $C$ is singular and $\mathbb A^1$ is smooth.`],
        },
        {
          lv: 2, q: R`Which statements are true? ($k=\bar k$)`,
          multi: [[R`A nonconstant morphism of smooth projective curves is surjective`, true], [R`A birational morphism between smooth projective curves is an isomorphism`, true], [R`A birational morphism between smooth projective surfaces is an isomorphism`, false], [R`In characteristic $p$, $\mathbb A^1\to\mathbb A^1$, $t\mapsto t^p$, is bijective but not an isomorphism`, true], [R`Every rational map from $\P^2$ to $\P^1$ extends to a morphism`, false]],
          hint: R`Use a blow-up for surfaces and $[x:y]$ for the last one.`,
          why: [R`The image of a projective curve is closed and irreducible, so it is a point or everything. The inverse rational map extends because the target is a smooth curve and the source is projective.`, R`Blowing up a point of $\P^2$ is birational and contracts a curve.`, R`$[x:y]$ on $\P^2$ is undefined at $[0:0:1]$. Every morphism $\P^2\to\P^1$ is constant, since two nonempty fibres would be disjoint curves in $\P^2$.`],
        },
        {
          lv: 3, q: R`Let $C$ be a smooth irreducible curve, $Q\in C$, and $\varphi:C\setminus\{Q\}\to\P^n$ a morphism. Prove $\varphi$ extends uniquely to a morphism $C\to\P^n$.`,
          hint: R`$\mathcal O_{C,Q}$ is a DVR. Write $\varphi=[f_0:\dots:f_n]$ with rational functions and divide by a power of a uniformizer.`,
          proof: {
            model: [R`Near $Q$ (after deleting $Q$ and shrinking) $\varphi$ has the form $[f_0:\dots:f_n]$ with $f_i\in k(C)$ not all zero. Indeed some coordinate $x_j$ isn't identically $0$ on $\varphi(C\setminus Q)$, and we take $f_i=(x_i/x_j)\circ\varphi$.`, R`$C$ is smooth at $Q$, so $\mathcal O_{C,Q}$ is a discrete valuation ring. Let $v$ be its valuation and $t$ a uniformizer. Put $m=\min_iv(f_i)$, over the nonzero $f_i$.`, R`Let $g_i=t^{-m}f_i$. Then $v(g_i)\ge0$ for all $i$, so $g_i\in\mathcal O_{C,Q}$. For an index with $v(f_i)=m$, $v(g_i)=0$ and $g_i(Q)\neq0$.`, R`On some neighbourhood $U$ of $Q$ all $g_i$ are regular without common zeros, and $t$ is regular and nonzero on $U\setminus Q$. So $[g_0:\dots:g_n]$ is a morphism $U\to\P^n$ that equals $\varphi$ on $U\setminus Q$, because the coordinates differ by the common factor $t^{-m}$.`, R`Glue it with $\varphi$ to get the extension. For uniqueness: two extensions agree on the dense open set $C\setminus Q$. The set where two morphisms to $\P^n$ agree is closed, so they agree on $C$.`],
            rubric: [R`Writes $\varphi$ by rational functions near $Q$`, R`Uses smoothness to get a DVR and a uniformizer`, R`Divides by $t^m$ so coordinates are regular with no common zero at $Q$`, R`Proves uniqueness by density and closedness of the locus of agreement`],
          },
        },
      ],
    },

    /* ============================================================ */
    smooth: {
      guide: {
        ideas: [
          R`$\dim X$ is the transcendence degree of $k(X)$ for irreducible $X$, which equals the Krull dimension of $k[X]$. Each component of a nonempty $V(f_1,\dots,f_r)\subseteq\mathbb A^n$ has dimension at least $n-r$.`,
          R`**Tangent space:** $T_PX=(\mathfrak m_P/\mathfrak m_P^2)^*$. If $I(X)=(f_1,\dots,f_r)$, it is the kernel of the Jacobian $J(P)=\left(\frac{\partial f_i}{\partial x_j}(P)\right)$.`,
          R`$\dim T_PX\ge\dim_PX$. $P$ is **smooth** when equality holds, if and only if $\rank J(P)=n-\dim_PX$, if and only if $\mathcal O_{X,P}$ is a regular local ring.`,
          R`Smooth points form a nonempty open subset of every variety. A smooth point lies on only one irreducible component.`,
          R`For $F$ squarefree, $V(F)\subset\P^n$ is singular exactly where all $\frac{\partial F}{\partial x_i}=0$ and $F=0$. If $\ch k\nmid\deg F$, the last condition is automatic by Euler's formula.`,
        ],
        approach: [
          R`Check that your equations generate the full **radical** ideal before using the Jacobian.`,
          R`Plane curve $f=0$: solve $f=f_x=f_y=0$. For projective curves use $F_x=F_y=F_z=0$.`,
          R`Near a singular point, the lowest-degree terms give the multiplicity and the tangent lines. Distinct tangents at a double point: node. Equal tangents: cusp or worse.`,
          R`For $y^2=g(x)$ with $\ch k\neq2$: singular exactly at $(a,0)$ with $a$ a multiple root of $g$.`,
        ],
        ex: [{
          q: R`Find the singular points of $x^2y^2+y^2z^2+z^2x^2=0$ in $\P^2_\C$.`,
          s: [R`$F_x=2x(y^2+z^2)$, $F_y=2y(x^2+z^2)$, $F_z=2z(x^2+y^2)$.`, R`If $xyz\neq0$: $y^2=-z^2$, $x^2=-z^2$, $x^2=-y^2=z^2$, so $z^2=0$, a contradiction.`, R`If $x=0$: then $yz^2=0$ and $zy^2=0$, so $y=0$ or $z=0$. The other cases are similar.`],
          a: R`$[1:0:0]$, $[0:1:0]$, $[0:0:1]$`,
        }],
        traps: [
          R`The Jacobian of a non-reduced equation vanishes everywhere. $V((y-x^2)^2)$ is a smooth curve.`,
          R`Smoothness can fail in small characteristic. $y^2=x^3+ax+b$ is never smooth in characteristic $2$.`,
          R`A real picture can look smooth at a singular point, as $y^3=x^4$ does at the origin.`,
        ],
        fig: fig.draw(340, 130, (() => {
          const mk = (cx, g, lab) => { const pts = []; for (let i = 0; i <= 120; i++) { const t = -1 + i / 60, [x, y] = g(t); pts.push([cx + x * 42, 58 - y * 42]); } return P.poly(pts, { open: true, c: 1, w: 2.2 }) + P.dot(cx, 58, "", { c: 2 }) + P.text(cx, 120, lab, { size: 12 }); };
          return [mk(58, (t) => [1.8 * t * t - 0.65 * 1.8 * 0.65 * 1.0, 1.35 * t * (1.8 * t * t - 0.7605) * 0.95], "node"), mk(160, (t) => [1.1 * t * t, 1.1 * t ** 3], "cusp"), mk(275, (t) => [1.1 * t, 1.1 * t * t], "") + mk(275, (t) => [1.1 * t, -1.1 * t * t], "tacnode")];
        })(), "Node, cusp and tacnode"),
        figcap: R`Double points: $y^2=x^2(x+1)$, $y^2=x^3$, $y^2=x^4$.`,
      },
      qs: [
        (r) => {
          const a = r.int(-4, 4); let b; do { b = r.int(-5, 5); } while (b === a); const g = f.polyMul(f.polyMul([1, -a], [1, -a]), [1, -b]);
          const dn = a - b;
          return {
            q: R`Find the singular point $(x,y)$ of the affine curve $y^2=${f.poly(g)}$ over $\C$.`, a: [a, 0], labels: ["x", "y"], v: [(() => { for (let x = -9; x <= 9; x++) if (f.polyV(g, x) === 0 && Math.abs(num.d((t) => f.polyV(g, t), x)) < 1e-6) return x; return NaN; })(), 0],
            hint: R`With $f=y^2-g(x)$ you need $y=0$, $g(x)=0$ and $g'(x)=0$.`,
            why: [R`$f_y=2y$ and $f_x=-g'(x)$, so a singular point has $y=0$ and $x$ a multiple root of $g$.`, R`$g=${pow(lin(a), 2)}${lin(b)}$, with double root $x=${a}$.`, R`The singular point is $(${a},0)$. Putting $u=x${f.sg(-a)}$, the curve is $y^2=${f.co(dn)}u^2+u^3$, so it is a node with tangents $y=\pm ${dn === 1 ? "" : R`\sqrt{${dn}}\,`}u$.`],
          };
        },
        (r) => {
          let a, b, x, y; do { x = r.int(-4, 4); y = r.nz(1, 5); a = r.int(-6, 6); b = y * y - x ** 3 - a * x; } while (Math.abs(b) > 60 || 3 * x * x + a === 0); const m = [3 * x * x + a, 2 * y];
          return {
            q: R`Find the tangent line $Y=mX+c$ to $Y^2=${f.poly([1, 0, a, b], "X")}$ at $(${x},${y})$.`, a: [f.fr(m[0], m[1]), f.fr(y * m[1] - m[0] * x, m[1])], labels: ["m", "c"], v: (() => { const s = num.d((t) => Math.sqrt(t ** 3 + a * t + b), x, 1e-3); return [s, y - s * x]; })(),
            hint: R`Differentiate implicitly: $2Y\,dY=(3X^2${f.sg(a)})\,dX$.`,
            why: [R`The tangent space is the kernel of $(-(3X^2${f.sg(a)}),\ 2Y)$ at the point, which is $(${-m[0]},${m[1]})$.`, R`So $m=\frac{${m[0]}}{${m[1]}}=${f.frac(m[0], m[1])}$.`, R`$c=${y}-m\cdot${f.par(x)}=${f.frac(y * m[1] - m[0] * x, m[1])}$.`],
          };
        },
        (r) => {
          let a, b, D, S; do { a = r.nz(-6, 6); b = r.nz(-6, 6); D = 4 * a ** 3 + 27 * b * b; S = [...new Set([2, ...f.factor(Math.abs(D)).map((x) => x[0])])].sort((x, y) => x - y); } while (D === 0 || S[S.length - 1] > 60 || S.length < 2);
          const V = []; for (let p = 2; p < 62; p++) if (f.isPrime(p)) { let s = false; for (let x = 0; x < p && !s; x++) for (let y = 0; y < p; y++) if (f.mod(y * y - x ** 3 - a * x - b, p) === 0 && f.mod(2 * y, p) === 0 && f.mod(3 * x * x + a, p) === 0) { s = true; break; } if (s) V.push(p); }
          return {
            lv: 2, q: R`For which primes $p$ is the reduction of $y^2=${f.poly([1, 0, a, b])}$ mod $p$ singular (over $\overline\F_p$)?`, set: S, v: V, hint: R`For odd $p$ look at the discriminant $-4a^3-27b^2$ of the cubic. Treat $p=2$ separately.`,
            why: [R`For odd $p$ the curve is singular iff the cubic has a multiple root mod $p$, iff $p\mid4a^3+27b^2=4\cdot${f.par(a)}^3+27\cdot${b * b}=${D}$.`, R`$|${D}|=${facTex(Math.abs(D))}$.`, R`For $p=2$, $f_y=2y=0$ always, and $3x^2+a=0$ has a solution in $\overline\F_2$ with a matching $y$. So $2$ always counts: $${S.join(",")}$.`],
          };
        },
        (r) => {
          const L = [["xyz", pol((x, y, z) => x * y * z, (x, y, z) => y * z, (x, y, z) => x * z, (x, y) => x * y), 3, R`$yz=xz=xy=0$ means two coordinates vanish: the three coordinate points.`], ["x^2y^2+y^2z^2+z^2x^2", pol((x, y, z) => x * x * y * y + y * y * z * z + z * z * x * x, (x, y, z) => 2 * x * (y * y + z * z), (x, y, z) => 2 * y * (x * x + z * z), (x, y, z) => 2 * z * (x * x + y * y)), 3, R`The partials force two coordinates to be $0$: the three coordinate points.`], ["y^2z-x^3", pol((x, y, z) => y * y * z - x ** 3, (x) => -3 * x * x, (x, y, z) => 2 * y * z, (x, y) => y * y), 1, R`$x=0$ and $y=0$: only $[0:0:1]$, a cusp.`], ["x^3+y^3+z^3", pol((x, y, z) => x ** 3 + y ** 3 + z ** 3, (x) => 3 * x * x, (x, y) => 3 * y * y, (x, y, z) => 3 * z * z), 0, R`$x=y=z=0$, which isn't a point of $\P^2$.`], ["y^2z^2-x^4", pol((x, y, z) => y * y * z * z - x ** 4, (x) => -4 * x ** 3, (x, y, z) => 2 * y * z * z, (x, y, z) => 2 * y * y * z), 2, R`$x=0$ and $yz=0$: $[0:0:1]$ and $[0:1:0]$. The curve is the two conics $yz=\pm x^2$, tangent at both points.`], ["xy(x-z)(y-z)", pol((x, y, z) => x * y * (x - z) * (y - z), (x, y, z) => y * (y - z) * (2 * x - z), (x, y, z) => x * (x - z) * (2 * y - z), (x, y, z) => -x * y * (y - z) - x * y * (x - z)), 6, R`A reduced union of lines is singular exactly where two of them meet. $x=0,x=z$ meet at $[0:1:0]$, $y=0,y=z$ at $[1:0:0]$, and the other $4$ pairs at $4$ more points.`], ["y^2z-x^2(x+z)", pol((x, y, z) => y * y * z - x ** 3 - x * x * z, (x, y, z) => -3 * x * x - 2 * x * z, (x, y, z) => 2 * y * z, (x, y) => y * y - x * x), 1, R`$yz=0$ and $y^2=x^2$. $y=0$ gives $x=0$, the node $[0:0:1]$. $z=0$ gives $3x^2=0$, so nothing new.`]], [F, G, n, w] = r.pick(L);
          return { lv: 2, q: R`How many singular points does the curve $${F}=0$ in $\P^2_\C$ have?`, a: n, v: sing(G, 7).length, hint: R`Solve $F_x=F_y=F_z=0$. For a union of lines, look for crossing points.`, why: [R`By Euler's formula the singular points are the common zeros of the three partial derivatives.`, w, R`The count is $${n}$.`] };
        },
        (r) => {
          const L = [[R`V(xy,yz,xz)`, 1, 3, [[0, 0, 0], [0, 0, 0], [0, 0, 0]], R`all generators are quadratic`], [R`V(xy,xz)`, 2, 3, [[0, 0, 0], [0, 0, 0]], R`both generators are quadratic`], [R`V(xy-z^2)`, 2, 3, [[0, 0, 0]], R`the equation is quadratic`], [R`V(y-x^2,z-x^3)`, 1, 1, [[0, 1, 0], [0, 0, 1]], R`the linear parts are $y$ and $z$`], [R`V(z,y^2-x^3)`, 1, 2, [[0, 0, 1], [0, 0, 0]], R`the only linear part is $z$`], [R`V(z-xy)`, 2, 2, [[0, 0, 1]], R`the linear part is $z$`], [R`V(x+y^2,z^2-y^2)`, 1, 2, [[1, 0, 0], [0, 0, 0]], R`the only linear part is $x$`], [R`V(x^2+y^2+z^2+x)`, 2, 2, [[1, 0, 0]], R`the linear part is $x$`]], [X, d, t, J, w] = r.pick(L);
          const rk = new Set(J.filter((v) => v.some(Boolean)).map((v) => v.join())).size;
          return { lv: 2, q: R`Let $X=${X}\subset\mathbb A^3_\C$ (the equations generate $I(X)$). Find $\dim_0X$ and $\dim T_0X$ at the origin.`, a: [d, t], labels: [R`\dim_0X`, R`\dim T_0X`], v: [d, 3 - rk], hint: R`$T_0X$ is cut out by the linear parts of the equations.`, why: [R`At the origin, ${w}. So $\dim T_0X=3-${3 - t}=${t}$.`, R`The largest component of $X$ through the origin has dimension $${d}$.`, d === t ? R`They are equal, so the origin is a smooth point.` : R`$${t}>${d}$, so the origin is a singular point.`] };
        },
        {
          lv: 2, q: R`Claim: every point of $X=V((y-x^2)^2)\subset\mathbb A^2$ is singular. Where does this argument fail?`,
          mc: [R`$X$ is defined by $f=(y-x^2)^2$.`, R`$f_x=-4x(y-x^2)$ and $f_y=2(y-x^2)$, which vanish at every point of $X$.`, R`The singular points of $X$ are the points where the partial derivatives of any defining equation vanish.`, R`So every point of the variety $X$ is singular.`], keep: true, ans: 2,
          hint: R`Which ideal does the Jacobian criterion use?`,
          why: [R`The criterion uses generators of $I(X)$, the radical ideal. Here $I(X)=(y-x^2)$.`, R`For $y-x^2$ the gradient is $(-2x,1)$, which never vanishes. So the variety is smooth, a parabola.`, R`The computation does say something about the **scheme** $\Spec k[x,y]/(f)$: it is non-reduced, hence nowhere smooth.`],
        },
        {
          lv: 3, q: R`Let $\P^N$ parametrize degree $d$ hypersurfaces in $\P^n_\C$ ($d\ge2$). Order the steps showing that a general one is smooth.`,
          order: [R`Let $\Sigma=\{(F,P):F(P)=0\text{ and }F_{x_i}(P)=0\ \forall i\}\subset\P^N\times\P^n$, a closed subset.`, R`For fixed $P$, change coordinates so $P=[1:0:\dots:0]$. Singular at $P$ means the coefficients of $x_0^d,x_0^{d-1}x_1,\dots,x_0^{d-1}x_n$ vanish: $n+1$ independent linear conditions.`, R`So every fibre of $\Sigma\to\P^n$ is a $\P^{N-n-1}$, and $\dim\Sigma=(N-n-1)+n=N-1$.`, R`The image of $\Sigma$ in $\P^N$ is closed, because $\P^n$ is projective, and has dimension at most $N-1$.`, R`So the image isn't all of $\P^N$. Hypersurfaces in the nonempty open complement are smooth.`],
          why: [R`The incidence variety lets us count dimensions from the side of $P$, where the conditions are linear.`, R`$N-(n+1)+n=N-1$: one less than needed to cover $\P^N$.`, R`Projectivity of $\P^n$ makes the set of singular hypersurfaces closed. It is the discriminant hypersurface.`],
        },
        {
          lv: 2, q: R`Which are true for varieties over $\C$?`,
          multi: [[R`The singular locus of an irreducible variety is a proper closed subset`, true], [R`A normal curve is smooth`, true], [R`A normal surface is smooth`, false], [R`A point lying on two irreducible components is singular`, true], [R`If $\dim T_PX=1$ for all $P$ in an irreducible curve $X$, then $X$ is smooth`, true], [R`A smooth projective variety is isomorphic to projective space`, false]],
          hint: R`The quadric cone $xy=z^2$ is a useful test.`,
          why: [R`A one-dimensional normal local domain is a DVR, which is regular. In dimension $2$ the cone $xy=z^2$ is normal and singular at the vertex.`, R`Regular local rings are domains, so a smooth point lies on a single component.`, R`A smooth plane cubic is smooth and projective but has genus $1$.`],
        },
        {
          lv: 3, q: R`Let $k$ be algebraically closed and $f\in k[x_1,\dots,x_n]$ irreducible. Prove that the set of singular points of $X=V(f)$ is a **proper** closed subset of $X$, in every characteristic.`,
          hint: R`If all partials vanish on $X$, then $f$ divides each of them. Compare degrees. What does that say about $f$ in characteristic $p$?`,
          proof: {
            model: [R`$f$ is irreducible, so $(f)$ is prime and $I(X)=(f)$. $\dim X=n-1$, so $P\in X$ is singular iff $\frac{\partial f}{\partial x_i}(P)=0$ for all $i$. So $\operatorname{Sing}X=X\cap V\left(\frac{\partial f}{\partial x_1},\dots,\frac{\partial f}{\partial x_n}\right)$ is closed.`, R`Suppose $\operatorname{Sing}X=X$. Then each $\frac{\partial f}{\partial x_i}\in I(X)=(f)$. Its degree in $x_i$ is smaller than that of $f$, so being a multiple of $f$ forces $\frac{\partial f}{\partial x_i}=0$ for every $i$.`, R`If $\ch k=0$, this makes $f$ constant, which contradicts irreducibility.`, R`If $\ch k=p$, it means every exponent of every variable in $f$ is a multiple of $p$: $f=\sum c_a x^{pa}$.`, R`As $k$ is algebraically closed, $c_a=b_a^p$ with $b_a\in k$. So $f=\left(\sum b_ax^a\right)^p$, which isn't irreducible, a contradiction.`, R`So $\operatorname{Sing}X\neq X$.`],
            rubric: [R`Uses $I(X)=(f)$ and the Jacobian criterion to see the singular set is closed`, R`Compares degrees to conclude all partials are zero`, R`Handles characteristic $0$`, R`Handles characteristic $p$ by writing $f$ as a $p$th power`],
          },
        },
      ],
    },

    /* ============================================================ */
    bezout: {
      guide: {
        ideas: [
          R`**Bezout.** Plane curves $C,D\subset\P^2$ of degrees $d,e$ without common component satisfy $\sum_PI_P(C,D)=de$ ($k=\bar k$).`,
          R`**Local multiplicity:** $I_P(f,g)=\dim_k\mathcal O_{\mathbb A^2,P}/(f,g)$. Always $I_P\ge m_P(f)\,m_P(g)$, with equality if and only if there is no common tangent line at $P$. $I_P=1$ means both are smooth at $P$ with different tangents.`,
          R`**Hilbert polynomial.** For $X\subset\P^n$ with homogeneous coordinate ring $S_X$, $\dim(S_X)_m=p_X(m)$ for $m\gg0$. Its leading term is $\frac{\deg X}{(\dim X)!}m^{\dim X}$.`,
          R`The **arithmetic genus** of a curve is $1-p_X(0)$, so $p_X(m)=(\deg X)\,m+1-p_a$. A plane curve of degree $d$ has $p_a=\binom{d-1}2$.`,
          R`If $F$ of degree $d$ doesn't vanish on any component of $X$, the ideal $(I_X,F)$ has Hilbert polynomial $p_X(m)-p_X(m-d)$. So complete intersections have degree $\prod d_i$.`,
        ],
        approach: [
          R`Local multiplicity by parametrizing: if $f$ has one smooth branch $\gamma(t)$ at $P$, then $I_P=\operatorname{ord}_tg(\gamma(t))$. Sum over branches.`,
          R`Or simplify: $I_P(f,g)=I_P(f,g+hf)$ and $I_P(f,gh)=I_P(f,g)+I_P(f,h)$.`,
          R`Missing points? Check the line at infinity and the multiplicities.`,
          R`To bound singular points, choose a curve through many of them and compare $\sum m_P(C)m_P(D)$ with $de$.`,
        ],
        ex: [{
          q: R`Find $I_0(y^2-x^3,\ y-x^2)$, and the other intersection points in $\P^2_\C$.`,
          s: [R`Parametrize the parabola by $(t,t^2)$: $y^2-x^3\mapsto t^4-t^3=t^3(t-1)$. So $I_0=3$, and $t=1$ gives $(1,1)$ with multiplicity $1$.`, R`Bezout requires $3\cdot2=6$. The rest is at infinity.`, R`At $z=0$: $y^2z=x^3$ and $yz=x^2$ both contain $[0:1:0]$, which must take the remaining $6-4=2$.`],
          a: R`$3$ at the origin, $1$ at $(1,1)$, $2$ at $[0:1:0]$`,
        }],
        traps: [
          R`Bezout fails for curves with a common component, over fields that aren't algebraically closed, and in $\mathbb A^2$.`,
          R`Concentric circles do meet: at $[1:\pm i:0]$, with multiplicity $2$ each.`,
          R`The Hilbert polynomial depends on the embedding. $\P^1$ has $m+1$ as a line and $3m+1$ as a twisted cubic.`,
        ],
        fig: fig.plot({ x: [-1.6, 1.9], y: [-1.6, 1.9], nonum: true, h: 210, w: 230, par: [{ x: (t) => 1.45 * Math.cos(t), y: (t) => 0.7 * Math.sin(t), t: [0, 6.2832], c: 1 }, { x: (t) => 0.7 * Math.cos(t), y: (t) => 1.45 * Math.sin(t), t: [0, 6.2832], c: 2 }], pts: [[0.63, 0.63, ""], [-0.63, 0.63, ""], [0.63, -0.63, ""], [-0.63, -0.63, ""]].map((p) => [p[0], p[1], "", { c: 3 }]), alt: "Two ellipses meeting in four points" }),
        figcap: R`Two conics meeting in $2\cdot2=4$ points.`,
      },
      qs: [
        (r) => {
          const m1 = r.int(1, 2), m2 = 2, d = r.int(2, 6), e = r.int(2, 5), t = e > 2 && (m1 === 1 || (d > 2 && d + e > 6)) ? r.int(1, 2) : 1, k = t * m1 * m2; if (d * e - k <= 0) return { q: R`Two plane curves of degrees $${d}$ and $${e}$ without a common component meet only in ordinary transverse points. How many?`, a: d * e, v: d * e, hint: R`Use Bezout.`, why: [R`Transverse points count with multiplicity $1$.`, R`So there are $${d}\cdot${e}=${d * e}$.`] };
          return { q: R`Curves $C,D\subset\P^2_\C$ of degrees $${d}$ and $${e}$ share no component. At $${t}$ point${t > 1 ? "s" : ""} $C$ has multiplicity $${m1}$, $D$ has multiplicity $${m2}$, and they have no common tangent. All other intersections are transverse at smooth points. How many other points are there?`, a: d * e - k, v: (() => { let s = d * e; for (let i = 0; i < t; i++) s -= m1 * m2; return s; })(), hint: R`Without common tangents $I_P=m_P(C)m_P(D)$.`, why: [R`Total: $${d}\cdot${e}=${d * e}$.`, R`Each special point contributes $I_P=${m1}\cdot${m2}=${m1 * m2}$, so $${k}$ altogether.`, R`The rest have multiplicity $1$: $${d * e}-${k}=${d * e - k}$.`] };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(1, 4); b = r.int(1, 6); c = r.int(1, 4); d = r.int(1, 6); } while (a * d === b * c || (a === c && b === d) || (a === 1 && b === 1 && c === 1) || Math.abs(a * d - b * c) < 1); const I = Math.min(a * d, b * c);
          const br = (x) => { let s = 0; for (let j = 0; j < a; j++) { const R0 = x ** (b / a), th = (2 * Math.PI * j) / a, re = R0 ** c * Math.cos(c * th) - x ** d, im = R0 ** c * Math.sin(c * th); s += Math.log(Math.hypot(re, im)); } return s; }, v = Math.round((br(1e-12) - br(1e-18)) / (Math.log(1e-12) - Math.log(1e-18)));
          return { lv: 2, q: R`Find the intersection multiplicity at the origin of $${pow("y", a)}=${pow("x", b)}$ and $${pow("y", c)}=${pow("x", d)}$ over $\C$.`, a: I, v, hint: R`Put the branches of the first curve, $y=\zeta x^{${b}/${a}}$, into the second equation.`, why: [R`The first curve has branches $y=\zeta x^{${b}/${a}}$ with $\zeta^{${a}}=1$. Summing orders in $x$ over these $${a}$ expressions gives $I_0$.`, R`$y^{${c}}-x^{${d}}$ becomes $\zeta^{${c}}x^{${b * c}/${a}}-x^{${d}}$, of order $\min(\frac{${b * c}}{${a}},${d})$. The exponents differ, so nothing cancels.`, R`$${a}\cdot\min(\frac{${b * c}}{${a}},${d})=\min(${b * c},${a * d})=${I}$.`] };
        },
        (r) => {
          const n = r.int(2, 4), d = r.int(2, 4), m = r.int(d, d + 4), B = (k) => (k < 0 ? 0 : f.binom(k + n, n)), a = B(m) - B(m - d); let v = 0; const go = (i, s, e0) => { if (i === n) { if (e0 < d) v++; return; } for (let k = 0; k <= s; k++) go(i + 1, s - k, i === 0 ? k : e0); }; go(0, m, 0);
          return { q: R`Let $X\subset\P^{${n}}$ be a hypersurface of degree $${d}$ and $S_X=k[x_0,\dots,x_{${n}}]/(F)$. Find $\dim(S_X)_{${m}}$.`, a, v, hint: R`Multiplication by $F$ is injective: $0\to S_{m-${d}}\to S_m\to(S_X)_m\to0$.`, why: [R`$\dim S_m=\binom{m+${n}}{${n}}$.`, R`$\dim S_{${m}}=${B(m)}$ and $\dim S_{${m - d}}=${B(m - d)}$.`, R`$${B(m)}-${B(m - d)}=${a}$.`] };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(2, 5), deg = a * b, g = 1 + (a * b * (a + b - 4)) / 2, B = (m) => ((m + 3) * (m + 2) * (m + 1)) / 6, h = (m) => B(m) - B(m - a) - B(m - b) + B(m - a - b);
          return { lv: 2, q: R`$C\subset\P^3$ is the complete intersection of surfaces of degrees $${a}$ and $${b}$. Find its degree and arithmetic genus.`, a: [deg, g], labels: [R`\deg C`, "p_a"], v: [h(11) - h(10), 1 - h(0)], hint: R`Write the Hilbert polynomial with $\binom{m+3}3$ shifted by $0$, $${a}$, $${b}$ and $${a + b}$.`, why: [R`$0\to S(-${a + b})\to S(-${a})\oplus S(-${b})\to S\to S_C\to0$ gives $p_C(m)=\binom{m+3}3-\binom{m+3-${a}}3-\binom{m+3-${b}}3+\binom{m+3-${a + b}}3$.`, R`This simplifies to $${a * b}\,m-\frac{${a * b}(${a + b}-4)}2$.`, R`So the degree is $${deg}$ and $p_a=1-p_C(0)=1+\frac{${a * b}\cdot${f.par(a + b - 4)}}2=${g}$.`] };
        },
        (r) => {
          const k = r.int(2, 8), m = r.int(1, 5), a = Math.min(k, m + 1); /* rank of evaluation of monomials on k points of a line */ const mons = []; for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) mons.push([i, j]); const pr = 10007, M = Array.from({ length: k }, (_, t) => mons.map(([i, j]) => { let v = 1; for (let s = 0; s < i; s++) v = (v * (t + 1)) % pr; for (let s = 0; s < j; s++) v = (v * (2 * t + 5)) % pr; return v; })); let rk = 0; for (let c = 0; c < mons.length && rk < k; c++) { const p = M.findIndex((row, i) => i >= rk && row[c]); if (p < 0) continue; [M[rk], M[p]] = [M[p], M[rk]]; let inv = 1, b = M[rk][c], e = pr - 2; while (e) { if (e & 1) inv = (inv * b) % pr; b = (b * b) % pr; e >>= 1; } for (let i = rk + 1; i < k; i++) { const q = (M[i][c] * inv) % pr; if (q) M[i] = M[i].map((x, j) => f.mod(x - q * M[rk][j], pr)); } rk++; }
          return { lv: 2, q: R`$Z\subset\P^2$ is a set of $${k}$ distinct points on one line. How many independent conditions do they impose on curves of degree $${m}$? (That is, find $\dim(S_Z)_{${m}}$.)`, a, v: rk, hint: R`Restrict a form of degree $${m}$ to the line. When does vanishing at many points force it to vanish on the whole line?`, why: [R`Restriction to the line sends forms of degree $${m}$ onto binary forms of degree $${m}$, a space of dimension $${m + 1}$.`, R`Evaluation at $${k}$ points of $\P^1$ on binary forms of degree $${m}$ has rank $\min(${k},${m + 1})$, since a nonzero form has at most $${m}$ roots.`, R`So they impose $${a}$ condition${a > 1 ? "s" : ""}.${k > m + 1 ? " Fewer than the number of points: collinear points are special." : ""}`] };
        },
        {
          lv: 2, q: R`The circles $x^2+y^2=1$ and $x^2+y^2=4$ don't meet in $\mathbb A^2_\C$. How is this consistent with Bezout?`,
          mc: [R`They meet at two points at infinity, with multiplicity $2$ at each`, R`They meet at four distinct points at infinity`, R`They meet at one point at infinity with multiplicity $4$`, R`Bezout doesn't apply, because they have a common component`, R`They meet at two points at infinity transversally, and the other two intersections are real`],
          hint: R`Homogenize both and set $z=0$.`,
          why: [R`$x^2+y^2=z^2$ and $x^2+y^2=4z^2$ meet where $3z^2=0$ and $x^2+y^2=0$: $[1:i:0]$ and $[1:-i:0]$.`, R`The ideal contains $z^2$ but not $z$. In the chart $x=1$, near $y=i$, the local ring is $\C[z]/(z^2)$, of length $2$.`, R`$2+2=4=2\cdot2$.`],
        },
        {
          lv: 3, q: R`(Pascal) A hexagon $P_1\cdots P_6$ is inscribed in a smooth conic $Q$. Let $\ell_i=P_iP_{i+1}$. Order the steps showing that the three points $\ell_1\cap\ell_4$, $\ell_2\cap\ell_5$, $\ell_3\cap\ell_6$ are collinear.`,
          order: [R`Let $F=\ell_1\ell_3\ell_5$ and $G=\ell_2\ell_4\ell_6$, two cubics. They meet in $9$ points: the $P_i$ and the three points in question.`, R`Choose a seventh point $P\in Q$, different from the $P_i$, and $\lambda$ with $H=F+\lambda G$ vanishing at $P$.`, R`The cubic $H$ meets the conic $Q$ in at least $7>3\cdot2$ points.`, R`By Bezout $Q$ is a component of $H$: $H=Q\cdot L$ with $L$ a line.`, R`$H$ vanishes at all $9$ points, but the last three aren't on $Q$, so they lie on $L$.`],
          why: [R`Opposite sides have indices of different parity, so the three points are common zeros of $F$ and $G$.`, R`One free parameter $\lambda$ buys one extra point on $Q$, which beats Bezout's number $6$.`, R`The last three points are off $Q$ because each line $\ell_i$ already meets $Q$ in $P_i$ and $P_{i+1}$.`],
        },
        {
          lv: 3, q: R`Prove that an irreducible plane quartic over an algebraically closed field has at most $3$ singular points.`,
          hint: R`If there were $4$, choose a fifth point on the quartic and a conic through all five.`,
          proof: {
            model: [R`Let $C$ be irreducible of degree $4$ and suppose $P_1,\dots,P_4$ are distinct singular points. Choose another point $P_5\in C$, which exists because $C$ is infinite.`, R`Conics form a $\P^5$, as there are $6$ monomials of degree $2$. Passing through a point is one linear condition, so there is a conic $D$ through $P_1,\dots,P_5$.`, R`$C$ is irreducible of degree $4>2$, so it isn't a component of $D$. So $C$ and $D$ have no common component, and Bezout gives $\sum_PI_P(C,D)=8$.`, R`$I_P(C,D)\ge m_P(C)\,m_P(D)$. At $P_1,\dots,P_4$ this is at least $2\cdot1=2$, and at $P_5$ at least $1$.`, R`So $8\ge4\cdot2+1=9$, a contradiction. Hence $C$ has at most $3$ singular points.`],
            rubric: [R`Finds a conic through five points by counting parameters`, R`Explains why $C$ and $D$ share no component`, R`Uses $I_P\ge m_P(C)m_P(D)$ with $m_P(C)\ge2$ at singular points`, R`Gets the contradiction $9>8$`],
          },
        },
      ],
    },

    /* ============================================================ */
    divisors: {
      guide: {
        ideas: [
          R`On a normal variety $X$, a **Weil divisor** is a finite sum $\sum n_YY$ over irreducible closed $Y$ of codimension $1$. $\operatorname{div}(f)=\sum v_Y(f)Y$. $\operatorname{Cl}X$ is divisors modulo $\operatorname{div}(f)$, $f\in k(X)^\times$.`,
          R`**Cartier** divisors are locally $\operatorname{div}$ of one function, and correspond to line bundles $\mathcal O(D)$. On a smooth variety $\operatorname{Pic}X\cong\operatorname{Cl}X$.`,
          R`$H^0(X,\mathcal O(D))=L(D)=\{f:\operatorname{div}(f)+D\ge0\}\cup\{0\}$. On a projective variety it is finite-dimensional.`,
          R`$\operatorname{Cl}\P^n=\Z$ by degree. $\operatorname{Cl}(\P^m\times\P^n)=\Z^2$. $\operatorname{Cl}\mathbb A^n=0$. For irreducible $Z$ of codimension $1$: $\Z\to\operatorname{Cl}X\to\operatorname{Cl}(X\setminus Z)\to0$ is exact, with $1\mapsto[Z]$.`,
          R`On a smooth projective surface there is an intersection pairing. **Adjunction:** $2p_a(C)-2=C\cdot(C+K)$. On $\P^2$, $K=-3H$. On $\P^1\times\P^1$, $K=(-2,-2)$. Blowing up a point adds $E$ with $E^2=-1$.`,
        ],
        approach: [
          R`To compute a class group, remove divisors until you reach something with $\operatorname{Cl}=0$, such as the spectrum of a UFD.`,
          R`On $\P^1\times\P^1$: $(a,b)\cdot(c,d)=ad+bc$.`,
          R`Strict transform of $C$ with multiplicity $m$ at the blown-up point: $\tilde C=\pi^*C-mE$, so $\tilde C^2=C^2-m^2$.`,
          R`Is a Weil divisor Cartier at $P$? Ask if its ideal is principal in $\mathcal O_P$.`,
        ],
        ex: [{
          q: R`Let $L$ be the line $x=z=0$ on the cone $X:xy=z^2$. Show $L$ isn't Cartier but $2L$ is.`,
          s: [R`Where $y\neq0$, $x=z^2/y$, so $z$ is a uniformizer along $L$ and $v_L(x)=2$. $V(x)=L$ as a set, so $\operatorname{div}(x)=2L$ and $2L$ is principal.`, R`$I(L)=(x,z)$ needs $2$ generators at the vertex, because $x,z$ are independent in $\mathfrak m/\mathfrak m^2$.`, R`So $L$ isn't locally principal at the vertex.`],
          a: R`$\operatorname{Cl}X=\Z/2$, generated by $L$`,
        }],
        traps: [
          R`Degree $0$ doesn't mean principal. It does on $\P^1$, but not on a curve of genus at least $1$.`,
          R`$\operatorname{div}$ of a homogeneous form on $\P^n$ isn't principal. Only ratios of equal degree are functions.`,
          R`Self-intersection can be negative: $E^2=-1$.`,
        ],
        fig: fig.draw(300, 160, [
          P.path("M30 20H250V130H30Z", { c: 0, w: 1.4 }), ...[70, 115, 160, 205].map((x) => P.line(x, 20, x, 130, { c: 1, w: 1.3 })), ...[48, 76, 104].map((y) => P.line(30, y, 250, y, { c: 2, w: 1.3 })),
          P.text(205, 144, "(1,0)", { c: 1, size: 12 }), P.text(272, 76, "(0,1)", { c: 2, size: 12 }), P.path("M30 120C90 110 180 60 250 30", { c: 3, w: 2.4 }), P.text(100, 144, "diagonal (1,1)", { c: 3, size: 12 }),
        ], "The two rulings and the diagonal on P1 x P1"),
        figcap: R`$\P^1\times\P^1$: lines in one ruling are disjoint, so $(1,0)^2=0$. The diagonal has $(1,1)^2=2$.`,
      },
      qs: [
        (r) => {
          const [a, b, c] = r.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4], 3), m = r.int(1, 4), n = r.int(1, 4), k = r.int(1, 4), o = n + k - m;
          return { q: R`Let $f=\dfrac{${pow(a === 0 ? "t" : lin(a, "t"), m)}}{${pow(b === 0 ? "t" : lin(b, "t"), n)}${pow(c === 0 ? "t" : lin(c, "t"), k)}}$ on $\P^1$. Find $v_\infty(f)$ and the number of zeros of $f$ on $\P^1$, counted with multiplicity.`, a: [o, m + Math.max(0, o)], labels: [R`v_\infty(f)`, R`\#\text{zeros}`], v: (() => { const g = (t) => Math.log(Math.abs((t - a) ** m / ((t - b) ** n * (t - c) ** k))); const s = Math.round(-(g(1e7) - g(1e5)) / Math.log(100)); return [s, n + k + Math.max(0, -s)]; })(), hint: R`Put $t=1/s$, or use $\deg\operatorname{div}(f)=0$.`, why: [R`Finite points: $v_{${a}}=${m}$, $v_{${b}}=-${n}$, $v_{${c}}=-${k}$.`, R`The degree of $\operatorname{div}(f)$ is $0$, so $v_\infty=${n}+${k}-${m}=${o}$.`, o > 0 ? R`Zeros: $${m}$ at $t=${a}$ and $${o}$ at $\infty$, total $${m + o}$, matching the $${n + k}$ poles.` : R`$\infty$ ${o === 0 ? "is neither a zero nor a pole" : "is a pole"}, so there are $${m}$ zeros, all at $t=${a}$.`] };
        },
        (r) => {
          const t = r.bool(0.4), d = r.int(2, 9), n = r.int(1, 3); if (t) return { q: R`Let $H\subset\P^{${n + 1}}$ be an irreducible hypersurface of degree $${d}$. What is the order of $\operatorname{Cl}(\P^{${n + 1}}\setminus H)$?`, a: d, v: (() => { let k = 1; while (k % d) k++; return k; })(), hint: R`Use $\Z\xrightarrow{[H]}\operatorname{Cl}\P^{${n + 1}}\to\operatorname{Cl}(\P^{${n + 1}}\setminus H)\to0$.`, why: [R`$\operatorname{Cl}\P^{${n + 1}}=\Z$ by degree, and $[H]=${d}$.`, R`So $\operatorname{Cl}(\P^{${n + 1}}\setminus H)=\Z/${d}$, of order $${d}$.`] };
          let a, b; do { a = r.int(1, 12); b = r.int(1, 12); } while (f.gcd(a, b) === 1 && r.bool(0.8)); const g = f.gcd(a, b);
          return { lv: 2, q: R`$C\subset\P^1\times\P^1$ is an irreducible curve of type $(${a},${b})$. What is the order of the torsion subgroup of $\operatorname{Pic}((\P^1\times\P^1)\setminus C)$?`, a: g, v: (() => { /* smallest k with k*(x,y) in Z(a,b) for primitive (x,y) parallel */ let k = 0; for (let x = 1; x <= a; x++) if ((b * x) % a === 0) k++; return k; })(), hint: R`The group is $\Z^2/\Z(${a},${b})$.`, why: [R`$\operatorname{Pic}(\P^1\times\P^1)=\Z^2$, and removing $C$ kills its class $(${a},${b})$.`, R`$\Z^2/\Z(${a},${b})\cong\Z\oplus\Z/\gcd(${a},${b})$ by Smith normal form.`, R`The torsion has order $\gcd(${a},${b})=${g}$.`] };
        },
        (r) => {
          const p = r.bool(), n = r.int(1, 4), d = r.int(1, 5), a = r.int(1, 6), b = r.int(1, 6); let c = 0; if (p) { const go = (i, s) => { if (i === n) { c++; return; } for (let k = 0; k <= s; k++) go(i + 1, s - k); }; go(0, d); return { q: R`Find $\dim H^0(\P^{${n}},\mathcal O(${d}))$.`, a: f.binom(n + d, n), v: c, hint: R`Sections are homogeneous polynomials.`, why: [R`$H^0(\P^{${n}},\mathcal O(${d}))$ is the space of forms of degree $${d}$ in $${n + 1}$ variables.`, R`Its dimension is $\binom{${n + d}}{${n}}=${f.binom(n + d, n)}$.`] }; }
          for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) c++;
          return { q: R`Find $\dim H^0(\P^1\times\P^1,\mathcal O(${a},${b}))$ and the genus of a smooth curve of type $(${a},${b})$.`, a: [(a + 1) * (b + 1), (a - 1) * (b - 1)], labels: ["h^0", "g"], v: [c, (a * (b - 2) + b * (a - 2)) / 2 + 1], hint: R`Sections are bihomogeneous forms. For the genus use adjunction with $K=(-2,-2)$.`, why: [R`Forms of bidegree $(${a},${b})$: $(${a}+1)(${b}+1)=${(a + 1) * (b + 1)}$.`, R`$2g-2=C\cdot(C+K)=(${a},${b})\cdot(${a - 2},${b - 2})=${a}\cdot${f.par(b - 2)}+${b}\cdot${f.par(a - 2)}=${a * (b - 2) + b * (a - 2)}$.`, R`So $g=${(a - 1) * (b - 1)}=(${a}-1)(${b}-1)$.`] };
        },
        (r) => {
          const d = r.int(2, 6), k = r.int(1, 4); let m; do { m = Array.from({ length: k }, () => r.int(1, Math.max(1, Math.min(3, d - 1)))).sort((x, y) => y - x); } while (C2(d - 1) - m.reduce((s, x) => s + C2(x), 0) < 0); const s2 = d * d - m.reduce((s, x) => s + x * x, 0), g = C2(d - 1) - m.reduce((s, x) => s + C2(x), 0), KC = -3 * d + m.reduce((s, x) => s + x, 0);
          return { lv: 2, q: R`$C\subset\P^2$ has degree $${d}$. Blow up $${k}$ point${k > 1 ? "s" : ""} where $C$ has multiplicit${k > 1 ? "ies" : "y"} $${m.join(",")}$. Find $\tilde C^2$ for the strict transform and $p_a(\tilde C)$.`, a: [s2, g], labels: [R`\tilde C^2`, "p_a"], v: [2 * g - 2 - KC, (s2 + KC) / 2 + 1], hint: R`$\tilde C=${d}H-\sum m_iE_i$ and $K=-3H+\sum E_i$.`, why: [R`$\tilde C=${d}H-\sum m_iE_i$, with $H^2=1$, $E_i^2=-1$ and the rest orthogonal.`, R`$\tilde C^2=${d * d}-${m.map((x) => x * x).join("-")}=${s2}$.`, R`$K\cdot\tilde C=-${3 * d}+${m.join("+")}=${KC}$, so $p_a=\frac{${s2}${f.sg(KC)}}2+1=${g}$.`] };
        },
        {
          lv: 2, q: R`Let $X$ be the cone $xy=z^2$ in $\mathbb A^3$ ($\ch k\neq2$) and $L$ the line $x=z=0$. Which are true?`,
          multi: [[R`$\operatorname{div}(x)=2L$`, true], [R`$L$ is a Cartier divisor`, false], [R`$\operatorname{Cl}X\cong\Z/2$`, true], [R`$\operatorname{Pic}X=\operatorname{Cl}X$`, false], [R`$X$ is normal`, true], [R`The coordinate ring of $X$ is a UFD`, false]],
          hint: R`$L$ isn't locally principal at the vertex. Remove $L$ and see what's left.`,
          why: [R`Near a general point of $L$, $y$ is a unit and $x=z^2/y$, so $v_L(x)=2$. $X\setminus L$ is where $x\neq0$, with ring $k[x,x^{-1},z]$, a UFD. So $\operatorname{Cl}X$ is generated by $L$ with $2L\sim0$.`, R`$(x,z)$ needs two generators at the vertex, so $L$ isn't Cartier and $\operatorname{Cl}X=\Z/2$ is strictly bigger than $\operatorname{Pic}X$.`, R`$X$ is a hypersurface singular only in codimension $2$, so it is normal. A normal Noetherian domain is a UFD iff its class group is $0$.`],
        },
        {
          lv: 2, q: R`Claim: every divisor of degree $0$ on a smooth projective curve $X$ is principal. Where does this argument fail?`,
          mc: [R`Let $D=P-Q$ with $P\neq Q$ in $X$.`, R`Choose $f\in k(X)$ with a simple zero at $P$, a simple pole at $Q$, and no other zeros or poles.`, R`Then $\operatorname{div}(f)=P-Q=D$.`, R`Such $P-Q$ generate the divisors of degree $0$, so all of them are principal.`], keep: true, ans: 1,
          hint: R`What would the degree of $f:X\to\P^1$ be?`,
          why: [R`Such an $f$ would be a map $X\to\P^1$ of degree $1$, so an isomorphism.`, R`So it exists only if $X\cong\P^1$. On a curve of genus at least $1$, $P-Q$ is never principal for $P\ne Q$.`, R`Degree $0$ divisors modulo principal ones form the Jacobian, a $g$-dimensional variety.`],
        },
        {
          lv: 2, q: R`Which line bundles on $\P^1\times\P^1$ are ample?`,
          multi: [[R`$\mathcal O(1,1)$`, true], [R`$\mathcal O(2,0)$`, false], [R`$\mathcal O(3,1)$`, true], [R`$\mathcal O(1,-1)$`, false], [R`$\mathcal O(0,0)$`, false]],
          hint: R`Restrict to a line in each ruling. The restriction of an ample bundle to a curve has positive degree.`,
          why: [R`$\mathcal O(a,b)$ restricts to $\mathcal O(a)$ and $\mathcal O(b)$ on the two rulings, so ample needs $a,b>0$.`, R`If $a,b>0$ it is very ample: combine Veronese maps with the Segre map.`, R`$\mathcal O(2,0)$ is globally generated but contracts one ruling, so it isn't ample.`],
        },
        {
          lv: 3, q: R`Prove that $\operatorname{Cl}(\P^n)\cong\Z$ for $n\ge1$, generated by a hyperplane.`,
          hint: R`Irreducible hypersurfaces are $V(F)$ with $F$ an irreducible form. Compare $F$ with a power of $x_0$.`,
          proof: {
            model: [R`An irreducible closed $Y\subset\P^n$ of codimension $1$ is $V(F)$ for an irreducible form $F$, unique up to scalars, because $k[x_0,\dots,x_n]$ is a UFD. Set $\deg Y=\deg F$ and extend to $\deg:\operatorname{Div}\P^n\to\Z$.`, R`A nonzero rational function is $f=G/H$ with forms $G,H$ of equal degree. Factor $G=\prod F_i^{a_i}$, $H=\prod F_i^{b_i}$ with the $F_i$ irreducible and distinct. Then $\operatorname{div}(f)=\sum(a_i-b_i)V(F_i)$.`, R`Its degree is $\sum(a_i-b_i)\deg F_i=\deg G-\deg H=0$. So $\deg$ descends to $\operatorname{Cl}\P^n\to\Z$.`, R`It is surjective, since the hyperplane $H_0=V(x_0)$ has degree $1$.`, R`For injectivity let $D=\sum n_iV(F_i)$ have degree $0$. Then $f=\prod F_i^{n_i}$ is a ratio of forms of equal degree, so $f\in k(\P^n)^\times$ and $\operatorname{div}(f)=D$. So $D\sim0$.`, R`Hence $\deg:\operatorname{Cl}\P^n\to\Z$ is an isomorphism, and $D\sim(\deg D)H_0$ for every $D$.`],
            rubric: [R`Identifies prime divisors with irreducible forms`, R`Shows principal divisors have degree $0$`, R`Shows degree $0$ divisors are principal by writing down the function`, R`Notes surjectivity from a hyperplane`],
          },
        },
      ],
    },

    /* ============================================================ */
    curvesag: {
      guide: {
        ideas: [
          R`$X$ is a smooth projective curve over $k=\bar k$ of genus $g$. **Riemann-Roch:** $\ell(D)-\ell(K-D)=\deg D+1-g$, where $\ell(D)=\dim L(D)$.`,
          R`$\ell(K)=g$ and $\deg K=2g-2$. If $\deg D<0$, $\ell(D)=0$. If $\deg D>2g-2$, $\ell(D)=\deg D+1-g$.`,
          R`**Riemann-Hurwitz.** $\varphi:X\to Y$ separable of degree $n$ with tame ramification: $2g_X-2=n(2g_Y-2)+\sum_P(e_P-1)$.`,
          R`**Plane curves.** A smooth one of degree $d$ has $g=\binom{d-1}2$. In general the normalization has genus $\binom{d-1}2-\sum\delta_P$, with $\delta=1$ for a node or cusp and $\binom m2$ for an ordinary $m$-fold point.`,
          R`$\deg D\ge2g$ makes $|D|$ base point free. $\deg D\ge2g+1$ makes it very ample. For $g\ge2$, $K$ gives an embedding in $\P^{g-1}$ if and only if $X$ isn't hyperelliptic.`,
        ],
        approach: [
          R`For $\ell(D)$, look at $\deg D$ first: negative, above $2g-2$, or in between, where you must study $K-D$.`,
          R`For the genus, use Riemann-Hurwitz if you see a covering ($y^n=f(x)$) and the degree formula if you see a plane curve.`,
          R`To find a map of degree $d$ to $\P^1$, find a $D$ of degree $d$ with $\ell(D)\ge2$ and no base points.`,
          R`On $y^2=x^3+ax+b$: three collinear points add to $0$. Slope of the chord, then $x_3=m^2-x_1-x_2$, and reflect.`,
        ],
        ex: [{
          q: R`Find the genus of the smooth projective model of $y^2=f(x)$, $f$ squarefree of degree $n$ ($\ch k\neq2$).`,
          s: [R`$x:X\to\P^1$ has degree $2$. It ramifies over each root of $f$, and over $\infty$ exactly when $n$ is odd.`, R`So there are $n$ branch points if $n$ is even and $n+1$ if $n$ is odd. Call the number $b$.`, R`$2g-2=2(-2)+b$, so $g=\frac{b-2}2$.`],
          a: R`$g=\left\lfloor\frac{n-1}2\right\rfloor$`,
        }],
        traps: [
          R`The plane closure of $y^2=f(x)$ with $\deg f\ge4$ is singular at infinity, so $\binom{d-1}2$ gives the wrong genus.`,
          R`Don't drop $\ell(K-D)$ unless $\deg D>2g-2$.`,
          R`Riemann-Hurwitz needs separable maps. Frobenius has no separable derivative, and wild ramification adds more than $e-1$.`,
        ],
        fig: (() => { const g = (x) => x ** 3 - 3 * x + 3, x1 = -1.6, y1 = Math.sqrt(g(x1)), x2 = 0.4, y2 = Math.sqrt(g(x2)), m = (y2 - y1) / (x2 - x1), x3 = m * m - x1 - x2, y3 = y1 + m * (x3 - x1), lo = -2.1038; return fig.plot({ x: [-2.6, 2.9], y: [-4, 4], nonum: true, h: 220, w: 270, par: [ellPar(g, lo, 2.8)], segs: [[-2.5, y1 + m * (-2.5 - x1), 2.8, y1 + m * (2.8 - x1), { c: 2, w: 1.5 }], [x3, -3.6, x3, 3.6, { c: 0, dash: true, w: 1.3 }]], pts: [[x1, y1, "P", { c: 2 }], [x2, y2, "Q", { c: 2 }], [x3, y3, "", { c: 2 }], [x3, -y3, "P+Q", { c: 3, dx: -24, dy: 8 }]], alt: "Group law on an elliptic curve" }); })(),
        figcap: R`Adding points on an elliptic curve: third intersection, then reflect.`,
      },
      qs: [
        (r) => {
          let d, n, c, t; do { d = r.int(3, 7); n = r.int(0, 4); c = r.int(0, 2); t = r.int(0, d > 4 ? 1 : 0); } while (C2(d - 1) - n - c - 3 * t < 0 || n + c + t === 0); const g = C2(d - 1) - n - c - 3 * t; const it = [n ? R`$${n}$ node${n > 1 ? "s" : ""}` : "", c ? R`$${c}$ cusp${c > 1 ? "s" : ""}` : "", t ? R`$1$ ordinary triple point` : ""].filter(Boolean).join(", ");
          return { q: R`An irreducible plane curve over $\C$ of degree $${d}$ has exactly these singularities: ${it}. What is the genus of its normalization?`, a: g, v: 1 + (d * (d - 3)) / 2 - (n * 2 + c * 2 + t * 6) / 2, hint: R`$g=\binom{d-1}2-\sum\delta_P$.`, why: [R`$\binom{${d - 1}}2=${C2(d - 1)}$.`, R`Nodes and cusps have $\delta=1$, and an ordinary triple point has $\delta=\binom32=3$. The total is $${n + c + 3 * t}$.`, R`$${C2(d - 1)}-${n + c + 3 * t}=${g}$.`] };
        },
        (r) => {
          const m = r.pick([2, 3, 4, 5]), n = r.int(3, 9), gi = f.gcd(m, n), tot = n * (m - 1) + (m - gi), g = (m * -2 + tot + 2) / 2; let chi = m * (2 - (n + 1)) + n + gi;
          return { lv: 2, q: R`Find the genus of the smooth projective model of $y^{${m}}=f(x)$ over $\C$, with $f$ squarefree of degree $${n}$.`, a: g, v: (2 - chi) / 2, hint: R`Apply Riemann-Hurwitz to $x:X\to\P^1$. Over $\infty$ there are $\gcd(${m},${n})$ points.`, why: [R`$x$ has degree $${m}$. Over each of the $${n}$ roots of $f$ there is one point with $e=${m}$, contributing $${n}\cdot${m - 1}=${n * (m - 1)}$.`, R`Over $\infty$ there are $\gcd(${m},${n})=${gi}$ points with $e=${m / gi}$, contributing $${gi}\cdot${m / gi - 1}=${m - gi}$.`, R`$2g-2=-${2 * m}+${tot}=${2 * g - 2}$, so $g=${g}$.`] };
        },
        (r) => {
          const g = r.int(2, 7), t = r.int(0, 3); if (t === 0) { const d = r.int(2 * g - 1, 2 * g + 8); return { q: R`$X$ has genus $${g}$ and $D$ is a divisor of degree $${d}$. Find $\ell(D)$.`, a: d + 1 - g, v: (() => { let l = g, e = 2 * g - 2; /* l(K)=g, then l(K+P)=g, each further point adds 1 */ e++; while (e < d) { e++; l++; } return l; })(), hint: R`Compare $${d}$ with $2g-2=${2 * g - 2}$.`, why: [R`$\deg(K-D)=${2 * g - 2}-${d}<0$, so $\ell(K-D)=0$.`, R`$\ell(D)=${d}+1-${g}=${d + 1 - g}$.`] }; }
          const n = r.int(2, 4), a = (2 * n - 1) * (g - 1);
          return { q: R`$X$ is a smooth projective curve of genus $${g}$. Find $\ell(${n}K)$.`, a, v: n * (2 * g - 2) + 1 - g, hint: R`$\deg${n}K=${n}(2g-2)$. Is that above $2g-2$?`, why: [R`$\deg(${n}K)=${n}\cdot${2 * g - 2}=${n * (2 * g - 2)}>${2 * g - 2}$.`, R`So $\ell(K-${n}K)=0$ and $\ell(${n}K)=${n * (2 * g - 2)}+1-${g}=${a}$.${n === 2 ? " This is $3g-3$, the dimension of the space of quadratic differentials." : ""}`] };
        },
        (r) => {
          const g = r.int(2, 6), k = r.int(2, 2 * g + 4), a = k >= 2 * g ? k + 1 - g : Math.floor(k / 2) + 1; let v = 0; for (let n = 0; n <= k; n++) if (n % 2 === 0 || n >= 2 * g + 1) v++;
          return { lv: 2, q: R`Let $X:y^2=f(x)$ with $f$ squarefree of degree $${2 * g + 1}$, and $P$ the point at infinity. Find $\ell(${k}P)$.`, a, v, hint: R`Functions with poles only at $P$ are $\C[x,y]$. Find the pole orders of $x$ and $y$ at $P$.`, why: [R`$x$ has a pole of order $2$ at $P$ and $y$ one of order $${2 * g + 1}$. Functions regular away from $P$ are $\C[x]\oplus\C[x]y$, and the pole orders $2i$ and $2j+${2 * g + 1}$ are all different.`, R`So $\ell(${k}P)$ counts such orders up to $${k}$: $${Array.from({ length: k + 1 }, (_, n) => n).filter((n) => n % 2 === 0 || n >= 2 * g + 1).join(",")}$.`, R`That gives $${a}$. The genus is $${g}$, so Riemann-Roch without the correction term would give $${k + 1 - g}$.`] };
        },
        (r) => {
          let x1, y1, x2, y2, a, b; do { x1 = r.int(-4, 4); x2 = r.int(-4, 5); y1 = r.nz(-6, 6); y2 = r.nz(-6, 6); if (x1 === x2) continue; const t = y2 * y2 - y1 * y1 - x2 ** 3 + x1 ** 3; a = t / (x2 - x1); b = y1 * y1 - x1 ** 3 - a * x1; } while (x1 === x2 || !Number.isInteger(a) || Math.abs(a) > 30 || 4 * a ** 3 + 27 * b * b === 0 || y1 === y2 && r.bool(0.8)); const p = y2 - y1, q = x2 - x1, X = [p * p - (x1 + x2) * q * q, q * q], Y = [-(y1 * q ** 3 + p * (X[0] - x1 * q * q)), q ** 3]; const xx = X[0] / X[1], yy = Y[0] / Y[1];
          return { lv: 2, q: R`On $y^2=${f.poly([1, 0, a, b])}$ let $P=(${x1},${y1})$ and $Q=(${x2},${y2})$. Find $P+Q$.`, a: [f.fr(...X), f.fr(...Y)], labels: ["x", "y"], v: Math.abs(yy * yy - xx ** 3 - a * xx - b) < 1e-6 * Math.max(1, Math.abs(xx) ** 3) && Math.abs((-yy - y1) * q - p * (xx - x1)) < 1e-6 * Math.max(1, Math.abs(yy)) ? [xx, yy] : [NaN, NaN], hint: R`Slope $m=\frac{y_2-y_1}{x_2-x_1}$, then $x_3=m^2-x_1-x_2$. Don't forget to reflect.`, why: [R`$m=\frac{${p}}{${q}}=${f.frac(p, q)}$.`, R`$x_3=m^2-x_1-x_2=${f.frac(p * p, q * q)}${f.sg(-x1)}${f.sg(-x2)}=${f.frac(...X)}$.`, R`The third point on the line has $y=${f.frac(-Y[0], Y[1])}$. Reflecting gives $P+Q=\left(${f.frac(...X)},${f.frac(...Y)}\right)$.`] };
        },
        {
          lv: 2, q: R`$X$ is a smooth projective curve of genus $g$ over $\C$. Which are true?`,
          multi: [[R`If $g=2$, $X$ has a degree $2$ map to $\P^1$`, true], [R`If $g=3$ and $X$ isn't hyperelliptic, $X$ is a smooth plane quartic`, true], [R`Every $X$ of genus $4$ is a smooth plane curve`, false], [R`If $g\ge1$, every morphism $\P^1\to X$ is constant`, true], [R`If $g\geq2$, every nonconstant morphism $X\to X$ is an isomorphism`, true], [R`If $g=1$, every nonconstant morphism $X\to X$ is an isomorphism`, false]],
          hint: R`Apply Riemann-Hurwitz to maps. Smooth plane curves have genus $0,0,1,3,6,\dots$`,
          why: [R`For $g=2$, $\deg K=2$ and $\ell(K)=2$. For $g=3$ the canonical map embeds $X$ in $\P^2$ with degree $4$. No smooth plane curve has $\binom{d-1}2=4$.`, R`Riemann-Hurwitz gives $2g_{\text{source}}-2\ge n(2g_{\text{target}}-2)$. It forbids $\P^1\to X$ for $g\ge1$, and for $X\to X$ with $g\ge2$ it forces $n=1$.`, R`On an elliptic curve, multiplication by $2$ has degree $4$.`],
        },
        {
          lv: 2, q: R`Claim: if $\deg D\ge g$, then $\ell(D)=\deg D+1-g$. Where does this argument fail?`,
          mc: [R`Riemann-Roch: $\ell(D)=\deg D+1-g+\ell(K-D)$.`, R`$\deg(K-D)=2g-2-\deg D$.`, R`Since $\deg D\ge g$, $\deg(K-D)<0$, so $\ell(K-D)=0$.`, R`So $\ell(D)=\deg D+1-g$.`], keep: true, ans: 2,
          hint: R`Substitute $\deg D=g$ in $2g-2-\deg D$.`,
          why: [R`$\deg D\ge g$ only gives $\deg(K-D)\le g-2$, which is nonnegative for $g\geq2$.`, R`Example: $g\ge2$, $D=K$. $\deg K=2g-2\ge g$, but $\ell(K)=g$ and not $g-1$.`, R`The right hypothesis is $\deg D\ge2g-1$. For $g\le\deg D\le2g-2$ the formula holds for general $D$ only.`],
        },
        {
          lv: 3, q: R`Let $X$ have genus $1$ and $O\in X$. Order the steps showing $X$ is a plane cubic.`,
          order: [R`Riemann-Roch with $g=1$ gives $\ell(nO)=n$ for all $n\ge1$.`, R`So $L(2O)=\langle1,x\rangle$ and $L(3O)=\langle1,x,y\rangle$, where $x$ has a pole of order exactly $2$ at $O$ and $y$ one of order exactly $3$.`, R`The seven functions $1,x,y,x^2,xy,x^3,y^2$ all lie in $L(6O)$, which has dimension $6$.`, R`So they satisfy a linear relation. $y^2$ and $x^3$ both occur in it, being the only ones with a pole of order $6$.`, R`This is a cubic equation, satisfied by the image of $[x:y:1]:X\to\P^2$.`, R`$3O$ has degree $3\ge2g+1$, so it is very ample and the map is an embedding.`],
          why: [R`$\ell(K-nO)=0$ because $\deg(K-nO)=-n<0$.`, R`The jump in $\ell(nO)$ at each $n\ge2$ supplies functions with pole orders $2$ and $3$.`, R`$7>6$ forces a relation, and pole orders show it is a cubic with both leading terms.`],
        },
        {
          lv: 3, q: R`Use Riemann-Roch to prove: (a) a smooth projective curve of genus $0$ over $k=\bar k$ is isomorphic to $\P^1$; (b) a curve of genus $2$ has a morphism of degree $2$ to $\P^1$.`,
          hint: R`(a) Compute $\ell(P)$. (b) Compute $\ell(K)$ and check that $|K|$ has no base points.`,
          proof: {
            model: [R`(a) Let $P\in X$. $\deg(K-P)=-2-1<0$, so $\ell(P)=1+1-0=2$. So there is a nonconstant $f\in L(P)$.`, R`$f$ has at most a simple pole at $P$ and no others. It isn't constant, so it has a pole, which is simple. So $f:X\to\P^1$ has degree $1$: the fibre over $\infty$ is $P$ with multiplicity $1$.`, R`A degree $1$ map induces an isomorphism of function fields. So it is a birational morphism of smooth projective curves, hence an isomorphism.`, R`(b) For $g=2$, $\deg K=2$ and $\ell(K)=2$. Choose an effective canonical divisor $D$ (possible as $\ell(K)>0$) and a nonconstant $f\in L(D)$. Its polar divisor is at most $D$, so $f:X\to\P^1$ has degree $1$ or $2$.`, R`Degree $1$ would give $X\cong\P^1$, which has genus $0\neq2$. So the degree is $2$.`],
            rubric: [R`Computes $\ell(P)=2$ in genus $0$`, R`Identifies the degree of $f$ with the degree of its pole divisor`, R`Explains why degree $1$ implies isomorphism`, R`For genus $2$: $\ell(K)=2$, $\deg K=2$, and rules out degree $1$`],
          },
        },
      ],
    },

    /* ============================================================ */
    schemes: {
      guide: {
        ideas: [
          R`A **sheaf** assigns $\mathcal F(U)$ to each open $U$, with restrictions, so that sections agreeing on overlaps glue uniquely. Exactness is tested on **stalks** $\mathcal F_P=\varinjlim_{U\ni P}\mathcal F(U)$.`,
          R`$\Spec A$ has structure sheaf with $\mathcal O(D(f))=A_f$ and stalks $A_{\mathfrak p}$. A **scheme** is locally $\Spec$ of rings. $\Hom(X,\Spec A)\cong\Hom(A,\mathcal O_X(X))$ for every scheme $X$.`,
          R`On $\Spec A$, quasi-coherent sheaves $\tilde M$ are the same as $A$-modules, and their global section functor is exact. Fibre products are $\Spec A\times_{\Spec R}\Spec B=\Spec(A\otimes_RB)$.`,
          R`**Cohomology of $\P^n$:** $h^0(\mathcal O(d))=\binom{n+d}n$ for $d\ge0$, $h^n(\mathcal O(d))=\binom{-d-1}n$ for $d\le-n-1$, and all other $h^i(\mathcal O(d))$ are $0$.`,
          R`**Properties of morphisms:** separated (diagonal closed), proper (separated, finite type, universally closed), finite $=$ proper with finite fibres (for locally Noetherian targets), flat (all $\mathcal O_{Y,f(x)}\to\mathcal O_{X,x}$ flat).`,
        ],
        approach: [
          R`Reduce to affine charts, then translate to algebra.`,
          R`Fibre of $f:X\to Y$ over $y$: $X\times_Y\Spec\kappa(y)$. In algebra, $B\otimes_A\kappa(\mathfrak p)$.`,
          R`For maps of sheaves, check injective and surjective on stalks. Surjective on stalks doesn't mean surjective on sections.`,
          R`Compute cohomology with $0\to\mathcal O(-d)\to\mathcal O\to\mathcal O_X\to0$ for a hypersurface $X$ of degree $d$.`,
        ],
        ex: [{
          q: R`Describe the scheme-theoretic intersection of $y=0$ and $y=x^2$ in $\mathbb A^2_k$.`,
          s: [R`Intersection means fibre product: $k[x,y]/(y)\otimes_{k[x,y]}k[x,y]/(y-x^2)$.`, R`$=k[x,y]/(y,y-x^2)=k[x]/(x^2)$.`],
          a: R`$\Spec k[x]/(x^2)$: one point with length $2$, which records the tangency`,
        }],
        traps: [
          R`The underlying space doesn't determine the scheme. $\Spec k$ and $\Spec k[x]/(x^2)$ are both one point.`,
          R`The points of $X\times_SY$ aren't pairs of points. $\Spec\C\times_{\Spec\R}\Spec\C$ has $2$ points.`,
          R`The presheaf image and presheaf cokernel usually need sheafification.`,
        ],
        fig: fig.draw(320, 130, [
          P.line(20, 40, 138, 40, { c: 1 }), P.line(182, 40, 300, 40, { c: 1 }), P.path("M138 40C150 40 152 26 160 26S170 40 182 40M138 40C150 40 152 54 160 54S170 40 182 40", { c: 1, w: 1.4, dash: true }), P.dot(160, 26, "", { c: 2 }), P.dot(160, 54, "", { c: 2 }), P.text(160, 74, "glue by t ↦ t: doubled origin", { size: 12 }),
          P.ellipse(160, 104, 90, 12, { c: 1 }), P.dot(70, 104, "0", { c: 2, dx: -12, dy: 0 }), P.dot(250, 104, "∞", { c: 2, dx: 13, dy: 0 }), P.text(160, 104, "glue by t ↦ 1/t: ℙ^1", { size: 12 }),
        ], "Two ways to glue two affine lines"),
        figcap: R`Two ways to glue $\mathbb A^1\cup\mathbb A^1$ along $\mathbb A^1\setminus0$. Only the second is separated.`,
      },
      qs: [
        (r) => {
          const ps = r.sample([2, 3, 5, 7, -1, 11], 3), k = r.int(0, 2), L = k === 0 ? ps : k === 1 ? [ps[0], ps[1], ps[0] * ps[1]] : [ps[0], ps[0], ps[1]]; const cl = new Set(); for (let m = 0; m < 8; m++) { let x = 1; L.forEach((a, i) => { if ((m >> i) & 1) x *= a; }); cl.add(Math.sign(x) * f.sq(Math.abs(x))[1]); } const deg = k === 0 ? 8 : 4;
          return { lv: 2, q: R`How many points does $\Spec\left(\Q(\sqrt{${L[0]}})\otimes_\Q\Q(\sqrt{${L[1]}})\otimes_\Q\Q(\sqrt{${L[2]}})\right)$ have?`, a: 8 / deg, v: 8 / cl.size, hint: R`The ring is a product of copies of the compositum. Compare dimensions over $\Q$.`, why: [R`The algebra is finite étale of dimension $8$ over $\Q$, so it is a product of fields. Each is generated by the images of the three square roots, so it is the compositum $K$.`, k === 0 ? R`$${L.join(",")}$ are independent modulo squares, so $[K:\Q]=8$.` : k === 1 ? R`$${L[2]}=${L[0]}\cdot${f.par(L[1])}$, so $K=\Q(\sqrt{${L[0]}},\sqrt{${L[1]}})$ has degree $4$.` : R`Two of the fields coincide, so $K=\Q(\sqrt{${L[0]}},\sqrt{${L[2]}})$ has degree $4$.`, R`Number of points: $8/${deg}=${8 / deg}$.`] };
        },
        (r) => {
          const n = r.int(1, 3), d = r.int(-7, 4), h0 = d >= 0 ? f.binom(n + d, n) : 0, hn = -d - 1 >= n ? f.binom(-d - 1, n) : 0; let a = 0, b = 0; const go = (i, s) => { if (i === n) { if (s >= 0) a++; return; } for (let k = 0; k <= s; k++) go(i + 1, s - k); }; if (d >= 0) go(0, d); const g2 = (i, s) => { if (i === n) { if (s >= 1) b++; return; } for (let k = 1; k < s; k++) g2(i + 1, s - k); }; g2(0, -d);
          return { q: R`Find $h^0$ and $h^{${n}}$ of $\mathcal O(${d})$ on $\P^{${n}}$.`, a: [h0, hn], labels: ["h^0", `h^{${n}}`], v: [a, b], hint: R`$H^{${n}}(\P^{${n}},\mathcal O(d))$ has basis the monomials $x_0^{-a_0}\cdots x_{${n}}^{-a_{${n}}}$ of degree $d$ with all $a_i\ge1$.`, why: [d >= 0 ? R`$h^0=\binom{${n + d}}{${n}}=${h0}$, counting forms of degree $${d}$.` : R`There are no forms of negative degree, so $h^0=0$.`, hn ? R`$h^{${n}}=\binom{${-d}-1}{${n}}=${hn}$, counting monomials with all exponents at most $-1$ and total degree $${d}$.` : R`All $${n + 1}$ exponents would be at most $-1$, giving degree at most $-${n + 1}<${d}$. So $h^{${n}}=0$.`, R`Serre duality agrees: $h^{${n}}(\mathcal O(${d}))=h^0(\mathcal O(${-d - n - 1}))$.`] };
        },
        (r) => {
          const d = r.int(2, 8), a = C2(d - 1), chi = (m) => ((m + 2) * (m + 1)) / 2;
          return { q: R`$C\subset\P^2$ is a curve of degree $${d}$, possibly singular or reducible. Find $h^1(C,\mathcal O_C)$.`, a, v: 1 - (chi(0) - chi(-d)), hint: R`Use $0\to\mathcal O(-${d})\to\mathcal O\to\mathcal O_C\to0$ on $\P^2$.`, why: [R`The long exact sequence contains $H^1(\mathcal O)\to H^1(\mathcal O_C)\to H^2(\mathcal O(-${d}))\to H^2(\mathcal O)$.`, R`$H^1(\P^2,\mathcal O)=H^2(\P^2,\mathcal O)=0$, so $h^1(\mathcal O_C)=h^2(\mathcal O(-${d}))$.`, R`$h^2(\mathcal O(-${d}))=\binom{${d}-1}2=${a}$.`] };
        },
        (r) => {
          const L = [[R`$\P^1_k$ (glue two lines by $t\mapsto1/t$)`, "$k$", R`A polynomial in $t$ that is also a polynomial in $1/t$ is constant.`], [R`the affine line with doubled origin (glue two lines by $t\mapsto t$)`, "$k[t]$", R`A section is a pair of polynomials that agree on $t\neq0$, so one polynomial.`], [R`$\mathbb A^2_k\setminus\{0\}$`, "$k[x,y]$", R`$k[x,y]_x\cap k[x,y]_y=k[x,y]$ inside $k(x,y)$, by unique factorization.`], [R`$\Spec k\sqcup\Spec k$`, R`$k\times k$`, R`Sections on a disjoint union are pairs.`], [R`the open set $D(x)\subset\mathbb A^1_k=\Spec k[x]$`, R`$k[x,x^{-1}]$`, R`$\mathcal O(D(f))=A_f$ with $f=x$.`], [R`$\mathbb A^1_k\times_k\P^1_k$, with coordinate $t$ on $\mathbb A^1$`, "$k[t]$", R`Global functions on $\P^1_A$ are $A$, with $A=k[t]$.`]], c = r.pick(L), pool = ["$k$", "$k[t]$", "$k[x,y]$", R`$k\times k$`, R`$k[x,x^{-1}]$`].filter((x) => x !== c[1]);
          return { q: R`What is the ring of global functions $\mathcal O(X)$ for $X=$ ${c[0]}?`, mc: [c[1], ...pool], hint: R`Cover by affine opens and find the sections that agree on overlaps.`, why: [R`By the sheaf axiom, global sections are compatible families on an affine cover.`, c[2], R`So $\mathcal O(X)=$ ${c[1]}.`] };
        },
        {
          lv: 2, q: R`Which statements about morphisms are true?`,
          multi: [[R`Finite morphisms are proper`, true], [R`$\Spec k[x,y]/(xy)\to\Spec k[x]$ is flat`, false], [R`The open immersion $\mathbb A^1\setminus0\to\mathbb A^1$ is flat`, true], [R`The open immersion $\mathbb A^1\setminus0\to\mathbb A^1$ is proper`, false], [R`The normalization of a nodal curve is flat`, false], [R`$\mathbb A^1_k\to\Spec k$ is proper`, false]],
          hint: R`Over $k[x]$, flat means torsion-free. For the node, count points in fibres of a finite map.`,
          why: [R`In $k[x,y]/(xy)$ the element $y$ is killed by $x$, so there is torsion. Localizations are flat.`, R`$\mathbb A^1\setminus0$ isn't closed in $\mathbb A^1$, so that map isn't closed. $\mathbb A^1\to\Spec k$ isn't universally closed: project $xy=1$ in $\mathbb A^1\times\mathbb A^1$.`, R`A finite flat map has constant fibre degree on a connected base. The normalization has degree $1$ generically and a fibre of degree $2$ at the node.`],
        },
        {
          lv: 2, q: R`On a topological space $X$, which assignments $U\mapsto\mathcal F(U)$ are **always** sheaves?`,
          multi: [[R`Continuous functions $U\to\R$`, true], [R`Bounded continuous functions $U\to\R$`, false], [R`Constant functions $U\to\Z$`, false], [R`Locally constant functions $U\to\Z$`, true], [R`Continuous sections over $U$ of a fixed map $p:E\to X$`, true]],
          hint: R`The question is whether the property can be checked locally.`,
          why: [R`Continuity, local constancy and $p\circ s=\id$ can be checked near each point, so compatible sections glue to a section.`, R`Boundedness isn't local: $x$ is bounded on each $(-n,n)$ but not on $\R$.`, R`Different constants on two disjoint opens agree on the empty overlap but don't glue to a constant. Locally constant functions fix this.`],
        },
        {
          lv: 2, q: R`Let $X=\C\setminus0$ with its usual topology, $\mathcal O$ the sheaf of holomorphic functions, $\mathcal O^\times$ the nowhere zero ones. Claim: $z$ has a holomorphic logarithm on $X$. Where does this argument fail?`,
          mc: [R`$\exp:\mathcal O\to\mathcal O^\times$ is a morphism of sheaves of groups.`, R`It is surjective on stalks: near any point a nowhere zero function has a logarithm.`, R`So $\mathcal O(X)\to\mathcal O^\times(X)$ is surjective.`, R`$z\in\mathcal O^\times(X)$, so $z=e^{g}$ with $g\in\mathcal O(X)$.`], keep: true, ans: 2,
          hint: R`Is the global sections functor exact on the right?`,
          why: [R`$\exp$ is a surjective map of sheaves, so the first two steps hold.`, R`Taking global sections is only left exact. The obstruction lies in $H^1(X,2\pi i\Z)\cong\Z$, through the long exact sequence.`, R`$g'=1/z$ would have integral $0$ around the unit circle, but $\oint\frac{dz}z=2\pi i$.`],
        },
        {
          lv: 3, q: R`Let $X$ be the affine line over $k$ with doubled origin, glued from $U_1=U_2=\mathbb A^1$. Order the steps showing $X$ isn't separated.`,
          order: [R`Let $i_1,i_2:\mathbb A^1\to X$ be the inclusions of $U_1$ and $U_2$. They agree on $\mathbb A^1\setminus0$ by construction.`, R`If $X$ were separated over $k$, the diagonal $\Delta\subset X\times_kX$ would be closed, so $E=(i_1,i_2)^{-1}(\Delta)$, where the two maps agree, would be closed in $\mathbb A^1$.`, R`$E$ contains the dense set $\mathbb A^1\setminus0$, so $E=\mathbb A^1$.`, R`But $i_1(0)\neq i_2(0)$, the two origins. This is a contradiction.`],
          why: [R`Separated is the algebraic version of Hausdorff: maps that agree on a dense set should agree everywhere.`, R`The locus of agreement is the preimage of the diagonal.`, R`The two charts give maps that agree off the origin but not at it.`],
        },
        {
          lv: 3, q: R`Prove that a nonempty scheme $X$ is integral (every $\mathcal O_X(U)$, $U\neq\varnothing$ open, is a domain) if and only if it is reduced and irreducible.`,
          hint: R`If $fg=0$ on $U$, look at the closed sets where $f$ and $g$ vanish. On an affine open in a reduced scheme, a function vanishing at every point is $0$.`,
          proof: {
            model: [R`Suppose $X$ is integral. All $\mathcal O_X(U)$ are domains, so they have no nilpotents and $X$ is reduced.`, R`If $X$ were reducible, there would be nonempty disjoint opens $U_1,U_2$. The sheaf axiom gives $\mathcal O_X(U_1\cup U_2)=\mathcal O_X(U_1)\times\mathcal O_X(U_2)$ with both factors nonzero. That isn't a domain, a contradiction.`, R`Conversely let $X$ be reduced and irreducible, $U$ nonempty open, and $f,g\in\mathcal O_X(U)$ with $fg=0$. Let $Y=\{x\in U:f_x\in\mathfrak m_x\}$ and $Z=\{x\in U:g_x\in\mathfrak m_x\}$. These are closed in $U$: on $\Spec A$ they are $V(f)$ and $V(g)$.`, R`For $x\in U$, $f_xg_x=0\in\mathfrak m_x$, which is prime, so $Y\cup Z=U$. $U$ is open in an irreducible space, so it is irreducible. Say $Y=U$.`, R`On an affine open $\Spec A\subseteq U$, $f|_{\Spec A}$ lies in every prime of $A$, so it is nilpotent. $A$ is reduced, so $f|_{\Spec A}=0$. Affine opens cover $U$, so $f=0$.`, R`$U\ne\varnothing$ gives $\mathcal O_X(U)\neq0$. So $\mathcal O_X(U)$ is a domain.`],
            rubric: [R`Uses disjoint opens and the sheaf axiom to show integral implies irreducible`, R`Defines the closed vanishing loci and shows they cover $U$`, R`Uses that an element in every prime is nilpotent, with reducedness`, R`Passes from affine opens to $U$`],
          },
        },
      ],
    },
  });
})();
