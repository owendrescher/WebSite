/* Smooth Manifolds */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* polynomials in x, y as lists of [coefficient, i, j] */
  const N2 = (T) => { const m = new Map(); T.forEach(([c, i, j]) => { const k = i + "," + j; m.set(k, (m.get(k) || 0) + c); }); return [...m].filter((e) => e[1]).map(([k, c]) => [c, ...k.split(",").map(Number)]).sort((a, b) => b[1] + b[2] - a[1] - a[2] || b[1] - a[1]); };
  const dx = (T) => N2(T.filter((t) => t[1]).map(([c, i, j]) => [c * i, i - 1, j])), dy = (T) => N2(T.filter((t) => t[2]).map(([c, i, j]) => [c * j, i, j - 1]));
  const mul = (A, B) => N2(A.flatMap((a) => B.map((b) => [a[0] * b[0], a[1] + b[1], a[2] + b[2]]))), neg = (A) => A.map(([c, i, j]) => [-c, i, j]), add = (...A) => N2(A.flat());
  const mono = (i, j, u, v) => [i ? u + (i > 1 ? `^{${i}}` : "") : "", j ? v + (j > 1 ? `^{${j}}` : "") : ""];
  const tx = (T, u = "x", v = "y") => f.lc(T.map((t) => t[0]), T.map((t) => mono(t[1], t[2], u, v).join("")));
  const an = (T, u = "x", v = "y") => f.lc(T.map((t) => t[0]), T.map((t) => mono(t[1], t[2], u, v).filter(Boolean).join("*"))).replace(/[{}]/g, "");
  const ev = (T, x, y) => T.reduce((s, [c, i, j]) => s + c * x ** i * y ** j, 0);
  const br = (T) => (T.length > 1 || (T[0] && T[0][0] < 0) ? "(" + tx(T) + ")" : tx(T));
  const PTS = [[0.7, 1.3], [-1.1, 0.6], [1.9, -0.8]], cl = (a, b) => Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(a), Math.abs(b));
  /* is the typed answer equal to g(x, y) at the test points? */
  const same = (s, g) => PTS.every(([x, y]) => cl(MQ.val(s, { x, y }), g(x, y)));
  const D = (g, i) => (x, y) => (i ? num.d((t) => g(x, t), y) : num.d((t) => g(t, y), x));
  const rp = (r, k, d, c = 4) => { let T; do T = N2(Array.from({ length: k }, () => { const i = r.int(0, d); return [r.nz(-c, c), i, r.int(0, d - i)]; })); while (!T.length); return T; };
  const wind = (g) => { let w = 0, p = g(0); for (let i = 1; i <= 3000; i++) { const q = g((2 * Math.PI * i) / 3000); w += Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]); p = q; } return w / (2 * Math.PI); };

  MQ.add("manifolds", {
    charts: {
      guide: {
        ideas: [
          R`A topological $n$-manifold is a **Hausdorff, second countable** space in which every point has a neighborhood homeomorphic to an open subset of $\R^n$.`,
          R`A smooth atlas is a cover by charts $(U,\varphi)$ whose transition maps $\psi\varphi^{-1}$ are smooth. It lies in a unique maximal atlas, the smooth structure.`,
          R`$F:M\to N$ is smooth if it is continuous and every $\psi F\varphi^{-1}$ is smooth. A diffeomorphism is a smooth bijection with smooth inverse.`,
          R`Every open cover has a smooth **partition of unity** subordinate to it. This is how local constructions become global.`,
          R`If a Lie group $G$ acts smoothly, **freely and properly** on $M$, then $M/G$ is a smooth manifold of dimension $\dim M-\dim G$, and $M\to M/G$ is a submersion.`,
        ],
        approach: [
          R`To show something is a manifold: give charts and transition maps, or use the regular value theorem, or the quotient theorem.`,
          R`To show it is not: remove a point and compare connectedness with $\R^n$, or find two points without disjoint neighborhoods.`,
          R`For a transition map: apply the inverse of the first chart, then the second chart.`,
          R`For a dimension: count free parameters, then subtract independent conditions and group dimensions.`,
        ],
        ex: {
          q: R`Find the transition map between stereographic projections of $S^n$ from the north and south poles.`,
          s: [R`$\varphi_N(x,t)=\frac{x}{1-t}$ and $\varphi_S(x,t)=\frac{x}{1+t}$ for $(x,t)\in\R^n\times\R$, $|x|^2+t^2=1$.`, R`Both are multiples of $x$, and $|\varphi_N|\,|\varphi_S|=\frac{|x|^2}{1-t^2}=1$.`, R`So $\varphi_S=\varphi_N/|\varphi_N|^2$.`],
          a: R`$u\mapsto u/|u|^2$ on $\R^n\setminus\{0\}$, which is smooth`,
        },
        traps: [
          R`Locally Euclidean does not imply Hausdorff: the line with two origins.`,
          R`Two atlases can give **different** smooth structures that are still diffeomorphic, as with $x$ and $x^3$ on $\R$.`,
          R`A smooth homeomorphism need not be a diffeomorphism: $x\mapsto x^3$.`,
        ],
        fig: fig.draw(320, 190, [P.ellipse(160, 50, 130, 40, { c: 0 }), P.circle(130, 50, 26, { c: 1, fill: true }), P.circle(168, 50, 26, { c: 2, fill: true }), P.text(108, 16, "U", { c: 1 }), P.text(190, 16, "V", { c: 2 }), P.text(272, 50, "M"), P.rect(20, 120, 90, 60, { c: 1 }), P.rect(210, 120, 90, 60, { c: 2 }), P.arrow(120, 80, 80, 116, { c: 1, label: "φ", off: 12 }), P.arrow(180, 80, 236, 116, { c: 2, label: "ψ", off: 12 }), P.arrow(114, 152, 206, 152, { label: "ψφ^{-1}" })], "Two overlapping charts and their transition map"),
        figcap: R`Smoothness is a condition on $\psi\varphi^{-1}$, a map between open sets of $\R^n$.`,
      },
      qs: [
        (r) => {
          let p, q; do { p = r.int(-6, 6); q = r.int(-6, 6); } while (p * p + q * q < 2);
          const s = p * p + q * q, t = (s - 1) / (s + 1), X = (2 * p) / (s + 1), Y = (2 * q) / (s + 1);
          return {
            q: R`Stereographic projection of $S^2$ from the north pole sends a point to $(${p},${q})$. What are the coordinates $(u,v)$ of the same point under projection from the south pole?`, a: [f.fr(p, s), f.fr(q, s)], labels: ["u", "v"], v: [X / (1 + t), Y / (1 + t)],
            hint: R`The transition map is inversion in the unit circle.`,
            why: [R`$\varphi_S\varphi_N^{-1}(w)=w/|w|^2$.`, R`$|w|^2=${p * p}+${q * q}=${s}$.`, R`So $(u,v)=\left(${f.frac(p, s)},${f.frac(q, s)}\right)$.`],
          };
        },
        (r) => {
          const i = r.int(0, 2), j = (i + r.int(1, 2)) % 3, h = [["1", "u", "v"], ["u", "1", "v"], ["u", "v", "1"]][i], o = h.filter((_, k) => k !== j), dv = (a, b) => (a === "1" ? "1" : a) + "/" + b;
          const c = (k) => [0, 1, 2].filter((x) => x !== k).map((x) => R`\frac{x_${x}}{x_${k}}`).join(",");
          const H = (u, v) => h.map((s) => (s === "u" ? u : s === "v" ? v : 1)), ok = PTS.every(([u, v]) => { const w = H(u, v), z = w.map((t) => t / w[j]).filter((_, k) => k !== j); return o.every((s, k) => cl(MQ.val(dv(s, h[j]), { u, v }), z[k])); });
          return {
            q: R`On $\R P^2$ let $\varphi_{${i}}[x_0:x_1:x_2]=\left(${c(i)}\right)$ and $\varphi_{${j}}[x_0:x_1:x_2]=\left(${c(j)}\right)$. Find $\varphi_{${j}}\varphi_{${i}}^{-1}(u,v)$.`, a: o.map((s) => dv(s, h[j])), labels: [R`\text{first}`, R`\text{second}`], v: ok,
            hint: R`$\varphi_{${i}}^{-1}(u,v)=[${h.join(":")}]$.`,
            why: [R`$\varphi_{${i}}^{-1}(u,v)=[${h.join(":")}]$.`, R`Apply $\varphi_{${j}}$: divide the other two entries by the entry $x_{${j}}=${h[j]}$.`, R`This gives $\left(\frac{${o[0]}}{${h[j]}},\frac{${o[1]}}{${h[j]}}\right)$, smooth where $${h[j]}\ne0$.`],
          };
        },
        (r) => {
          const n = r.int(3, 8), k = r.int(1, n - 1), m = r.int(2, 6);
          const c = r.pick([
            [R`the Grassmannian of $${k}$-planes in $\R^{${n}}$`, k * (n - k), R`Near a fixed $${k}$-plane $V$, other planes are graphs of linear maps $V\to V^\perp$, that is, $${n - k}\times${k}$ matrices.`],
            [R`$O(${n})$`, (n * (n - 1)) / 2, R`$A^TA=I$ is $\frac{${n}\cdot${n + 1}}2$ independent equations on $${n * n}$ entries.`],
            [R`$SL_{${n}}(\R)$`, n * n - 1, R`One regular equation, $\det A=1$, on $${n * n}$ entries.`],
            [R`$\C P^{${m}}$ (real dimension)`, 2 * m, R`It is $S^{${2 * m + 1}}/S^1$, with $S^1$ acting freely.`],
            [R`$U(${m})$ (real dimension)`, m * m, R`$A^*A=I$ is an equation in Hermitian matrices, which have real dimension $${m * m}$, on $${2 * m * m}$ real entries.`],
            [R`the space of orthonormal $${k}$-frames in $\R^{${n}}$`, n * k - (k * (k + 1)) / 2, R`There are $${n * k}$ entries and $\frac{${k}\cdot${k + 1}}2$ orthonormality conditions.`],
            [R`the tangent bundle of $S^{${n}}\times S^{${k}}$`, 2 * (n + k), R`$\dim TM=2\dim M$, and $\dim M=${n}+${k}$.`],
          ]);
          return { q: R`What is the dimension of ${c[0]}?`, a: c[1], why: [c[2], R`So the dimension is $${c[1]}$.`] };
        },
        {
          lv: 2, q: R`Which of these, with the subspace or quotient topology, are topological manifolds (without boundary)?`,
          multi: [[R`The graph of $y=|x|$ in $\R^2$`, true], [R`$\{(x,y):xy=0\}\subset\R^2$`, false], [R`The cone $\{x^2+y^2=z^2\}\subset\R^3$`, false], [R`Two copies of $\R$ glued along $\R\setminus\{0\}$ by the identity`, false], [R`$GL_n(\R)$`, true]],
          hint: R`Remove the suspicious point from a small connected neighborhood and count components.`,
          why: [R`The graph of $|x|$ is homeomorphic to $\R$. $GL_n(\R)$ is open in $\R^{n^2}$.`, R`Removing the crossing point of $xy=0$ leaves $4$ local pieces, but a point of $\R$ leaves $2$. The cone minus its vertex is locally disconnected, while $\R^2$ minus a point is not.`, R`The glued lines have two origins with no disjoint neighborhoods, so the space is not Hausdorff.`],
        },
        {
          lv: 2, q: R`Let $M=\R$ with the atlas $\{\varphi(x)=x\}$ and $M'=\R$ with the atlas $\{\psi(x)=x^3\}$. Which is true?`,
          mc: [R`The smooth structures differ, but $M$ and $M'$ are diffeomorphic`, R`The smooth structures are equal`, R`$M$ and $M'$ are homeomorphic but not diffeomorphic`, R`$M'$ is not a smooth manifold because $x^3$ has a critical point`],
          why: [R`$\psi$ is a homeomorphism $\R\to\R$, and an atlas with one chart is automatically smooth. So $M'$ is a smooth manifold.`, R`$\varphi\psi^{-1}(t)=t^{1/3}$ is not smooth at $0$, so the structures differ.`, R`The map $F:M'\to M$, $F(x)=x^3$, reads as $\varphi F\psi^{-1}(t)=t$ in charts, so it is a diffeomorphism.`],
        },
        {
          lv: 2, q: R`For which actions is the quotient, with its natural structure, a smooth manifold (no boundary) and the quotient map a covering or submersion?`,
          multi: [[R`$\Z/2$ on $S^n$ by $x\mapsto-x$`, true], [R`$\Z$ on $\R^2$ by $(x,y)\mapsto(x+n,(-1)^ny)$`, true], [R`$\Z/2$ on $\R$ by $x\mapsto-x$`, false], [R`$S^1$ on $S^3\subset\C^2$ by $\lambda(z,w)=(\lambda z,\lambda w)$`, true], [R`$\Z$ on $S^1$ by rotation through $n\theta$, with $\theta/2\pi$ irrational`, false]],
          hint: R`Check that the action is free and proper.`,
          why: [R`A finite or compact group always acts properly, so only freeness matters for it. The first and fourth are free: quotients $\R P^n$ and $S^2$.`, R`The second moves $x$ by integers, so it is free and proper. The quotient is the open Möbius band.`, R`$x\mapsto-x$ fixes $0$, and $\R/\pm$ is a half-line. Irrational rotation has dense orbits, so the quotient is not Hausdorff.`],
        },
        {
          lv: 2, q: R`$A,B$ are disjoint closed subsets of a smooth manifold $M$. Order the construction of a smooth $g:M\to[0,1]$ with $g=0$ on $A$ and $g=1$ on $B$.`,
          order: [R`Set $U=M\setminus A$ and $V=M\setminus B$, which are open`, R`$U\cup V=M$, because $A\cap B=\varnothing$`, R`Take a partition of unity $\rho_U+\rho_V=1$ with $\supp\rho_U\subseteq U$, $\supp\rho_V\subseteq V$`, R`Let $g=\rho_U$. Its support misses $A$, so $g=0$ on $A$`, R`On $B$ we have $\rho_V=0$, so $g=1-\rho_V=1$`],
          why: [R`You need an open cover before a partition of unity exists, and disjointness is what makes $U,V$ a cover.`, R`The value on $B$ comes from the other function vanishing there.`],
        },
        {
          lv: 3, q: R`Prove that a compact smooth $n$-manifold $M$ admits an injective immersion into some $\R^N$ (hence an embedding).`,
          proof: {
            model: [R`By compactness choose finitely many charts $(U_i,\varphi_i)$, $i\le k$, and smooth $\rho_i:M\to[0,1]$ with compact support in $U_i$ such that the sets $W_i=\operatorname{int}\{\rho_i=1\}$ cover $M$. (Start from small coordinate balls inside charts.)`, R`Extend $\rho_i\varphi_i$ by $0$ outside $U_i$. It is smooth on $M$. Define $F=(\rho_1\varphi_1,\dots,\rho_k\varphi_k,\rho_1,\dots,\rho_k):M\to\R^{nk+k}$.`, R`**Injective:** let $F(p)=F(q)$ and $p\in W_i$. Then $\rho_i(q)=\rho_i(p)=1$, so $q\in U_i$ and $\varphi_i(q)=\varphi_i(p)$. Hence $p=q$.`, R`**Immersion:** on $W_i$ the component $\rho_i\varphi_i$ equals $\varphi_i$, whose differential is injective. So $dF_p$ is injective for all $p$.`, R`$M$ is compact and $\R^N$ is Hausdorff, so the continuous injection $F$ is a homeomorphism onto its image. Thus $F$ is an embedding.`],
            rubric: [R`Uses finitely many charts with bump functions equal to $1$ on sets covering $M$`, R`Includes the bump functions themselves as components, and uses them for injectivity`, R`Checks $dF$ is injective`, R`Uses compactness for the homeomorphism onto the image`],
          },
        },
      ],
    },

    tangent: {
      guide: {
        ideas: [
          R`$T_pM$ is the space of **derivations** at $p$: linear $v:C^\infty(M)\to\R$ with $v(fg)=f(p)v(g)+g(p)v(f)$. Equivalently, velocities $\gamma'(0)$ of curves through $p$.`,
          R`In coordinates $(x^i)$ a basis is $\partial/\partial x^i|_p$. Change of coordinates: $\frac{\partial}{\partial x^i}=\sum_j\frac{\partial y^j}{\partial x^i}\frac{\partial}{\partial y^j}$.`,
          R`$dF_p:T_pM\to T_{F(p)}N$ is $dF_p(v)(g)=v(g\circ F)$. In coordinates it is the Jacobian matrix. Chain rule: $d(G\circ F)_p=dG_{F(p)}\circ dF_p$.`,
          R`For $f:M\to\R$, $df_p(v)=v(f)$. The $dx^i$ are the dual basis of $T_p^*M$.`,
          R`$TM$ is a smooth manifold of dimension $2n$. $M$ is **parallelizable** if $TM\cong M\times\R^n$. Lie groups are, $S^2$ is not.`,
        ],
        approach: [
          R`For $dF_p(v)$: pick a curve with velocity $v$, push it forward and differentiate. This is fastest for matrix maps.`,
          R`For open subsets of $\R^n$ or matrix spaces, identify $T_p$ with the vector space itself.`,
          R`To change coordinates on vectors use the Jacobian. For covectors substitute $dy^j=\sum\frac{\partial y^j}{\partial x^i}dx^i$.`,
        ],
        ex: {
          q: R`Compute the differential of $\det:GL_n(\R)\to\R$ at $A$.`,
          s: [R`Use the curve $A+tH$: $\det(A+tH)=\det A\cdot\det(I+tA^{-1}H)$.`, R`$\det(I+tB)=1+t\tr B+O(t^2)$.`],
          a: R`$d(\det)_A(H)=\det(A)\,\tr(A^{-1}H)$`,
        },
        traps: [
          R`$\partial/\partial x$ depends on the **whole** coordinate system, not just on $x$. Changing $y$ changes $\partial/\partial x$.`,
          R`Vectors push forward pointwise, but $F_*X$ is in general not a vector field on $N$. It is one if $F$ is a diffeomorphism.`,
          R`$T_pM$ and $T_qM$ are different vector spaces. There is no natural way to add vectors at different points.`,
        ],
        fig: fig.plot({ x: [-0.5, 3], y: [-0.5, 3], equal: true, w: 260, par: [{ x: (t) => 2.5 * Math.cos(t), y: (t) => 2.5 * Math.sin(t), t: [0, 1.57], c: 1 }], segs: [[0, 0, 1.768, 1.768, { c: 0, dash: true }], [1.768, 1.768, 2.475, 2.475, { c: 2, arrow: true }], [1.768, 1.768, 1.06, 2.475, { c: 3, arrow: true }]], labels: [[2.72, 2.3, "∂_r", { c: 2 }], [1.1, 2.72, "∂_θ", { c: 3 }]], pts: [[1.768, 1.768, "p", { dx: 14, dy: 10 }]] }),
        figcap: R`$\partial_r$ and $\partial_\theta$ are velocities of the coordinate curves. $|\partial_\theta|=r$.`,
      },
      qs: [
        (r) => {
          const A = rp(r, 2, 2, 4), B = rp(r, 2, 2, 4), p = [r.int(-2, 3), r.int(-2, 3)], J = [[ev(dx(A), ...p), ev(dy(A), ...p)], [ev(dx(B), ...p), ev(dy(B), ...p)]];
          const ga = (x, y) => ev(A, x, y), gb = (x, y) => ev(B, x, y);
          return {
            q: R`$F:\R^2\to\R^2$ is $F(x,y)=\left(${tx(A)},\ ${tx(B)}\right)$. Give the matrix of $dF_p$ at $p=(${p})$ in the standard bases.`, mat: J, v: [[D(ga, 0)(...p), D(ga, 1)(...p)], [D(gb, 0)(...p), D(gb, 1)(...p)]],
            hint: R`The rows are the differentials of the two components.`,
            why: [R`The Jacobian is $\begin{pmatrix}${tx(dx(A))}&${tx(dy(A))}\\${tx(dx(B))}&${tx(dy(B))}\end{pmatrix}$.`, R`At $(${p})$ this is $${f.mat(J)}$. Its columns are $dF_p(\partial_x)$ and $dF_p(\partial_y)$.`],
          };
        },
        (r) => {
          const c = r.nz(-5, 5), n = r.int(2, 4), s = `${-c * n}x` + (n > 2 ? "^" + (n - 1) : "");
          return {
            lv: 2, q: R`Let $u=x$ and $v=y${f.sg(c).replace(/1$/, (m) => (Math.abs(c) === 1 ? "" : m))}x^{${n}}$ be new coordinates on $\R^2$. Write $\dfrac{\partial}{\partial u}=\alpha\,\partial_x+\beta\,\partial_y$ with $\alpha,\beta$ in terms of $x$.`, a: [1, s], labels: [R`\alpha`, R`\beta`], v: PTS.every(([x, y]) => { const v = y + c * x ** n, g = (u) => v - c * u ** n; return cl(num.d(g, x), MQ.val(s, { x })); }),
            hint: R`$\partial/\partial u$ differentiates with $v$ held constant, not $y$.`,
            why: [R`Invert: $x=u$ and $y=v${f.sg(-c).replace(/1$/, (m) => (Math.abs(c) === 1 ? "" : m))}u^{${n}}$.`, R`Hold $v$ fixed: $\frac{\partial x}{\partial u}=1$ and $\frac{\partial y}{\partial u}=${f.lc([-c * n], [n > 2 ? `u^{${n - 1}}` : "u"])}$.`, R`So $\partial_u=\partial_x${f.sg(-c * n)}x${n > 2 ? `^{${n - 1}}` : ""}\,\partial_y$. Although $u=x$, $\partial_u\ne\partial_x$.`],
          };
        },
        (r) => {
          const T = rp(r, 3, 3, 3), p = [r.int(-2, 2), r.int(-2, 2)], w = [r.nz(-4, 4), r.nz(-4, 4)], k = [r.nz(-5, 5), r.nz(-5, 5)], gx = ev(dx(T), ...p), gy = ev(dy(T), ...p);
          return {
            q: R`$\gamma(t)=(${f.lc([p[0], w[0], k[0]], ["", "t", "t^2"])},\ ${f.lc([p[1], w[1], k[1]], ["", "t", "t^2"])})$ and $g(x,y)=${tx(T)}$. Compute $\gamma'(0)$ applied to $g$ as a derivation.`, a: w[0] * gx + w[1] * gy, v: num.d((t) => ev(T, p[0] + w[0] * t + k[0] * t * t, p[1] + w[1] * t + k[1] * t * t), 0),
            why: [R`$\gamma(0)=(${p})$ and $\gamma'(0)=${f.lc(w, [R`\partial_x`, R`\partial_y`])}$. The $t^2$ terms do not matter.`, R`At $(${p})$: $g_x=${gx}$ and $g_y=${gy}$.`, R`$\gamma'(0)g=${f.par(w[0])}\cdot${f.par(gx)}+${f.par(w[1])}\cdot${f.par(gy)}=${w[0] * gx + w[1] * gy}$.`],
          };
        },
        (r) => {
          let A, H; do { A = [[r.int(-3, 4), r.int(-3, 4)], [r.int(-3, 4), r.int(-3, 4)]]; H = [[r.int(-3, 3), r.int(-3, 3)], [r.int(-3, 3), r.int(-3, 3)]]; } while (!f.det(A) || H.flat().filter((x) => x).length < 3);
          const sq = r.bool(), S = f.mmul(A, H).map((w, i) => w.map((x, j) => x + f.mmul(H, A)[i][j])), at = (t) => A.map((w, i) => w.map((x, j) => x + t * H[i][j])), dd = A[0][0] * H[1][1] + H[0][0] * A[1][1] - A[0][1] * H[1][0] - H[0][1] * A[1][0];
          if (sq) return {
            lv: 2, q: R`$F(A)=A^2$ on $2\times2$ matrices. Compute $dF_A(H)$ for $A=${f.mat(A)}$, $H=${f.mat(H)}$.`, mat: S, v: [0, 1].map((i) => [0, 1].map((j) => num.d((t) => f.mmul(at(t), at(t))[i][j], 0))),
            hint: R`Expand $(A+tH)^2$. Matrices do not commute.`,
            why: [R`$(A+tH)^2=A^2+t(AH+HA)+t^2H^2$, so $dF_A(H)=AH+HA$, not $2AH$.`, R`$AH=${f.mat(f.mmul(A, H))}$ and $HA=${f.mat(f.mmul(H, A))}$.`, R`The sum is $${f.mat(S)}$.`],
          };
          return {
            lv: 2, q: R`Compute $d(\det)_A(H)$ for $A=${f.mat(A)}$ and $H=${f.mat(H)}$.`, a: dd, v: num.d((t) => f.det(at(t)), 0),
            hint: R`$d(\det)_A(H)=\det(A)\tr(A^{-1}H)=\tr(\operatorname{adj}(A)H)$.`,
            why: [R`$\operatorname{adj}(A)=${f.mat([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]])}$.`, R`$\operatorname{adj}(A)H=${f.mat(f.mmul([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], H))}$.`, R`Its trace is $${dd}$, the coefficient of $t$ in $\det(A+tH)$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`If $v$ is a derivation at $p$ and $g$ is constant, then $v(g)=0$`, true], [R`If $f=g$ on a neighborhood of $p$, then $v(f)=v(g)$ for all $v\in T_pM$`, true], [R`$TS^1$ is diffeomorphic to $S^1\times\R$`, true], [R`$TS^2$ is isomorphic to $S^2\times\R^2$ as a vector bundle`, false], [R`If $v(f)=0$ for all $v\in T_pM$, then $f$ is constant near $p$`, false]],
          why: [R`$v(1)=v(1\cdot1)=2v(1)$ gives $v(1)=0$. Multiplying $f-g$ by a bump function gives locality.`, R`$\partial_\theta$ trivializes $TS^1$. A trivialization of $TS^2$ would give a nowhere-zero field, impossible as $\chi(S^2)=2$.`, R`$df_p=0$ at one point only says $p$ is a critical point, like $x^2$ at $0$.`],
        },
        {
          lv: 3, q: R`Order the proof that derivations at $0\in\R^n$ are spanned by $\partial_1|_0,\dots,\partial_n|_0$.`,
          order: [R`Let $v$ be a derivation at $0$ and $g\in C^\infty(\R^n)$`, R`Write $g(x)-g(0)=\int_0^1\frac{d}{dt}g(tx)\,dt=\sum_ix_ih_i(x)$ with $h_i(x)=\int_0^1\partial_ig(tx)\,dt$`, R`The $h_i$ are smooth and $h_i(0)=\partial_ig(0)$`, R`Apply $v$: $v(g)=\sum_i\big(v(x_i)h_i(0)+0\cdot v(h_i)\big)$`, R`So $v=\sum_iv(x_i)\,\partial_i|_0$`],
          why: [R`The factorization has to be available, with $h_i$ smooth, before the product rule can be applied.`, R`The second term in the product rule drops out because $x_i$ vanishes at $0$.`],
        },
        {
          lv: 2, q: R`What is the differential of inversion $\iota:GL_n(\R)\to GL_n(\R)$, $\iota(A)=A^{-1}$?`,
          mc: [R`$d\iota_A(H)=-A^{-1}HA^{-1}$`, R`$d\iota_A(H)=-A^{-2}H$`, R`$d\iota_A(H)=-HA^{-2}$`, R`$d\iota_A(H)=A^{-1}HA^{-1}$`],
          hint: R`Differentiate $A(t)A(t)^{-1}=I$.`,
          why: [R`Let $A(t)=A+tH$ and $B(t)=A(t)^{-1}$. Differentiate $A(t)B(t)=I$ at $t=0$: $HB+A B'(0)=0$.`, R`So $B'(0)=-A^{-1}HA^{-1}$. The other formulas agree only when $A$ and $H$ commute (or have the wrong sign).`],
        },
        {
          lv: 2, q: R`Let $F:M\to N$ be smooth with $M$ connected and $dF_p=0$ for every $p\in M$. Prove that $F$ is constant.`,
          proof: {
            model: [R`Assume $M\neq\varnothing$, fix $p_0\in M$ and let $S=F^{-1}(F(p_0))$. It is nonempty, and closed because points of $N$ are closed.`, R`$S$ is open: let $p\in S$. Take a chart $(V,\psi)$ at $F(p)$ and, by continuity, a chart $(U,\varphi)$ at $p$ with $F(U)\subseteq V$ and $\varphi(U)$ a ball.`, R`$G=\psi F\varphi^{-1}$ is a smooth map from a ball to $\R^n$ with zero Jacobian everywhere.`, R`For $x,y$ in the ball, $G(y)-G(x)=\int_0^1DG(x+t(y-x))(y-x)\,dt=0$, so $G$ is constant and $F=F(p)$ on $U$. Thus $U\subseteq S$.`, R`$S$ is nonempty, open and closed in the connected space $M$, so $S=M$.`],
            rubric: [R`Reduces to $\R^n$ with charts, making sure $F(U)\subseteq V$`, R`Proves local constancy on a convex coordinate set`, R`Uses connectedness through an open-and-closed argument`],
          },
        },
      ],
    },

    submanifolds: {
      guide: {
        ideas: [
          R`$F$ is an **immersion** if $dF_p$ is injective for all $p$, a **submersion** if surjective for all $p$. By the constant rank theorem these look locally like $x\mapsto(x,0)$ and $(x,y)\mapsto x$.`,
          R`**Inverse function theorem:** if $dF_p$ is an isomorphism, $F$ is a diffeomorphism from a neighborhood of $p$ onto a neighborhood of $F(p)$.`,
          R`$c$ is a **regular value** of $F:M^m\to N^n$ if $dF_p$ is onto at every $p\in F^{-1}(c)$ (so values not attained are regular).`,
          R`**Regular value theorem:** then $S=F^{-1}(c)$ is empty or an embedded submanifold of dimension $m-n$, and $T_pS=\ker dF_p$.`,
          R`An **embedding** is an immersion that is a homeomorphism onto its image. An injective immersion that is proper, for instance with compact domain, is an embedding.`,
        ],
        approach: [
          R`To show $S$ is a submanifold, write it as a level set and check $dF_p$ is onto at every point **of $S$**.`,
          R`Choose the target well: for $A^TA=I$, map into symmetric matrices, not all matrices.`,
          R`For tangent spaces, compute $\ker dF_p$.`,
          R`If the value is critical, look at the set directly. It may or may not be a submanifold.`,
        ],
        ex: {
          q: R`Show $SL_n(\R)$ is a submanifold of $M_n(\R)$ and find its tangent space at $I$.`,
          s: [R`$SL_n=\det^{-1}(1)$, and $d(\det)_A(H)=\det(A)\tr(A^{-1}H)$.`, R`For $\det A=1$, take $H=A$: $d(\det)_A(A)=n\ne0$. So $1$ is a regular value.`, R`$T_I=\ker(H\mapsto\tr H)$.`],
          a: R`Dimension $n^2-1$, with $T_ISL_n=\{H:\tr H=0\}$`,
        },
        traps: [
          R`The regular value theorem is sufficient, not necessary. $\{x^3=0\}$ is a submanifold of $\R$ although $0$ is a critical value.`,
          R`An injective immersion need not be an embedding: a line of irrational slope in the torus.`,
          R`A critical point makes its **value** critical even if other points of the level set are fine.`,
        ],
        fig: fig.contour({ x: [-2.2, 2.2], y: [-2.2, 2.2], f: (x, y) => x ** 3 - 3 * x + y * y, levels: [-2.6, -1, 1, 2, 3], hi: 3, pts: [[-1, 0, "saddle", { dx: 0, dy: -14 }], [1, 0, "min", { dx: 0, dy: -12 }]], h: 250, w: 300 }),
        figcap: R`Level sets of $x^3-3x+y^2$. The critical level $2$ crosses itself and is not a submanifold.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 4), b = r.int(-5, 5), k = r.nz(-4, 4), g = (x) => x ** 3 - 3 * a * a * x + b;
          return {
            q: R`$f:\R^2\to\R$, $f(x,y)=x^3-${3 * a * a}x${b ? f.sg(b) : ""}${f.sg(k).replace(/1$/, Math.abs(k) === 1 ? "" : "1")}y^2$. Which values of $f$ are **not** regular values?`, set: [b - 2 * a ** 3, b + 2 * a ** 3], v: [g(a), g(-a)],
            why: [R`$df=(3x^2-${3 * a * a})\,dx${f.sg(2 * k)}y\,dy$ vanishes at $x=\pm${a}$, $y=0$.`, R`$f(${a},0)=${a ** 3}-${3 * a ** 3}${b ? f.sg(b) : ""}=${g(a)}$ and $f(-${a},0)=${g(-a)}$.`, R`Every other number is a regular value, so its level set is a smooth curve.`],
          };
        },
        (r) => {
          const A = r.nz(1, 4), B = r.nz(-4, 4), C = r.nz(-4, 4), p = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], u = r.nz(-4, 4), w = r.nz(-4, 4), c = A * p[0] ** 2 + B * p[1] ** 2 + C * p[2] ** 2, n = -(A * p[0] * u + B * p[1] * w), d = C * p[2];
          return {
            q: R`$S=\{${f.lc([A, B, C], ["x^2", "y^2", "z^2"])}=${c}\}\subset\R^3$ contains $p=(${p})$. For which $k$ is $(${u},${w},k)$ in $T_pS$?`, a: f.fr(n, d), v: n / d,
            hint: R`$T_pS=\ker dF_p$.`,
            why: [R`$dF_p=${f.lc([2 * A * p[0], 2 * B * p[1], 2 * C * p[2]], ["dx", "dy", "dz"])}$, which is nonzero, so $S$ is a surface near $p$.`, R`Set $dF_p(${u},${w},k)=0$: $${2 * A * p[0] * u + 2 * B * p[1] * w}${f.sg(2 * C * p[2])}k=0$.`, R`So $k=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), pr = [], T = 3 * k * k; for (let c = 1; c <= T; c++) if (T % c === 0) pr.push(c); const c = r.pick(pr), x0 = T / c;
          return {
            lv: 2, q: R`$F(x,y)=(x,\ y^3-${f.co(c)}xy)$. On the line $x=${x0}$, at which values of $y$ does $F$ fail to be a local diffeomorphism?`, set: [k, -k], v: [Math.sqrt((c * x0) / 3), -Math.sqrt((c * x0) / 3)],
            hint: R`Use the inverse function theorem, and check that $F$ really folds at the points where $\det dF=0$.`,
            why: [R`$dF=\begin{pmatrix}1&0\\-${f.co(c)}y&3y^2-${f.co(c)}x\end{pmatrix}$, with determinant $3y^2-${f.co(c)}x$.`, R`At $x=${x0}$ this is $3y^2-${T}=0$, so $y=\pm${k}$.`, R`There $y\mapsto y^3-${T}y$ has a local extremum, so $F$ is not even injective nearby.`],
          };
        },
        {
          lv: 2, q: R`Which subsets of $\R^2$ are embedded smooth $1$-dimensional submanifolds?`,
          multi: [[R`$\{y^3=x^3\}$`, true], [R`$\{y^2=x^3\}$`, false], [R`$\{y^3=x\}$`, true], [R`$\{y=|x|\}$`, false], [R`$\{y^2=x^2(x+1)\}$`, false]],
          hint: R`A submanifold is near each point a smooth graph $y=g(x)$ or $x=g(y)$.`,
          why: [R`$y^3=x^3$ is the line $y=x$, although $0$ is a critical value of $y^3-x^3$. And $x=y^3$ is a smooth graph over $y$.`, R`$y^2=x^3$ is $x=|y|^{2/3}$, not smooth at $0$, and near $0$ it is not a graph over $x$. $|x|$ has a corner for the same reason.`, R`$y^2=x^2(x+1)$ crosses itself at the origin.`],
        },
        {
          lv: 2, q: R`$\gamma:(-\pi,\pi)\to\R^2$, $\gamma(t)=(\sin2t,\sin t)$ traces the figure below. Which description is correct?`,
          fig: fig.plot({ x: [-1.3, 1.3], y: [-1.2, 1.2], w: 250, h: 210, nonum: true, par: [{ x: (t) => Math.sin(2 * t), y: (t) => Math.sin(t), t: [-3.0, 3.0], c: 1 }], pts: [[0, 0, "t = 0", { dx: 34, dy: 2 }]] }),
          mc: [R`An injective immersion that is not an embedding`, R`An embedding`, R`An immersion that is not injective`, R`Injective, but not an immersion at $t=0$`],
          why: [R`$\gamma'(t)=(2\cos2t,\cos t)$. If $\cos t=0$ then $\cos2t=-1$, so $\gamma'$ never vanishes: an immersion.`, R`$\gamma(t)=(0,0)$ only at $t=0$ in $(-\pi,\pi)$, and the rest has no self-crossings, so $\gamma$ is injective.`, R`As $t\to\pm\pi$, $\gamma(t)\to(0,0)=\gamma(0)$, so $\gamma^{-1}$ is not continuous on the image. It is not an embedding.`],
        },
        {
          lv: 2, q: R`**Claim:** the unit circle $S\subset\R^2$ is not a submanifold. Which step fails?`,
          mc: [R`$S=f^{-1}(0)$ for $f(x,y)=(x^2+y^2-1)^2$`, R`$df=2(x^2+y^2-1)(2x\,dx+2y\,dy)$ vanishes at every point of $S$`, R`So $0$ is not a regular value of $f$`, R`So $f^{-1}(0)$ is not a submanifold`], keep: true, ans: 3,
          why: [R`Steps 1 to 3 are correct.`, R`The regular value theorem says regular implies submanifold. It says nothing when the value is critical.`, R`A better function, $x^2+y^2-1$, has $0$ as a regular value and gives the same set.`],
        },
        {
          lv: 2, q: R`Order the proof that an injective immersion $F:M\to N$ with $M$ compact is an embedding.`,
          order: [R`Let $K\subseteq M$ be closed. Since $M$ is compact, $K$ is compact`, R`$F(K)$ is compact, because $F$ is continuous`, R`$F(K)$ is closed in $N$, because $N$ is Hausdorff`, R`So $F:M\to F(M)$ is a continuous bijection taking closed sets to closed sets`, R`It is therefore a homeomorphism onto its image, so the immersion $F$ is an embedding`],
          why: [R`Each step feeds the next: closed, compact, image compact, image closed, then the inverse is continuous.`],
        },
        {
          lv: 3, q: R`Prove that $O(n)=\{A\in M_n(\R):A^TA=I\}$ is a compact embedded submanifold of $M_n(\R)$, and find its dimension and $T_IO(n)$.`,
          proof: {
            model: [R`Let $\mathcal S$ be the space of symmetric $n\times n$ matrices, of dimension $\frac{n(n+1)}2$, and $F:M_n(\R)\to\mathcal S$, $F(A)=A^TA$. Then $F$ is smooth and $O(n)=F^{-1}(I)$.`, R`$dF_A(H)=A^TH+H^TA$, from expanding $F(A+tH)$.`, R`Let $A\in O(n)$ and $B\in\mathcal S$. Put $H=\frac12AB$. Then $dF_A(H)=\frac12A^TAB+\frac12B^TA^TA=\frac12B+\frac12B=B$. So $dF_A$ is onto, and $I$ is a regular value.`, R`Hence $O(n)$ is an embedded submanifold of dimension $n^2-\frac{n(n+1)}2=\frac{n(n-1)}2$, with $T_IO(n)=\ker dF_I=\{H:H+H^T=0\}$.`, R`It is closed as a preimage of a point, and bounded because its columns are unit vectors. So it is compact by Heine-Borel.`],
            rubric: [R`Uses the space of symmetric matrices as the target`, R`Computes $dF_A$ and proves surjectivity at **every** $A\in O(n)$`, R`Gets the dimension and the skew-symmetric tangent space`, R`Proves compactness`],
          },
        },
      ],
    },

    transverse: {
      guide: {
        ideas: [
          R`**Sard:** the set of critical **values** of a smooth map $F:M\to N$ has measure zero. So regular values are dense.`,
          R`$F:M\to N$ is **transverse** to a submanifold $Z\subseteq N$ if $\im dF_p+T_{F(p)}Z=T_{F(p)}N$ whenever $F(p)\in Z$. Then $F^{-1}(Z)$ is a submanifold of the same codimension as $Z$ (or empty).`,
          R`**Degree:** for $M,N$ oriented of equal dimension, $M$ closed and $N$ connected, $\deg F=\sum_{p\in F^{-1}(q)}\sgn\det dF_p$ for any regular value $q$. It is a homotopy invariant. Without orientations it is defined mod $2$.`,
          R`**Poincaré-Hopf:** a vector field with isolated zeros on a closed manifold has $\sum\operatorname{index}=\chi(M)$. A source, a sink and a saddle in dimension $2$ have indices $1,1,-1$.`,
          R`Any map can be made transverse to $Z$ by an arbitrarily small homotopy.`,
        ],
        approach: [
          R`For a degree, pick a regular value with few preimages, and find the sign of the Jacobian at each.`,
          R`For transversality of two submanifolds, check that their tangent spaces span at each intersection point.`,
          R`Expected dimension: $\dim X+\dim Z-\dim Y$. If it is negative, transverse means disjoint.`,
          R`For a planar index, track how $v$ turns along a small counter-clockwise circle.`,
        ],
        ex: {
          q: R`Find the degree of $F:S^1\to S^1$, $F(z)=\bar z^3$.`,
          s: [R`Take the regular value $1$. Its preimages are the three cube roots of $1$.`, R`In angles, $F(\theta)=-3\theta$, so each preimage has derivative $-3$, sign $-1$.`],
          a: R`$-3$`,
        },
        traps: [
          R`Sard is about critical values in $N$, not critical points in $M$. A constant map has every point critical.`,
          R`A value with no preimages is regular. If one exists, the degree is $0$.`,
          R`Two curves in $\R^3$ that meet are never transverse, however they cross: $1+1<3$.`,
        ],
        fig: fig.field({ x: [-2, 2], y: [-2, 2], v: (x, y) => [x * x - y * y, -2 * x * y], n: 11, w: 250, h: 240, noaxes: true, pts: [[0, 0, ""]] }),
        figcap: R`The field $\bar z^2$. Around a counter-clockwise loop it turns $-2$ times, so the index is $-2$.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 12), a = r.int(2, n - 1), b = r.int(Math.max(1, n - a - 2), n - 1), d = a + b - n;
          return {
            q: R`$X$ and $Z$ are submanifolds of $\R^{${n}}$ of dimensions $${a}$ and $${b}$ meeting transversely. ${d >= 0 ? R`If $X\cap Z\ne\varnothing$, what is its dimension?` : R`What can you say about $X\cap Z$?`}`,
            ...(d >= 0 ? { a: d, v: n - (n - a) - (n - b) } : { mc: [R`It is empty`, R`It is a finite set of points`, R`It has dimension $${-d}$`] }),
            hint: R`Codimensions add under transverse intersection.`,
            why: [R`The codimensions are $${n - a}$ and $${n - b}$, and they add to $${2 * n - a - b}$.`, d >= 0 ? R`So $\dim(X\cap Z)=${n}-${2 * n - a - b}=${d}$.` : R`That exceeds $${n}$. At a common point $T_pX+T_pZ$ has dimension at most $${a + b}<${n}$, so transversality can only hold if there are no common points.`],
          };
        },
        (r) => {
          const k = r.nz(-5, 5), A = r.int(2, 9), m = r.int(1, 4);
          const g = (t) => { const u = k * t + A * Math.sin(m * t); return [Math.cos(u), Math.sin(u)]; };
          return {
            q: R`What is the degree of $F:S^1\to S^1$, $F(e^{i\theta})=e^{i(${f.co(k)}\theta+${A}\sin(${f.co(m)}\theta))}$?`, a: k, v: wind(g),
            hint: R`Multiply the sine term by a parameter $s\in[0,1]$.`,
            why: [R`$F_s(e^{i\theta})=e^{i(${f.co(k)}\theta+${A}s\sin(${f.co(m)}\theta))}$ is well defined for every $s$ because the sine term is $2\pi$-periodic. It is a homotopy to $z\mapsto z^{${k}}$.`, R`That map has ${Math.abs(k) === 1 ? "one preimage" : `$${Math.abs(k)}$ preimages`} of each point, with derivative of sign $${k > 0 ? "+" : "-"}1$.`, R`So the degree is $${k}$, however large the wiggle.`],
          };
        },
        (r) => {
          const n = r.int(1, 4), s = r.pick([1, -1]), V = (x, y) => { let a = 1, b = 0; for (let i = 0; i < n; i++) [a, b] = [a * x - b * y, a * y + b * x]; return [a, s * b]; };
          const c = r.pick([0, 1, 2, 3]), rot = (x, y) => { let [a, b] = V(x, y); for (let i = 0; i < c; i++) [a, b] = [-b, a]; return [a, b]; };
          return {
            lv: 2, q: R`What is the index at the origin of this vector field? (It has no other zeros in the picture.)`, fig: fig.field({ x: [-2, 2], y: [-2, 2], v: rot, n: 13, w: 270, h: 258, noaxes: true, pts: [[0, 0, ""]] }), a: s * n, v: wind((t) => rot(Math.cos(t), Math.sin(t))),
            hint: R`Walk once counter-clockwise around the zero and count the net turns of the arrow.`,
            why: [R`Identify $\R^2$ with $\C$. The picture is $v(z)=${["", "i", "-", "-i"][c]}${s > 0 ? (n > 1 ? `z^{${n}}` : "z") : n > 1 ? R`\bar z^{${n}}` : R`\bar z`}$.`, R`On $z=e^{i\theta}$ the direction of $v$ is $${s * n === 1 ? "" : s * n === -1 ? "-" : s * n}\theta+${["0", R`\frac{\pi}2`, R`\pi`, R`\frac{3\pi}2`][c]}$, so it turns $${s * n}$ time${n === 1 ? "" : "s"} in total.`, R`The index is $${s * n}$. The constant rotation does not affect it.`],
          };
        },
        (r) => {
          const g = r.int(0, 4), s = r.int(1, 4), si = r.int(1, 4), k = s + si - 2 + 2 * g;
          return {
            lv: 2, q: R`A vector field on the closed orientable surface of genus $${g}$ has only nondegenerate zeros: $${s}$ source${s > 1 ? "s" : ""}, $${k}$ saddle${k === 1 ? "" : "s"}, and some sinks. How many sinks?`, a: si, v: 2 - 2 * g - s + k,
            why: [R`Sources and sinks have index $+1$ and saddles $-1$.`, R`Poincaré-Hopf: $${s}+(\text{sinks})-${k}=\chi=2-2\cdot${g}=${2 - 2 * g}$.`, R`So there are $${si}$ sink${si > 1 ? "s" : ""}.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), m = r.nz(-6, 6), b = r.int(-3, 3), n = 4 * a * b - m * m;
          return {
            q: R`For which $c$ does the line $y=${f.co(m)}x+c$ meet the parabola $y=${f.co(a)}x^2${b ? f.sg(b) : ""}$ but **not** transversely?`, a: f.fr(n, 4 * a), v: ((x) => a * x * x + b - m * x)(m / (2 * a)),
            fig: undefined, hint: R`In $\R^2$, two curves are transverse at a common point unless they are tangent there.`,
            why: [R`Tangency needs equal slopes: $${2 * a}x=${m}$, so $x=${f.frac(m, 2 * a)}$.`, R`At that $x$ the curves must meet: $c=${f.co(a)}x^2${b ? f.sg(b) : ""}${f.sg(-m).replace(/1$/, Math.abs(m) === 1 ? "" : "1")}x=${f.frac(n, 4 * a)}$.`, R`For larger $c$ there are two transverse intersections, and for smaller $c$ none (so transverse trivially).`],
          };
        },
        {
          lv: 2, q: R`Let $F:M^m\to N^n$ be smooth. Which statements are always true?`,
          multi: [[R`The set of critical values has measure zero in $N$`, true], [R`The set of critical points has measure zero in $M$`, false], [R`If $m<n$, then $F(M)$ has measure zero`, true], [R`If $M$ is compact, the set of regular values is open`, true], [R`Every fiber over a regular value is nonempty`, false]],
          why: [R`Sard gives the first. A constant map to $\R$ has every point critical, so the second fails.`, R`If $m<n$, every point is critical, so $F(M)$ is the set of critical values.`, R`The critical set is closed. If $M$ is compact, its image is compact, hence closed. Values outside $F(M)$ are regular with empty fiber.`],
        },
        {
          lv: 3, q: R`Order the proof that a compact manifold $M$ with nonempty boundary has no smooth retraction $g:M\to\partial M$.`,
          order: [R`Suppose $g$ exists, and use Sard to pick $q\in\partial M$ regular for both $g$ and $g|_{\partial M}$`, R`So $g^{-1}(q)$ is a compact $1$-manifold with boundary $g^{-1}(q)\cap\partial M$`, R`This boundary is the single point $q$, since $g$ is the identity on $\partial M$`, R`But a compact $1$-manifold is a finite union of circles and closed intervals, so it has an even number of boundary points: contradiction`],
          why: [R`Regularity for the boundary restriction is what makes the preimage a manifold with boundary in $\partial M$.`, R`The count on the boundary is $1$, and the classification of $1$-manifolds says the count is even.`],
        },
        {
          lv: 3, q: R`$M\subset\R^N$ is a compact embedded $n$-manifold and $N>2n+1$. Prove that some linear projection of $\R^N$ onto a hyperplane restricts to an embedding of $M$.`,
          proof: {
            model: [R`Define $g:M\times M\times\R\to\R^N$, $g(p,q,t)=t(p-q)$ and $h:TM\to\R^N$, $h(p,v)=v$. The domains have dimensions $2n+1<N$ and $2n<N$, so by Sard both images have measure zero.`, R`Pick $a\in\R^N$ in neither image. Since $0$ is in both images, $a\ne0$. Let $\pi:\R^N\to a^\perp$ be orthogonal projection, with $\ker\pi=\R a$.`, R`**Injective on $M$:** if $\pi(p)=\pi(q)$ with $p\ne q$, then $p-q=sa$ with $s\ne0$, so $a=g(p,q,1/s)$, a contradiction.`, R`**Immersion:** if $0\ne v\in T_pM$ and $d\pi(v)=\pi(v)=0$, then $v=sa$ with $s\ne0$, so $a=h(p,v/s)$, a contradiction.`, R`So $\pi|_M$ is an injective immersion of a compact manifold, hence an embedding.`],
            rubric: [R`Sets up both maps with the correct dimension counts`, R`Uses Sard to find $a$ outside both images and notes $a\ne0$`, R`Deduces injectivity and the immersion property separately`, R`Uses compactness for the embedding`],
          },
        },
      ],
    },

    vfields: {
      guide: {
        ideas: [
          R`The flow $\theta_t$ of $X$ solves $\frac{d}{dt}\theta_t(p)=X_{\theta_t(p)}$, $\theta_0=\id$. It exists for short time. $X$ is **complete** if it exists for all $t$. Compactly supported fields are complete.`,
          R`$[X,Y]f=X(Yf)-Y(Xf)$. In coordinates $[X,Y]^i=\sum_j\left(X^j\partial_jY^i-Y^j\partial_jX^i\right)$.`,
          R`$\mathcal L_XY=\frac{d}{dt}\big|_0(\theta_{-t})_*Y=[X,Y]$. It is zero everywhere iff the flows of $X$ and $Y$ commute (where defined).`,
          R`If $X_p\ne0$ there are coordinates near $p$ with $X=\partial_1$.`,
          R`**Frobenius:** a smooth rank-$k$ distribution $\mathcal D$ is tangent to a foliation by $k$-dimensional leaves iff it is **involutive**: $X,Y\in\mathcal D\Rightarrow[X,Y]\in\mathcal D$. It is enough to check a local frame.`,
        ],
        approach: [
          R`For a bracket, apply $X$ to the coefficients of $Y$ and subtract $Y$ applied to the coefficients of $X$.`,
          R`For a flow, solve the ODE with a general starting point. Linear fields $X=Ax$ give $e^{tA}$.`,
          R`For integrability, take a frame, compute the brackets and test whether they stay in the span. For $\mathcal D=\ker\omega$ this is $\omega\wedge d\omega=0$.`,
        ],
        ex: {
          q: R`Is $\mathcal D=\spn\{\partial_x,\ \partial_y+x\,\partial_z\}$ on $\R^3$ integrable?`,
          s: [R`$[\partial_x,\partial_y+x\partial_z]=\partial_z$.`, R`$\partial_z=\alpha\partial_x+\beta(\partial_y+x\partial_z)$ would force $\alpha=\beta=0$, impossible.`],
          a: R`No. No surface is tangent to $\mathcal D$ on an open set.`,
        },
        traps: [
          R`Sign convention: for linear fields $X=Ax$, $Y=Bx$, the bracket is $(BA-AB)x$, not $(AB-BA)x$.`,
          R`$[fX,gY]=fg[X,Y]+f(Xg)Y-g(Yf)X$. The bracket is not linear over functions.`,
          R`A field can be smooth everywhere and still blow up in finite time: $x^2\partial_x$ on $\R$.`,
        ],
        fig: fig.draw(300, 190, [P.arrow(40, 160, 170, 160, { c: 1, label: "flow X", off: -13 }), P.arrow(170, 160, 210, 50, { c: 2, label: "flow Y", off: 24 }), P.arrow(40, 160, 70, 50, { c: 2 }), P.arrow(70, 50, 180, 30, { c: 1 }), P.arrow(182, 31, 208, 48, { c: 3, w: 2.6 }), P.text(236, 22, "≈ st[X,Y]", { c: 3 }), P.dot(40, 160, "p", { dx: -12, dy: 6 })], "Flows along X and Y in two orders end at different points"),
        figcap: R`Following $X$ then $Y$ and $Y$ then $X$ end at points that differ by about $st[X,Y]$.`,
      },
      qs: [
        (r) => {
          let X, Y, Z; do { X = [rp(r, 1, 2, 3), rp(r, 1, 2, 3)]; Y = [rp(r, 1, 2, 3), rp(r, 1, 2, 3)]; Z = [0, 1].map((i) => add(mul(X[0], dx(Y[i])), mul(X[1], dy(Y[i])), neg(mul(Y[0], dx(X[i]))), neg(mul(Y[1], dy(X[i]))))); } while (!Z[0].length && !Z[1].length);
          const F = (T) => (x, y) => ev(T, x, y), chk = (i) => same(an(Z[i]), (x, y) => ev(X[0], x, y) * D(F(Y[i]), 0)(x, y) + ev(X[1], x, y) * D(F(Y[i]), 1)(x, y) - ev(Y[0], x, y) * D(F(X[i]), 0)(x, y) - ev(Y[1], x, y) * D(F(X[i]), 1)(x, y));
          const V = (A) => R`(${tx(A[0])})\,\partial_x+(${tx(A[1])})\,\partial_y`;
          const XY = (A, B, i) => add(mul(A[0], dx(B[i])), mul(A[1], dy(B[i])));
          return {
            q: R`Let $X=${V(X)}$ and $Y=${V(Y)}$. Find $[X,Y]=\alpha\,\partial_x+\beta\,\partial_y$.`, a: Z.map((z) => an(z)), labels: [R`\alpha`, R`\beta`], v: chk(0) && chk(1),
            hint: R`$\alpha=X(Y^1)-Y(X^1)$ and $\beta=X(Y^2)-Y(X^2)$.`,
            why: [R`$X(${tx(Y[0])})=${tx(XY(X, Y, 0))}$ and $Y(${tx(X[0])})=${tx(XY(Y, X, 0))}$, so $\alpha=${tx(Z[0])}$.`, R`$X(${tx(Y[1])})=${tx(XY(X, Y, 1))}$ and $Y(${tx(X[1])})=${tx(XY(Y, X, 1))}$, so $\beta=${tx(Z[1])}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-5, 5), p = r.nz(-5, 5), q = r.int(-5, 5), A = [`${p}e^(${a}t)`, `${q}+${b}t`];
          const st = (T) => { let x = p, y = q, n = 4000, h = T / n; for (let i = 0; i < n; i++) { const k1 = a * x, k2 = a * (x + (h / 2) * k1), k3 = a * (x + (h / 2) * k2), k4 = a * (x + h * k3); x += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); y += h * b; } return [x, y]; };
          return {
            q: R`Find the flow $\theta_t(${p},${q})$ of $X=${f.co(a)}x\,\partial_x${f.sg(b).replace(/1$/, Math.abs(b) === 1 ? "" : "1")}\partial_y$ on $\R^2$.`, a: A, labels: ["x(t)", "y(t)"], v: [0.5, 1].every((T) => { const z = st(T); return cl(z[0], MQ.val(A[0], { t: T })) && cl(z[1], MQ.val(A[1], { t: T })); }),
            why: [R`Solve $\dot x=${f.co(a)}x$, $\dot y=${b}$ with $x(0)=${p}$, $y(0)=${q}$.`, R`$x(t)=${f.co(p)}e^{${f.co(a)}t}$ and $y(t)=${f.lc([q, b], ["", "t"])}$. These exist for all $t$, so $X$ is complete.`],
          };
        },
        (r) => {
          const c = r.int(1, 6), p = r.int(1, 6), k = r.int(2, 4), n = (k - 1) * c * p ** (k - 1);
          return {
            lv: 2, q: R`The integral curve of $X=${f.co(c)}x^{${k}}\,\partial_x$ on $\R$ starting at $x(0)=${p}$ leaves every compact set in finite time. At what time $T$?`, a: f.fr(1, n), v: num.int((s) => (s ** (k - 2)) / c, 0, 1 / p),
            hint: R`Separate variables. The escape time is $\displaystyle\int_{${p}}^\infty\frac{dx}{${f.co(c)}x^{${k}}}$.`,
            why: [R`From $\dot x=${f.co(c)}x^{${k}}$, time is $\int\frac{dx}{${f.co(c)}x^{${k}}}$.`, R`$T=\int_{${p}}^\infty\frac{dx}{${f.co(c)}x^{${k}}}=\frac{1}{${c === 1 ? "" : c + R`\cdot`}${k - 1}\cdot${p}^{${k - 1}}}=${f.frac(1, n)}$.`, R`So $X$ is smooth but not complete.`],
          };
        },
        (r) => {
          const m = r.int(0, 3), n = r.int(1, 4), p = r.nz(-6, 6), A = N2([[p, m, n]]), k = f.fr(p * n, m + 1);
          const M2 = mono(m + 1, n - 1, "x", "y").join("");
          return {
            lv: 2, q: R`For which constant $k$ is the distribution on $\R^3$ spanned by $X=\partial_x+(${tx(A)})\,\partial_z$ and $Y=\partial_y+(k\,${M2})\,\partial_z$ integrable?`, a: k, v: (p * D((x, y) => x ** m * y ** n, 1)(1.1, 0.7)) / D((x, y) => x ** (m + 1) * y ** (n - 1), 0)(1.1, 0.7),
            hint: R`Compute $[X,Y]$. It is a multiple of $\partial_z$.`,
            why: [R`$[X,Y]=\left(\partial_x(k\,${M2})-\partial_y(${tx(A)})\right)\partial_z=\left(${m ? m + 1 : ""}k${f.sg(-p * n)}\right)${mono(m, n - 1, "x", "y").join("")}\,\partial_z$.`, R`$\partial_z$ is never in the span of $X$ and $Y$, so Frobenius requires the bracket to vanish.`, R`$${m ? m + 1 : ""}k=${p * n}$, so $k=${k.includes("/") ? f.frac(p * n, m + 1) : k}$. The leaves are the graphs $z=g(x,y)+c$ with $dg=(${tx(A)})dx+\cdots$.`],
          };
        },
        {
          lv: 2, q: R`Which identity is correct for vector fields $X,Y$ and functions $g,h$?`,
          mc: [R`$[gX,hY]=gh[X,Y]+g(Xh)Y-h(Yg)X$`, R`$[gX,hY]=gh[X,Y]$`, R`$[gX,hY]=gh[X,Y]+g(Xh)X-h(Yg)Y$`, R`$[gX,hY]=gh[X,Y]+h(Xg)Y-g(Yh)X$`],
          hint: R`Apply both sides to a test function $\phi$ and use the product rule.`,
          why: [R`$gX(hY\phi)=g(Xh)(Y\phi)+gh\,X(Y\phi)$.`, R`$hY(gX\phi)=h(Yg)(X\phi)+gh\,Y(X\phi)$.`, R`Subtract: $gh[X,Y]\phi+g(Xh)Y\phi-h(Yg)X\phi$.`],
        },
        {
          lv: 2, q: R`Which statements are true on a smooth manifold $M$?`,
          multi: [[R`Every vector field on a compact $M$ is complete`, true], [R`If $[X,Y]=0$ and both are complete, then $\theta^X_s\theta^Y_t=\theta^Y_t\theta^X_s$`, true], [R`Every rank-$1$ distribution is integrable`, true], [R`If $X$ and $Y$ are complete, then $X+Y$ is complete`, false], [R`If $X,Y$ are linearly independent at each point of a surface, then near each point there are coordinates with $X=\partial_1$, $Y=\partial_2$`, false]],
          why: [R`A compact manifold makes every field compactly supported. Integral curves always exist, so rank $1$ is integrable.`, R`$X=\partial_1,Y=\partial_2$ would force $[X,Y]=0$, which can fail.`, R`$X=y^2\partial_x$ and $Y=x^2\partial_y$ on $\R^2$ are complete. On the diagonal $x=y$ their sum gives $\dot x=x^2$, which blows up.`],
        },
        {
          lv: 3, q: R`$X$ is a smooth field with $X_p\ne0$. Order the proof that there are coordinates near $p$ in which $X=\partial_1$.`,
          order: [R`Choose coordinates $x$ centered at $p$ with $X_p=\partial/\partial x^1|_p$`, R`Let $\theta$ be the flow of $X$ and define $\Psi(s,y^2,\dots,y^n)=\theta_s(0,y^2,\dots,y^n)$`, R`At the origin $d\Psi$ sends $\partial_s\mapsto X_p$ and $\partial_{y^i}\mapsto\partial/\partial x^i$, so it is an isomorphism`, R`By the inverse function theorem $\Psi^{-1}$ is a chart near $p$`, R`$d\Psi(\partial_s)=\frac{d}{ds}\theta_s(0,y)=X$, so in this chart $X=\partial_1$`],
          why: [R`The slice $\{x^1=0\}$ must be transverse to $X$, which is arranged first.`, R`Only after $\Psi$ is known to be a local diffeomorphism can it be used as a chart.`],
        },
        {
          lv: 3, q: R`Prove that a smooth vector field $X$ with compact support on a manifold $M$ is complete.`,
          proof: {
            model: [R`Let $K=\supp X$. By the existence theorem for ODEs, each $q\in M$ has a neighborhood $U_q$ and $\varepsilon_q>0$ such that integral curves starting in $U_q$ exist on $(-\varepsilon_q,\varepsilon_q)$.`, R`Cover $K$ by finitely many $U_{q_i}$ and let $\varepsilon=\min\varepsilon_{q_i}>0$. Points outside $K$ have constant integral curves. So **every** integral curve exists on $(-\varepsilon,\varepsilon)$ at least.`, R`Suppose the maximal integral curve $\gamma$ from $p$ is defined on $(a,b)$ with $b<\infty$. Choose $t_0\in(a,b)$ with $t_0>b-\frac\varepsilon2$ and $t_0\geq 0$.`, R`Let $\beta$ be the integral curve with $\beta(0)=\gamma(t_0)$, defined on $(-\varepsilon,\varepsilon)$. By uniqueness $\gamma(t)=\beta(t-t_0)$ where both are defined, so they glue to an integral curve on $(a,t_0+\varepsilon)$.`, R`$t_0+\varepsilon>b$ contradicts maximality. So $b=\infty$, and similarly $a=-\infty$.`],
            rubric: [R`Gets a **uniform** $\varepsilon$ from compactness`, R`Handles points outside the support`, R`Extends past a finite endpoint using uniqueness to glue`],
          },
        },
      ],
    },

    forms: {
      guide: {
        ideas: [
          R`A $k$-form is a smooth alternating $k$-linear function on tangent vectors. For $1$-forms, $(\alpha\wedge\beta)(v,w)=\alpha(v)\beta(w)-\alpha(w)\beta(v)$. In general $\alpha\wedge\beta=(-1)^{kl}\beta\wedge\alpha$.`,
          R`$d$ is the unique linear map with $df$ the differential, $d^2=0$ and $d(\alpha\wedge\beta)=d\alpha\wedge\beta+(-1)^{k}\alpha\wedge d\beta$.`,
          R`Pullback: $F^*(\alpha\wedge\beta)=F^*\alpha\wedge F^*\beta$, $F^*d=dF^*$, $F^*g=g\circ F$. In top degree $F^*(dy^1\wedge\dots\wedge dy^n)=\det(DF)\,dx^1\wedge\dots\wedge dx^n$.`,
          R`**Cartan:** $\mathcal L_X\omega=\iota_Xd\omega+d\iota_X\omega$.`,
          R`For a $1$-form, $d\omega(X,Y)=X(\omega(Y))-Y(\omega(X))-\omega([X,Y])$.`,
        ],
        approach: [
          R`For $d$: differentiate each coefficient, wedge on the left, drop repeated $dx^i$ and sort with signs.`,
          R`For $F^*\omega$: substitute $y^j=F^j(x)$ everywhere, including $dy^j=dF^j$, then multiply out.`,
          R`For $\mathcal L_X$: use Cartan. For a volume form only $d\iota_X$ survives, and it gives the divergence.`,
        ],
        ex: {
          q: R`Pull back $\omega=x\,dy-y\,dx$ under $F(r,\theta)=(r\cos\theta,r\sin\theta)$.`,
          s: [R`$dx=\cos\theta\,dr-r\sin\theta\,d\theta$ and $dy=\sin\theta\,dr+r\cos\theta\,d\theta$.`, R`$x\,dy-y\,dx$: the $dr$ terms are $r\cos\theta\sin\theta-r\sin\theta\cos\theta=0$.`, R`The $d\theta$ terms are $r^2\cos^2\theta+r^2\sin^2\theta$.`],
          a: R`$r^2\,d\theta$`,
        },
        traps: [
          R`$\alpha\wedge\alpha=0$ for **odd** degree. For a $2$-form it can be nonzero: $(dx^{12}+dx^{34})^2=2\,dx^{1234}$.`,
          R`Wedging past a $k$-form costs $(-1)^k$, so $d(\alpha\wedge\beta)$ has a sign in the second term.`,
          R`Forms pull back along every map. Vector fields do not push forward.`,
        ],
      },
      qs: [
        (r) => {
          const a = [r.nz(-4, 4), r.int(-4, 4), r.nz(-4, 4)], b = [r.int(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], v = [r.nz(-3, 3), r.int(-3, 3), r.int(-3, 3)], w = [r.int(-3, 3), r.nz(-3, 3), r.int(-3, 3)], dt = (x, y) => x.reduce((s, t, i) => s + t * y[i], 0), n = ["dx", "dy", "dz"];
          const A = dt(a, v) * dt(b, w) - dt(a, w) * dt(b, v), c2 = (p, q, i, j) => p[i] * q[j] - p[j] * q[i], lg = [[1, 2], [2, 0], [0, 1]].reduce((s, [i, j]) => s + c2(a, b, i, j) * c2(v, w, i, j), 0);
          return {
            q: R`On $\R^3$ let $\alpha=${f.lc(a, n)}$ and $\beta=${f.lc(b, n)}$. Evaluate $(\alpha\wedge\beta)(v,w)$ for $v=(${v})$, $w=(${w})$.`, a: A, v: lg,
            why: [R`$\alpha(v)=${dt(a, v)}$, $\beta(w)=${dt(b, w)}$, $\alpha(w)=${dt(a, w)}$, $\beta(v)=${dt(b, v)}$.`, R`$(\alpha\wedge\beta)(v,w)=\alpha(v)\beta(w)-\alpha(w)\beta(v)=${dt(a, v) * dt(b, w)}-${f.par(dt(a, w) * dt(b, v))}=${A}$.`],
          };
        },
        (r) => {
          let A, B, C; do { A = rp(r, 2, 3); B = rp(r, 2, 3); C = add(dx(B), neg(dy(A))); } while (!C.length);
          return {
            q: R`$\omega=(${tx(A)})\,dx+(${tx(B)})\,dy$. Find $h(x,y)$ with $d\omega=h\,dx\wedge dy$.`, a: an(C), v: same(an(C), (x, y) => D((s, t) => ev(B, s, t), 0)(x, y) - D((s, t) => ev(A, s, t), 1)(x, y)),
            hint: R`$dy\wedge dx=-dx\wedge dy$.`,
            why: [R`$d(${tx(A)})\wedge dx=(${tx(dy(A))})\,dy\wedge dx=-(${tx(dy(A))})\,dx\wedge dy$. The $dx\wedge dx$ part is $0$.`, R`$d(${tx(B)})\wedge dy=(${tx(dx(B))})\,dx\wedge dy$.`, R`So $h=${tx(dx(B))}-(${tx(dy(A))})=${tx(C)}$.`],
          };
        },
        (r) => {
          let A, B, J; do { A = rp(r, 2, 2); B = rp(r, 2, 2); J = add(mul(dx(A), dy(B)), neg(mul(dy(A), dx(B)))); } while (!J.length);
          const s = an(J, "u", "v"), g = (T) => (x, y) => ev(T, x, y);
          return {
            lv: 2, q: R`$F(u,v)=(${tx(A, "u", "v")},\ ${tx(B, "u", "v")})$. Find $h(u,v)$ with $F^*(dx\wedge dy)=h\,du\wedge dv$.`, a: s, v: PTS.every(([u, v]) => cl(MQ.val(s, { u, v }), D(g(A), 0)(u, v) * D(g(B), 1)(u, v) - D(g(A), 1)(u, v) * D(g(B), 0)(u, v))),
            why: [R`$F^*dx=(${tx(dx(A), "u", "v")})du+(${tx(dy(A), "u", "v")})dv$ and $F^*dy=(${tx(dx(B), "u", "v")})du+(${tx(dy(B), "u", "v")})dv$.`, R`Wedging them leaves the Jacobian determinant, since $du\wedge du=dv\wedge dv=0$ and $dv\wedge du=-du\wedge dv$.`, R`$h=${tx(J, "u", "v")}$.`],
          };
        },
        (r) => {
          const A = rp(r, 1, 2, 3), B = rp(r, 1, 2, 3), a = r.int(1, 3), b = r.int(1, 3), c = r.nz(-3, 3), one = (T) => { const o = []; N2(T.map(([k, i, j]) => [k * c ** j, a * i + b * j, 0])).forEach(([k, i]) => o.push([k, i, 0])); return o; };
          /* gamma = (t^a, c t^b) */
          const G = add(mul(one(A), [[a, a - 1, 0]]), mul(one(B), [[c * b, b - 1, 0]]));
          if (!G.length) return { q: R`Find $g(t)$ with $\gamma^*(x\,dy-y\,dx)=g(t)\,dt$ for $\gamma(t)=(t,t^{${a + 1}})$.`, a: `${a}t^${a + 1}`, v: (t) => t * num.d((s) => s ** (a + 1), t) - t ** (a + 1), in: "t", why: [R`Substitute $x=t$, $y=t^{${a + 1}}$, $dx=dt$, $dy=${a + 1}t^{${a}}dt$.`, R`$g(t)=${a + 1}t^{${a + 1}}-t^{${a + 1}}=${f.co(a)}t^{${a + 1}}$.`] };
          const tp = (k, p) => f.lc([k], [p ? "t" + (p > 1 ? `^{${p}}` : "") : ""]);
          return {
            q: R`$\omega=(${tx(A)})\,dx+(${tx(B)})\,dy$ and $\gamma(t)=(${tp(1, a)},\ ${tp(c, b)})$. Find $g(t)$ with $\gamma^*\omega=g(t)\,dt$.`, a: an(G, "t"), in: "t", v: (t) => ev(A, t ** a, c * t ** b) * num.d((s) => s ** a, t) + ev(B, t ** a, c * t ** b) * num.d((s) => c * s ** b, t),
            why: [R`$dx=${tp(a, a - 1)}\,dt$ and $dy=${tp(c * b, b - 1)}\,dt$.`, R`Along $\gamma$ the coefficients become $${tx(one(A), "t")}$ and $${tx(one(B), "t")}$.`, R`Adding, $g(t)=(${tx(one(A), "t")})(${tp(a, a - 1)})+(${tx(one(B), "t")})(${tp(c * b, b - 1)})=${tx(G, "t")}$.`],
          };
        },
        (r) => {
          let X, d; do { X = [rp(r, 2, 3, 3), rp(r, 2, 3, 3)]; d = add(dx(X[0]), dy(X[1])); } while (!d.length);
          return {
            lv: 2, q: R`$X=(${tx(X[0])})\,\partial_x+(${tx(X[1])})\,\partial_y$ and $\omega=dx\wedge dy$. Find $h$ with $\mathcal L_X\omega=h\,\omega$.`, a: an(d), v: same(an(d), (x, y) => D((s, t) => ev(X[0], s, t), 0)(x, y) + D((s, t) => ev(X[1], s, t), 1)(x, y)),
            hint: R`$d\omega=0$, so Cartan's formula leaves $d(\iota_X\omega)$.`,
            why: [R`$\iota_X(dx\wedge dy)=X^1dy-X^2dx=(${tx(X[0])})\,dy-(${tx(X[1])})\,dx$.`, R`$d$ of this is $(\partial_xX^1+\partial_yX^2)\,dx\wedge dy$.`, R`So $h=${tx(dx(X[0]))}+(${tx(dy(X[1]))})=${tx(d)}$, the divergence of $X$.`],
          };
        },
        {
          lv: 2, q: R`$\alpha$ is a $k$-form and $\beta$ an $l$-form on $M$, $F:N\to M$ smooth. Which are always true?`,
          multi: [[R`$d(F^*\alpha)=F^*(d\alpha)$`, true], [R`$\alpha\wedge\alpha=0$ if $k$ is odd`, true], [R`$\alpha\wedge\alpha=0$ if $k$ is even`, false], [R`If $\alpha$ is closed and $\beta$ is exact, then $\alpha\wedge\beta$ is exact`, true], [R`$\iota_X(\alpha\wedge\beta)=\iota_X\alpha\wedge\beta+\alpha\wedge\iota_X\beta$`, false]],
          why: [R`Graded commutativity gives $\alpha\wedge\alpha=(-1)^{k^2}\alpha\wedge\alpha$, so it vanishes for odd $k$. For $k=2$, $dx^{12}+dx^{34}$ has nonzero square.`, R`If $\beta=d\eta$ and $d\alpha=0$, then $d(\alpha\wedge\eta)=(-1)^k\alpha\wedge\beta$.`, R`$\iota_X$ is an antiderivation: the second term needs the sign $(-1)^k$.`],
        },
        {
          lv: 3, q: R`Order the proof of Cartan's formula $\mathcal L_X=d\iota_X+\iota_Xd$ on forms.`,
          order: [R`Let $Q=d\iota_X+\iota_Xd$. Since $d$ and $\iota_X$ are antiderivations of degree $\pm1$, $Q$ is a derivation of the wedge product`, R`On functions $\iota_Xg=0$, so $Qg=dg(X)=\mathcal L_Xg$. Also $Qd=d\iota_Xd=dQ$ because $d^2=0$, and $\mathcal L_Xd=d\mathcal L_X$`, R`So $Q(dg)=d(Qg)=d(\mathcal L_Xg)=\mathcal L_X(dg)$`, R`Locally every form is a sum of products $g\,dx^{i_1}\wedge\dots\wedge dx^{i_k}$, so the two derivations agree on all forms`],
          hint: R`Two derivations that agree on generators agree everywhere. What are the generators?`,
          why: [R`$Q$ must be known to be a derivation first, or checking generators would prove nothing.`, R`Agreement on exact $1$-forms uses both agreement on functions and commuting with $d$.`],
        },
        {
          lv: 2, q: R`On $\R^{2n}$ let $\omega=\sum_{i=1}^ndx_i\wedge dy_i$. Prove that $\omega^n=\omega\wedge\dots\wedge\omega$ equals $n!\,dx_1\wedge dy_1\wedge\dots\wedge dx_n\wedge dy_n$.`,
          proof: {
            model: [R`Put $\eta_i=dx_i\wedge dy_i$. These are $2$-forms, so they commute: $\eta_i\wedge\eta_j=(-1)^{4}\eta_j\wedge\eta_i$. Also $\eta_i\wedge\eta_i=0$ since $dx_i$ is repeated.`, R`Expand: $\omega^n=\sum_{(i_1,\dots,i_n)}\eta_{i_1}\wedge\dots\wedge\eta_{i_n}$ over all $n$-tuples from $\{1,\dots,n\}$.`, R`If an index repeats, commute the two equal factors next to each other and the term is $0$. So only tuples that are permutations of $(1,\dots,n)$ survive.`, R`Each of these $n!$ terms can be reordered, with no sign, to $\eta_1\wedge\dots\wedge\eta_n$.`, R`Hence $\omega^n=n!\,\eta_1\wedge\dots\wedge\eta_n$, which is nowhere zero.`],
            rubric: [R`Notes that $2$-forms commute, with no sign`, R`Kills terms with repeated indices`, R`Counts $n!$ equal terms`],
          },
        },
      ],
    },

    stokes: {
      guide: {
        ideas: [
          R`An **orientation** is a consistent choice of oriented bases, equivalently (up to positive functions) a nowhere-zero $n$-form. $M$ is orientable iff such a form exists.`,
          R`$\int_M\omega$ is defined for compactly supported $n$-forms on an **oriented** $n$-manifold, using charts and a partition of unity. An orientation-preserving diffeomorphism $F$ satisfies $\int_MF^*\omega=\int_N\omega$.`,
          R`The boundary gets the induced orientation: outward normal first.`,
          R`**Stokes:** if $M$ is an oriented $n$-manifold with boundary and $\omega$ is a compactly supported $(n-1)$-form, then $\int_Md\omega=\int_{\partial M}\omega$. If $\partial M=\varnothing$ the integral is $0$.`,
          R`If $F:M\to N$ is a map of closed oriented $n$-manifolds, $N$ connected, then $\int_MF^*\omega=\deg(F)\int_N\omega$.`,
        ],
        approach: [
          R`Compute $d\omega$ first. If it is $0$ or constant, Stokes turns the integral into something easy.`,
          R`If the surface is awkward, replace it by another with the same boundary and use that $\omega$ is closed in between.`,
          R`If $\omega$ has singularities, cut out small balls around them and apply Stokes to what is left.`,
          R`If the surface is not closed up, cap it off and subtract the cap.`,
        ],
        ex: {
          q: R`Compute $\int_{S^2}x\,dy\wedge dz$ over the unit sphere, oriented as the boundary of the ball.`,
          s: [R`$d(x\,dy\wedge dz)=dx\wedge dy\wedge dz$.`, R`By Stokes the integral is the volume of the unit ball.`],
          a: R`$\frac{4\pi}3$`,
        },
        traps: [
          R`The form must be smooth on **all** of $M$. $\frac{x\,dy-y\,dx}{x^2+y^2}$ is closed but integrates to $2\pi$ around the origin.`,
          R`Compact support is needed: on $M=(0,1)$ without boundary, $\int_Mdx=1\ne0$.`,
          R`Inner boundary components of an annulus are oriented clockwise.`,
        ],
        fig: fig.draw(230, 190, [P.circle(115, 95, 78, { c: 1, fill: true }), `<circle cx="115" cy="95" r="26" class="s k2" stroke-width="2"/>`, P.head(115, 17, 110, 17, { c: 1 }), P.head(110, 69, 119, 69, { c: 2 }), P.text(115, 95, "0"), P.text(60, 95, "M", { c: 1 }), P.arrow(192, 95, 218, 95, { c: 3 }), P.arrow(141, 95, 124, 95, { c: 3 }), P.text(208, 80, "n", { c: 3 })], "Annulus with induced boundary orientation"),
        figcap: R`With $n$ outward, the outer circle runs counter-clockwise and the inner one clockwise.`,
      },
      qs: [
        (r) => {
          const a = r.int(-5, 5), b = a + r.nz(-6, 6), ra = r.int(1, 5), k = (b - a) * ra * ra;
          return {
            q: R`Compute $\displaystyle\int_C\omega$ for $\omega=${a ? f.co(a) + R`y\,dx+` : ""}${f.par(b) === "0" ? "0" : f.lc([b], [R`x`])}\,dy$, where $C$ is the circle of radius $${ra}$ about the origin, counter-clockwise.`.replace(/\+-/g, "-"), a: `${k}pi`, v: num.int((t) => a * ra * Math.sin(t) * -ra * Math.sin(t) + b * ra * Math.cos(t) * ra * Math.cos(t), 0, 2 * Math.PI),
            why: [R`$d\omega=${a ? f.co(a) + R`\,dy\wedge dx+` : ""}${f.co(b)}\,dx\wedge dy=${f.par(b - a)}\,dx\wedge dy$.`.replace(/\+-/g, "-"), R`Stokes on the disk: $${f.par(b - a)}\cdot\pi\cdot${ra}^2=${k}\pi$.`],
          };
        },
        (r) => {
          const c = [r.nz(-4, 5), r.nz(-4, 5), r.int(1, 5)], R0 = r.int(1, 3), s = c[0] + c[1] + c[2], k = f.fr(4 * s * R0 ** 3, 3);
          const num2 = num.int((th) => Math.sin(th) * R0 ** 3 * (num.int((p) => (c[0] * Math.cos(p) ** 2 + c[1] * Math.sin(p) ** 2) * Math.sin(th) ** 2 + c[2] * Math.cos(th) ** 2, 0, 2 * Math.PI, 12)), 0, Math.PI, 60);
          return {
            q: R`Compute $\displaystyle\int_S\omega$ for $\omega=${f.lc(c, [R`x\,dy\wedge dz`, R`y\,dz\wedge dx`, R`z\,dx\wedge dy`])}$ and $S$ the sphere of radius $${R0}$ centered at $0$, oriented outward.`, a: s === 0 ? 0 : `(${k})*pi`, v: num2, show: `$${s === 0 ? 0 : f.frac(4 * s * R0 ** 3, 3) + R`\pi`}$`,
            hint: R`All three terms have $d$ equal to a multiple of $dx\wedge dy\wedge dz$, with sign $+$.`,
            why: [R`$d\omega=(${f.lc(c, ["", "", ""])})\,dx\wedge dy\wedge dz=${s}\,dx\wedge dy\wedge dz$, because the cyclic orders are even permutations.`, R`Stokes on the ball gives $${s}\cdot\frac43\pi\cdot${R0}^3=${s === 0 ? 0 : f.frac(4 * s * R0 ** 3, 3) + R`\pi`}$.`],
          };
        },
        (r) => {
          const p = [[-1.1, 0.4], [0.6, -0.5], [2.6, 0.8]], k = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)], rv = r.bool(), A = (rv ? -2 : 2) * (k[0] + k[1]);
          const th = (x, y, u, w) => (x * w - y * u) / (x * x + y * y), v = num.int((t) => { const x = 1.9 * Math.cos(t), y = 1.4 * Math.sin(t), u = -1.9 * Math.sin(t), w = 1.4 * Math.cos(t); return p.reduce((s, q, i) => s + k[i] * th(x - q[0], y - q[1], u, w), 0); }, 0, 2 * Math.PI, 600) * (rv ? -1 : 1);
          return {
            lv: 2, q: R`$\omega$ is a closed $1$-form on $\R^2\setminus\{P_1,P_2,P_3\}$. Its integrals over small counter-clockwise circles around $P_1,P_2,P_3$ are $${2 * k[0]}\pi$, $${2 * k[1]}\pi$, $${2 * k[2]}\pi$. Find $\int_C\omega$ for $C$ as drawn, ${rv ? "**clockwise**" : "counter-clockwise"}.`,
            fig: fig.plot({ x: [-2.6, 3.4], y: [-1.9, 1.9], w: 320, h: 200, noaxes: true, par: [{ x: (t) => 1.9 * Math.cos(t), y: (t) => 1.4 * Math.sin(t), t: [0, 6.2832], c: 1 }], pts: p.map((q, i) => [q[0], q[1], "P_" + (i + 1)]), labels: [[1.6, 1.25, "C", { c: 1 }]] }),
            a: A === 0 ? 0 : `${A}pi`, v,
            why: [R`$\omega$ is closed on the region inside $C$ with small disks around $P_1$ and $P_2$ removed.`, R`Stokes on that region: counter-clockwise, $\int_C\omega=${2 * k[0]}\pi+(${2 * k[1]}\pi)=${2 * (k[0] + k[1])}\pi$. $P_3$ is outside and does not count.`, rv ? R`$C$ is clockwise, so the answer changes sign: $${A}\pi$.` : R`So the integral is $${A}\pi$.`],
          };
        },
        (r) => {
          const R0 = r.int(1, 4), a = r.nz(-4, 4), b = r.nz(-5, 5), c = r.int(1, 5);
          const v = num.int((t) => -a * R0 * Math.sin(t) * R0 * Math.sin(t) * -1 * -1 + b * R0 * Math.cos(t) * R0 * Math.cos(t), 0, 2 * Math.PI), k = (b - a) * R0 * R0;
          return {
            lv: 2, q: R`$S=\{z=${c}(${R0 * R0}-x^2-y^2),\ z\ge0\}$ with upward normal, and $\eta=(${f.co(a)}y+ze^x)\,dx+(${f.co(b)}x+z\cos y)\,dy$. Compute $\int_Sd\eta$.`, a: k === 0 ? 0 : `${k}pi`, v,
            hint: R`On $\partial S$ we have $z=0$.`,
            why: [R`$\partial S$ is the circle of radius $${R0}$ in the plane $z=0$, counter-clockwise from above.`, R`There $\eta=${f.co(a)}y\,dx${f.sg(b).replace(/1$/, Math.abs(b) === 1 ? "" : "1")}x\,dy$, whose integral is $(${b}-${f.par(a)})\cdot$ area $=${b - a}\cdot${R0 * R0}\pi$.`, R`So $\int_Sd\eta=${k}\pi$, without ever computing $d\eta$ or using the shape of $S$.`],
          };
        },
        {
          lv: 2, q: R`**Claim:** $\int_{S^1}d\theta=0$. Which step fails?`,
          mc: [R`$S^1$ is a compact oriented manifold without boundary`, R`$d\theta$ denotes a smooth closed $1$-form on $S^1$`, R`$d\theta$ is $d$ of the function $\theta$, so it is exact`, R`By Stokes, the integral of an exact $1$-form over $S^1$ is $0$`], keep: true, ans: 2,
          why: [R`Near each point there is a smooth angle function, and different choices differ by constants, so $d\theta$ is a well-defined smooth closed form.`, R`But no single smooth (or continuous) function $\theta$ exists on all of $S^1$, so $d\theta$ is not exact despite its name.`, R`Indeed $\int_{S^1}d\theta=2\pi$, which with step 4 **proves** $d\theta$ is not exact.`],
        },
        {
          lv: 2, q: R`Which manifolds are orientable?`,
          multi: [[R`$\R P^3$`, true], [R`The Möbius band`, false], [R`Every Lie group`, true], [R`The total space $TM$ for any smooth manifold $M$`, true], [R`$\R P^2\times S^1$`, false]],
          why: [R`The antipodal map on $S^n$ preserves orientation iff $n$ is odd, so $\R P^3$ is orientable and $\R P^2$ is not.`, R`Translating a basis around a Lie group gives a global frame. On $TM$ the transition maps have Jacobian determinant $(\det D\psi)^2>0$.`, R`A product is orientable iff both factors are, so $\R P^2\times S^1$ is not.`],
        },
        {
          lv: 2, q: R`Order the proof that a closed oriented $n$-manifold $M$ ($n\ge1$, nonempty) has a closed $n$-form that is not exact.`,
          order: [R`Since $M$ is oriented, there is a nowhere-zero $n$-form $\omega$ compatible with the orientation. It is closed, as all $(n+1)$-forms are $0$`, R`In every oriented chart $\omega=g\,dx^1\wedge\dots\wedge dx^n$ with $g>0$, so $\int_M\omega>0$`, R`If $\omega=d\eta$, Stokes with $\partial M=\varnothing$ would make this positive integral $0$`, R`That is impossible, so $[\omega]\ne0$ in $H^n(M)$`],
          hint: R`The form has to be chosen, then integrated, and only then compared with an exact form.`,
          why: [R`Positivity of the integral comes from compatibility with the orientation.`, R`Stokes needs $M$ compact and without boundary. Both are in the word closed.`],
        },
        {
          lv: 3, q: R`$M$ is a closed oriented $n$-manifold, $f_0,f_1:M\to N$ are smoothly homotopic and $\omega$ is a closed $n$-form on $N$. Prove $\int_Mf_0^*\omega=\int_Mf_1^*\omega$.`,
          proof: {
            model: [R`Let $H:M\times[0,1]\to N$ be a smooth homotopy with $H\circ i_0=f_0$ and $H\circ i_1=f_1$, where $i_s(p)=(p,s)$.`, R`$W=M\times[0,1]$ is a compact oriented $(n+1)$-manifold with boundary $M\times\{0\}\cup M\times\{1\}$. The outward normals are $-\partial_s$ and $+\partial_s$, so the two copies of $M$ get opposite orientations.`, R`$H^*\omega$ is an $n$-form on $W$ with $d(H^*\omega)=H^*(d\omega)=0$.`, R`By Stokes, $0=\int_Wd(H^*\omega)=\int_{\partial W}H^*\omega=\pm\left(\int_Mi_1^*H^*\omega-\int_Mi_0^*H^*\omega\right)$.`, R`Since $i_s^*H^*\omega=f_s^*\omega$ for $s=0,1$, the two integrals are equal.`],
            rubric: [R`Applies Stokes on $M\times[0,1]$ to the pullback by the homotopy`, R`Uses $dH^*=H^*d$ and $d\omega=0$`, R`Explains why the two ends appear with opposite signs`],
          },
        },
      ],
    },

    derham: {
      guide: {
        ideas: [
          R`$H^k_{dR}(M)$ is closed $k$-forms modulo exact $k$-forms. Smoothly homotopic maps induce the same map, so it is a homotopy invariant.`,
          R`**Poincaré lemma:** on a contractible manifold every closed $k$-form with $k\ge1$ is exact. So closed forms are always **locally** exact.`,
          R`**Mayer-Vietoris:** for $M=U\cup V$ open, $\cdots\to H^k(M)\to H^k(U)\oplus H^k(V)\to H^k(U\cap V)\to H^{k+1}(M)\to\cdots$ is exact.`,
          R`**de Rham theorem:** integration gives $H^k_{dR}(M)\cong H^k(M;\R)$. A closed form is exact iff its integral over every smooth cycle is $0$.`,
          R`For $M$ connected, oriented, of dimension $n$ with finite-dimensional cohomology: $H^k(M)\cong H^{n-k}_c(M)^*$. If $M$ is closed, $\int_M:H^n(M)\to\R$ is an isomorphism.`,
        ],
        approach: [
          R`Simplify $M$ up to homotopy, then use known answers, Künneth or Mayer-Vietoris.`,
          R`To show a closed form is not exact, integrate it over a closed submanifold and get something nonzero.`,
          R`To show it is exact, check periods over generators of homology, or build a primitive.`,
          R`Use $\chi$ and duality to avoid computing maps.`,
        ],
        ex: {
          q: R`Compute $H^*_{dR}(S^n)$ for $n\ge2$ from $S^{n-1}$.`,
          s: [R`Let $U,V$ be $S^n$ minus a pole. Both are contractible and $U\cap V\simeq S^{n-1}$.`, R`For $k\ge2$: $0\to H^{k-1}(S^{n-1})\to H^k(S^n)\to0$.`, R`In low degree, $H^0(U)\oplus H^0(V)\to H^0(U\cap V)$ is onto, so $H^1(S^n)=0$.`],
          a: R`$\R$ in degrees $0$ and $n$, otherwise $0$`,
        },
        traps: [
          R`Whether a form is exact depends on the domain. $\frac{x\,dy-y\,dx}{x^2+y^2}$ is exact on the right half-plane but not on $\R^2\setminus0$.`,
          R`De Rham cohomology sees no torsion: $H^1_{dR}(\R P^n)=0$ for $n\ge2$.`,
          R`Compactly supported cohomology is not a homotopy invariant: $H^n_c(\R^n)=\R$, while $H^*_c(\text{point})$ sits in degree $0$.`,
        ],
        fig: fig.field({ x: [-2, 2], y: [-2, 2], v: (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], n: 11, w: 250, h: 240, noaxes: true, pts: [[0, 0, "", { open: true }]] }),
        figcap: R`The dual picture of $d\theta$ on the punctured plane: closed, but going once around the hole gives $2\pi$.`,
      },
      qs: [
        (r) => {
          const n = r.int(2, 7), k = r.int(1, 8);
          return {
            q: R`$M$ is $\R^{${n}}$ with $${k}$ point${k > 1 ? "s" : ""} removed. What is $\dim H^{${n - 1}}_{dR}(M)$?`, a: k, v: (n % 2 ? 1 : -1) * ((n % 2 ? 1 + k : 1 - k) - 1),
            hint: R`$M$ is homotopy equivalent to a wedge of spheres.`,
            why: [R`$M$ deformation retracts to ${k > 1 ? R`a wedge of $${k}$ spheres` : "one sphere"} $S^{${n - 1}}$.`, R`Each sphere gives one class, detected by integrating over a small sphere around the missing point.`, R`So the dimension is $${k}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 6), m = r.int(2, 4), P1 = Array.from({ length: n }).reduce((p) => f.polyMul(p, [1, 1]), [1]), Q = [1, ...Array(m - 1).fill(0), 1], pr = f.polyMul(P1, Q), k = r.int(1, n + m - 1);
          const t1 = f.binom(n, k), t2 = f.binom(n, k - m);
          return {
            q: R`What is $\dim H^{${k}}_{dR}(T^{${n}}\times S^{${m}})$?`, a: t1 + t2, v: pr[k],
            why: [R`Künneth: $H^{${k}}=\bigoplus_{i+j=${k}}H^i(T^{${n}})\otimes H^j(S^{${m}})$, and only $j=0$ and $j=${m}$ contribute.`, R`$\dim H^i(T^{${n}})=\binom{${n}}i$, with basis the products of $i$ different $d\theta$'s.`, k >= m ? R`$\binom{${n}}{${k}}+\binom{${n}}{${k - m}}=${t1}+${t2}=${t1 + t2}$.` : R`Since $${k}<${m}$, only $j=0$ counts: $\binom{${n}}{${k}}=${t1}$.`],
          };
        },
        (r) => {
          const m = r.nz(-9, 9), b = r.nz(-5, 5);
          return {
            q: R`$\omega$ is a closed $1$-form on $\R^2\setminus\{0\}$ with $\int_{|x|=${r.int(2, 5)}}\omega=${f.co(m)}\pi$ (counter-clockwise). For which $k$ is $\omega-k\,\dfrac{x\,dy-y\,dx}{x^2+y^2}$ exact?`, a: f.fr(m, 2), v: (m * Math.PI) / num.int((t) => Math.cos(t) ** 2 + Math.sin(t) ** 2, 0, 2 * Math.PI, 50),
            why: [R`$H^1(\R^2\setminus0)\cong\R$ via integration over one loop around $0$. So a closed form is exact iff that integral is $0$.`, R`The second form integrates to $2\pi$ over any counter-clockwise circle.`, R`$${f.co(m)}\pi-2\pi k=0$ gives $k=${f.frac(m, 2)}$.`],
          };
        },
        (r) => {
          const g = r.int(0, 5), p = r.int(1, 6), b = 2 * g + p - 1;
          return {
            lv: 2, q: R`$M$ is the closed orientable surface of genus $${g}$ with $${p}$ point${p > 1 ? "s" : ""} removed. Find $\dim H^1(M)$, $\dim H^1_c(M)$ and $\dim H^2_c(M)$.`, a: [b, b, 1], labels: ["h^1", "h^1_c", "h^2_c"], v: [1 - (2 - 2 * g - p), 1 - (2 - 2 * g - p), 1],
            hint: R`$M$ is noncompact, so $H^2(M)=0$. Then use $\chi(M)$ and duality.`,
            why: [R`$\chi(M)=2-2\cdot${g}-${p}=${2 - 2 * g - p}$, $h^0=1$ and $h^2=0$, so $h^1=${b}$.`, R`Duality for oriented surfaces: $H^1_c(M)\cong H^1(M)^*$, so $h^1_c=${b}$.`, R`$H^2_c(M)\cong H^0(M)^*=\R$, so $h^2_c=1$.`],
          };
        },
        (r) => {
          const a = 3 * r.nz(-4, 4), b = r.nz(-5, 5);
          return {
            lv: 3, q: R`$dA$ is the area form of the unit sphere $S^2\subset\R^3$. For which constant $c$ is $(${f.lc([a, b], ["z^2", "z"])}+c)\,dA$ exact?`, a: -a / 3, v: -num.int((z) => a * z * z + b * z, -1, 1) / 2,
            hint: R`On a closed connected oriented manifold, a top-degree form is exact iff its integral is $0$.`,
            why: [R`Every $2$-form on $S^2$ is closed, and $\int:H^2(S^2)\to\R$ is an isomorphism. So we need total integral $0$.`, R`By symmetry $\int x^2=\int y^2=\int z^2=\frac13\int1\,dA=\frac{4\pi}3$, and $\int z\,dA=0$.`, R`$${a}\cdot\frac{4\pi}3+4\pi c=0$ gives $c=${-a / 3}$.`],
          };
        },
        {
          lv: 2, q: R`Which closed forms are exact?`,
          multi: [[R`Any closed $1$-form on $S^2$`, true], [R`Any closed $2$-form on $\R^3\setminus\{0\}$`, false], [R`Any closed $1$-form on $\R P^3$`, true], [R`Any closed $2$-form on $\R^4\setminus\{0\}$`, true], [R`$\sin(\theta_1)\,d\theta_2$ on $T^2$`, false]],
          hint: R`The last item has a catch. Check the word closed.`,
          why: [R`$H^1(S^2)=0$, $H^1(\R P^3;\R)=0$ because $\pi_1$ is finite, and $H^2(\R^4\setminus0)=H^2(S^3)=0$.`, R`$H^2(\R^3\setminus0)=H^2(S^2)=\R$, so the solid angle form is closed and not exact.`, R`$d(\sin\theta_1\,d\theta_2)=\cos\theta_1\,d\theta_1\wedge d\theta_2\ne0$. It is not closed, so it cannot be exact.`],
        },
        {
          lv: 2, q: R`Order the proof that a closed $1$-form $\omega=\sum a_i\,dx_i$ on a star-shaped open set $U\ni0$ (star center $0$) is exact.`,
          order: [R`For $x\in U$ the segment $tx$, $0\le t\le1$, lies in $U$, so $g(x)=\int_0^1\sum_ia_i(tx)x_i\,dt$ is defined`, R`Differentiate under the integral: $\partial_jg=\int_0^1\Big(a_j(tx)+\sum_itx_i\,\partial_ja_i(tx)\Big)dt$`, R`Since $d\omega=0$, replace $\partial_ja_i$ by $\partial_ia_j$`, R`The integrand is now $\frac{d}{dt}\big(t\,a_j(tx)\big)$`, R`So $\partial_jg(x)=a_j(x)$ for every $j$, that is, $dg=\omega$`],
          why: [R`The definition of $g$ uses star-shapedness. Closedness is used exactly once, to turn the integrand into a total derivative.`],
        },
        {
          lv: 3, q: R`A symplectic form is a closed $2$-form $\omega$ on $M^{2n}$ with $\omega^n$ nowhere zero. Prove that if $M$ is closed (and nonempty), then $H^{2k}_{dR}(M)\ne0$ for $0\le k\le n$. Which spheres $S^{2n}$ can be symplectic?`,
          proof: {
            model: [R`$\omega^n$ is nowhere zero, so it orients $M$, and with this orientation $\int_M\omega^n>0$.`, R`$\omega^k$ is closed, because $d(\omega^k)$ is a sum of terms containing $d\omega=0$. For $k=0$ the constant function $1$ is closed and not exact.`, R`Let $1\le k\le n$ and suppose $\omega^k=d\eta$. Then $\omega^n=d\eta\wedge\omega^{n-k}=d(\eta\wedge\omega^{n-k})$, using $d(\omega^{n-k})=0$.`, R`By Stokes on the closed manifold $M$, $\int_M\omega^n=0$, a contradiction. So $[\omega^k]\ne0$ in $H^{2k}(M)$.`, R`For $n\ge2$, $H^2(S^{2n})=0$, so $S^{2n}$ has no symplectic form. $S^2$ has one: its area form. So only $S^2$.`],
            rubric: [R`Uses $\omega^n$ to orient $M$ and get a positive integral`, R`Writes $\omega^n$ as exact if $\omega^k$ is exact, using $d\omega=0$`, R`Applies Stokes with no boundary`, R`Concludes about spheres, including that $S^2$ works`],
          },
        },
      ],
    },
  });
})();
