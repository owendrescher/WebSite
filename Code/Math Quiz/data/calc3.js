/* Multivariable Calculus */
(function () {
  const { f, fig, num } = MQ, R = String.raw, T = MQ.tex, V = MQ.val;
  const near = (a, b, t = 1e-5) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const st = (c, v) => (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
  const pw = (n, v = "x") => (n === 0 ? "1" : n === 1 ? v : `${v}^{${n}}`);
  const ang = (v) => `\\langle ${v.join(",\\,")}\\rangle`;
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(...a);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const dx = (g, x, y) => num.d((t) => g(t, y), x), dy = (g, x, y) => num.d((t) => g(x, t), y);
  const int2 = (g, a, b, c, d, n = 120) => num.int((x) => num.int((y) => g(x, y), typeof c === "function" ? c(x) : c, typeof d === "function" ? d(x) : d, n), a, b, n);
  /* numeric line integral of F=[P,Q] along (x(t),y(t)) */
  const line = (F, x, y, a, b) => num.int((t) => { const v = F(x(t), y(t)); return v[0] * num.d(x, t) + v[1] * num.d(y, t); }, a, b, 1500);
  const vec = (r, m, n = 3) => { let v; do { v = Array.from({ length: n }, () => r.int(-m, m)); } while (v.every((x) => x === 0)); return v; };
  const piA = (n, d = 1) => { const s = f.fr(n, d); return s === "1" ? "pi" : s + "*pi"; };
  const planeL = (n, v = ["x", "y", "z"]) => f.lc(n, v);

  MQ.add("calc3", {
    space: {
      guide: {
        ideas: [
          R`**Dot product:** $\mathbf u\cdot\mathbf v=u_1v_1+u_2v_2+u_3v_3=|\mathbf u||\mathbf v|\cos\theta$. It is $0$ exactly when the vectors are perpendicular.`,
          R`**Cross product:** $\mathbf u\times\mathbf v$ is perpendicular to both, and its length $|\mathbf u||\mathbf v|\sin\theta$ is the area of the parallelogram they span.`,
          R`**Projection** of $\mathbf u$ onto $\mathbf v$: $\dfrac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v$.`,
          R`**Line:** $\mathbf r(t)=P+t\,\mathbf d$. **Plane** through $P$ with normal $\mathbf n$: $\mathbf n\cdot(\mathbf r-P)=0$, i.e. $ax+by+cz=d$.`,
          R`Volume of the box spanned by three vectors: $|\mathbf u\cdot(\mathbf v\times\mathbf w)|$. It is $0$ when they're coplanar.`,
        ],
        approach: [
          R`A line needs a point and a direction. A plane needs a point and a normal. Work out which you're missing.`,
          R`Two directions in a plane: cross them to get the normal. Three points: subtract to get two directions.`,
          R`Distances are projections onto a unit normal. Point $Q$ to plane: $\frac{|ax_0+by_0+cz_0-d|}{\sqrt{a^2+b^2+c^2}}$.`,
          R`For two lines use **different** parameters $s$ and $t$. Solve two of the equations, then test the third.`,
        ],
        ex: {
          q: R`Find the plane through $A(1,0,0)$, $B(0,2,0)$, $C(0,0,3)$.`,
          s: [R`$\vec{AB}=\langle-1,2,0\rangle$, $\vec{AC}=\langle-1,0,3\rangle$.`, R`$\vec{AB}\times\vec{AC}=\langle6,3,2\rangle$.`, R`Plug in $A$: $6\cdot1+0+0=6$.`],
          a: R`$6x+3y+2z=6$`,
        },
        traps: [
          R`The dot product is a number, the cross product is a vector. $\mathbf u\times\mathbf v=-\mathbf v\times\mathbf u$.`,
          R`The middle component of a cross product carries a minus sign in the determinant expansion.`,
          R`Lines in space that don't meet aren't necessarily parallel. They can be skew.`,
        ],
        fig: fig.draw(300, 190, [fig.P.poly([[30, 130], [190, 130], [270, 70], [110, 70]], { c: 1, fill: true }), fig.P.arrow(120, 110, 215, 110, { c: 1, label: "", w: 2.6 }), fig.P.arrow(120, 110, 170, 78, { c: 2, w: 2.6 }), fig.P.arrow(120, 110, 120, 22, { c: 3, w: 2.6 }), fig.P.text(222, 120, "u", { c: 1 }), fig.P.text(182, 82, "v", { c: 2 }), fig.P.text(146, 26, "u × v", { c: 3 })]),
        figcap: R`$\mathbf u\times\mathbf v$ is the normal of the plane containing $\mathbf u$ and $\mathbf v$.`,
      },
      qs: [
        (r) => {
          let u, v, w;
          do { u = vec(r, 4); v = vec(r, 4); w = cross(u, v); } while (w.every((x) => x === 0));
          return {
            q: R`Compute $\mathbf u\times\mathbf v$ for $\mathbf u=${ang(u)}$ and $\mathbf v=${ang(v)}$.`, a: w, labels: ["x", "y", "z"], v: dot(w, u) === 0 && dot(w, v) === 0 && near(dot(w, w), dot(u, u) * dot(v, v) - dot(u, v) ** 2) && near(f.det([u, v, w]), dot(w, w)),
            hint: R`$\mathbf u\times\mathbf v=\langle u_2v_3-u_3v_2,\;u_3v_1-u_1v_3,\;u_1v_2-u_2v_1\rangle$.`,
            why: [R`$x$: $u_2v_3-u_3v_2=${u[1] * v[2]}-${f.par(u[2] * v[1])}=${w[0]}$.`, R`$y$: $u_3v_1-u_1v_3=${u[2] * v[0]}-${f.par(u[0] * v[2])}=${w[1]}$.`, R`$z$: $u_1v_2-u_2v_1=${u[0] * v[1]}-${f.par(u[1] * v[0])}=${w[2]}$.`, R`Check: the dot product with $\mathbf u$ is $${w.map((x, i) => f.par(x * u[i])).join("+")}=0$.`],
          };
        },
        (r) => {
          let u, v, n, d;
          do { u = vec(r, 5); v = vec(r, 3); n = dot(u, v); d = dot(v, v); } while (n === 0 || d < 3 || len(cross(u, v)) === 0);
          return {
            q: R`Find the projection of $\mathbf u=${ang(u)}$ onto $\mathbf v=${ang(v)}$.`, a: v.map((x) => f.fr(n * x, d)), labels: ["x", "y", "z"], v: near(dot(sub(u, v.map((x) => (n * x) / d)), v), 0),
            hint: R`$\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v$.`,
            why: [R`$\mathbf u\cdot\mathbf v=${n}$ and $\mathbf v\cdot\mathbf v=${d}$.`, R`Multiply $\mathbf v$ by $${f.frac(n, d)}$: $${ang(v.map((x) => f.frac(n * x, d)))}$.`, R`What's left over, $\mathbf u$ minus this, is perpendicular to $\mathbf v$.`],
          };
        },
        (r) => {
          let A, B, C, n, g;
          do { A = vec(r, 3); B = vec(r, 3); C = vec(r, 3); n = cross(sub(B, A), sub(C, A)); g = f.gcd(f.gcd(n[0], n[1]), n[2]); } while (n.some((x) => x === 0) || Math.max(...n.map((x) => Math.abs(x / g))) > 12);
          const raw = n.slice();
          if (n[0] < 0) g = -g;
          n = n.map((x) => x / g);
          const d = dot(n, A);
          return {
            lv: 2, q: R`The plane through $A(${A})$, $B(${B})$ and $C(${C})$ has an equation $${f.co(n[0])}x+by+cz=d$. Find $b$, $c$ and $d$.`, a: [n[1], n[2], d + 0], labels: ["b", "c", "d"], v: [A, B, C].every((P) => near(dot(n, P), d)),
            hint: R`The normal is $\vec{AB}\times\vec{AC}$.`,
            why: [R`$\vec{AB}=${ang(sub(B, A))}$ and $\vec{AC}=${ang(sub(C, A))}$.`, R`$\vec{AB}\times\vec{AC}=${ang(raw)}$${g !== 1 ? R`, a multiple of $${ang(n)}$` : ""}.`, R`Plug in $A$: $d=${n.map((x, i) => `${f.par(x)}\\cdot${f.par(A[i])}`).join("+")}=${d}$.`, R`Plane: $${planeL(n)}=${d}$. The other two points satisfy it as well.`],
          };
        },
        (r) => {
          const N = r.shuffle(r.pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 2, 1], [4, 4, 7]])).map((x) => x * r.pick([1, -1])), L = Math.round(len(N));
          let Q, d, s;
          do { Q = vec(r, 5); d = r.int(-9, 12); s = dot(N, Q) - d; } while (s === 0);
          return {
            q: R`Find the distance from $Q(${Q})$ to the plane $${planeL(N)}=${d}$.`, a: f.fr(Math.abs(s), L), v: (() => { const t = -s / dot(N, N), P = Q.map((x, i) => x + t * N[i]); return near(dot(N, P), d) && near(len(sub(P, Q)), Math.abs(s) / L); })(),
            hint: R`Plug $Q$ into the left side, subtract $${d}$, and divide by the length of the normal.`,
            why: [R`Normal $${ang(N)}$, length $\sqrt{${N.map((x) => x * x).join("+")}}=${L}$.`, R`At $Q$ the left side is $${dot(N, Q)}$, which misses $${d}$ by $${Math.abs(s)}$.`, R`Distance $=${f.frac(Math.abs(s), L)}$.`],
          };
        },
        (r) => {
          let P, D, N, t, d, X;
          do { P = vec(r, 4); D = vec(r, 3); N = vec(r, 3); } while (dot(D, N) === 0 || N.filter((x) => x).length < 2);
          t = r.nz(-3, 3); X = P.map((x, i) => x + t * D[i]); d = dot(N, X);
          const par = P.map((x, i) => (D[i] === 0 ? String(x) : f.lc([x, D[i]], ["", "t"])));
          return {
            q: R`Where does the line $x=${par[0]},\;y=${par[1]},\;z=${par[2]}$ meet the plane $${planeL(N)}=${d}$?`, a: X, labels: ["x", "y", "z"], v: near(dot(N, X), d) && len(cross(sub(X, P), D)) < 1e-9,
            hint: R`Substitute the line into the plane's equation and solve for $t$.`,
            why: [R`Substituting gives $${dot(N, P)}${st(dot(N, D), "t")}=${d}$.`, R`So $t=${t}$.`, R`The point is $(${X.join(",\\,")})$.`],
          };
        },
        (r) => {
          const ty = r.int(0, 2);
          let P, D, E, Q, s, t;
          for (;;) {
            P = vec(r, 4); D = vec(r, 3); E = vec(r, 3); s = r.nz(-2, 2); t = r.nz(-2, 2);
            if (D.some((x) => x === 0) || E.some((x) => x === 0) || D[0] * E[1] === D[1] * E[0]) continue;
            if (ty === 0) { const k = r.pick([-2, -1, 2]); E = D.map((x) => k * x); Q = P.map((x, i) => x + r.int(-3, 3)); if (len(cross(sub(Q, P), D)) === 0) continue; }
            else { Q = P.map((x, i) => x + t * D[i] - s * E[i]); if (ty === 2) { Q[2] += r.pick([1, 2, 3]); } }
            break;
          }
          const L = (A, B, v) => ang(A.map((x, i) => f.lc([x, B[i]], ["", v]))), c = dot(sub(Q, P), cross(D, E));
          const at = P.map((x, i) => x + t * D[i]);
          return {
            lv: 2, q: R`How are the lines $\mathbf r_1=${L(P, D, "t")}$ and $\mathbf r_2=${L(Q, E, "s")}$ related?`, keep: true, ans: ty, mc: ["They are parallel and distinct", "They meet at one point", "They are skew"], v: ty === 0 ? len(cross(D, E)) === 0 : ty === 1 ? c === 0 : c !== 0,
            hint: R`Compare directions first. If they aren't parallel, solve for $s$ and $t$ from two coordinates and test the third.`,
            why: [R`Directions: $${ang(D)}$ and $${ang(E)}$. These are ${ty === 0 ? "multiples of each other, so the lines are parallel" : "not multiples of each other"}.`, ty === 0 ? R`The point $(${Q.join(",")})$ of the second line isn't on the first, so they are distinct.` : R`The $x$ and $y$ equations give $t=${t}$, $s=${s}$.`, ...(ty === 0 ? [] : [ty === 1 ? R`All three coordinates then agree: both lines pass through $(${at.join(",")})$.` : R`Then $z$ is $${at[2]}$ on the first line but $${Q[2] + s * E[2]}$ on the second. They miss: skew.`])],
          };
        },
        (r) => {
          let u, v, w0, A, B, k;
          do { u = vec(r, 3); v = vec(r, 3); w0 = [r.int(-3, 3), r.int(-3, 3), 0]; const c = cross(u, v); A = c[2]; B = dot(c, w0); k = -B / A; } while (A === 0 || Math.abs(B) % Math.abs(A) !== 0 || B === 0 || Math.abs(k) > 9);
          const c = cross(u, v);
          return {
            lv: 2, q: R`For which $k$ are $${ang(u)}$, $${ang(v)}$ and $${ang([w0[0], w0[1], "k"])}$ coplanar?`, a: k, v: near(f.det([u, v, [w0[0], w0[1], k]]), 0),
            hint: R`Their scalar triple product must be $0$.`,
            why: [R`The cross product of the first two is $${ang(c)}$.`, R`Dot it with the third: $${B}${st(A, "k")}=0$.`, R`So $k=${k}$. For any other $k$ the three vectors span a box of nonzero volume.`],
          };
        },
        (r) => {
          let P, Q, D, E, n, L, c;
          do { D = vec(r, 3); E = vec(r, 3); n = cross(D, E); L = len(n); P = vec(r, 3); Q = vec(r, 3); c = Math.abs(dot(sub(Q, P), n)); } while (L === 0 || Math.abs(L - Math.round(L)) > 1e-9 || c === 0 || n.filter((x) => x).length < 2);
          L = Math.round(L);
          return {
            lv: 3, q: R`Find the distance between the skew lines $(${P})+t\,${ang(D)}$ and $(${Q})+s\,${ang(E)}$.`, a: f.fr(c, L),
            v: (() => { const w = sub(P, Q), a = dot(D, D), b = dot(D, E), e = dot(E, E), g = dot(D, w), h = dot(E, w), dn = a * e - b * b, t = (b * h - e * g) / dn, s = (a * h - b * g) / dn; return len(w.map((x, i) => x + t * D[i] - s * E[i])); })(),
            hint: R`The shortest segment is perpendicular to both lines. Project any connecting vector onto that direction.`,
            why: [R`Common perpendicular: $\mathbf n=${ang(D)}\times${ang(E)}=${ang(n)}$, length $${L}$.`, R`A vector from one line to the other: $${ang(sub(Q, P))}$. Its dot product with $\mathbf n$ is $${dot(sub(Q, P), n)}$.`, R`Distance $=\frac{|${dot(sub(Q, P), n)}|}{${L}}=${f.frac(c, L)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), P = [
            [R`x^2+y^2-z^2=${a * a}`, "Hyperboloid of one sheet", R`Slices $z=c$ are circles $x^2+y^2=${a * a}+c^2$ for **every** $c$, so it is one connected piece.`],
            [R`z^2-x^2-y^2=${a * a}`, "Hyperboloid of two sheets", R`Slices $z=c$ are circles only when $c^2\ge${a * a}$. There is a gap, so two pieces.`],
            [R`z=x^2+${a}y^2`, "Elliptic paraboloid", R`Slices $z=c>0$ are ellipses, and vertical slices are parabolas that all open upward.`],
            [R`z=x^2-${a}y^2`, "Hyperbolic paraboloid (saddle)", R`Slices $z=c$ are hyperbolas. Along $x$ it opens up, along $y$ it opens down.`],
            [R`z^2=x^2+${a}y^2`, "Elliptic cone", R`Slices $z=c$ are ellipses that shrink to a point at $z=0$, growing linearly with $|c|$.`],
          ], x = r.pick(P), o = P.filter((y) => y !== x).map((y) => y[1]);
          return { q: R`What surface is $${x[0]}$?`, mc: [x[1], ...r.sample(o, 3)], hint: R`Slice it with $z=c$, then with $x=0$.`, why: [x[2], R`That makes it a${/^E/.test(x[1]) ? "n" : ""} ${x[1].toLowerCase()}.`] };
        },
      ],
    },

    curves: {
      guide: {
        ideas: [
          R`$\mathbf r'(t)$ is the velocity, tangent to the curve. Speed is $|\mathbf r'(t)|$. Differentiate and integrate one component at a time.`,
          R`**Arc length:** $\displaystyle L=\int_a^b|\mathbf r'(t)|\,dt$. It doesn't depend on the parametrization.`,
          R`**Unit tangent** $\mathbf T=\frac{\mathbf r'}{|\mathbf r'|}$. **Curvature** $\displaystyle\kappa=\frac{|\mathbf r'\times\mathbf r''|}{|\mathbf r'|^3}$. A circle of radius $a$ has $\kappa=\frac1a$.`,
          R`Acceleration splits as $a_T=\dfrac{\mathbf r'\cdot\mathbf r''}{|\mathbf r'|}$ (change of speed) and $a_N=\dfrac{|\mathbf r'\times\mathbf r''|}{|\mathbf r'|}$ (turning).`,
        ],
        approach: [
          R`Compute $\mathbf r'$ first. Almost everything else is built from it.`,
          R`Before integrating the speed, simplify what's under the root. It's often a perfect square.`,
          R`For motion problems, integrate $\mathbf a$ to get $\mathbf v$, use $\mathbf v(0)$, integrate again, use $\mathbf r(0)$.`,
          R`For curvature at one point, plug in the value of $t$ **before** taking the cross product.`,
        ],
        ex: {
          q: R`Find the length of $\mathbf r(t)=\langle3\cos t,3\sin t,4t\rangle$ for $0\le t\le2\pi$.`,
          s: [R`$\mathbf r'=\langle-3\sin t,3\cos t,4\rangle$.`, R`$|\mathbf r'|=\sqrt{9+16}=5$, a constant.`, R`$L=5\cdot2\pi$.`],
          a: R`$10\pi$`,
        },
        traps: [
          R`$|\mathbf r'|$ is the length of the derivative. It is not the derivative of $|\mathbf r|$.`,
          R`Constant speed doesn't mean zero acceleration. Moving round a circle has $a_N>0$.`,
          R`For a projectile, the constants of integration are vectors.`,
        ],
        fig: fig.plot({ x: [-1.5, 5], y: [-0.5, 4], noaxes: true, h: 200, par: [{ x: (t) => t, y: (t) => 0.25 * t * t + 0.2, t: [-1.5, 4], c: 1 }], segs: [[2, 1.2, 3.6, 2.8, { c: 2, arrow: true, w: 2.6 }], [2, 1.2, 1.2, 2, { c: 3, arrow: true, w: 2.6 }]], labels: [[3.95, 2.75, "T", { c: 2 }], [1, 2.25, "N", { c: 3 }]], pts: [[2, 1.2, "", { c: 0 }]] }),
        figcap: R`$\mathbf T$ points along the motion, $\mathbf N$ toward the inside of the bend.`,
      },
      qs: [
        (r) => {
          let a, b, c, t, v, L;
          do { a = r.int(1, 4); b = r.int(1, 3); c = r.nz(-6, 6); t = r.pick([-2, -1, 1, 2]); v = [2 * a * t, 3 * b * t * t, c]; L = len(v); } while (Math.abs(L - Math.round(L)) > 1e-9);
          L = Math.round(L);
          return {
            q: R`A particle moves along $\mathbf r(t)=\langle ${f.co(a)}t^2,\,${f.co(b)}t^3,\,${f.co(c)}t\rangle$. Find its velocity and speed at $t=${t}$.`, a: [...v, L], labels: ["v_x", "v_y", "v_z", R`\text{speed}`], v: [num.d((s) => a * s * s, t), num.d((s) => b * s ** 3, t), num.d((s) => c * s, t), Math.sqrt(dot(v, v))],
            hint: R`Differentiate each component, then plug in $t=${t}$.`,
            why: [R`$\mathbf r'(t)=\langle ${2 * a}t,\,${3 * b}t^2,\,${c}\rangle$.`, R`At $t=${t}$: $${ang(v)}$.`, R`Speed: $\sqrt{${v.map((x) => x * x).join("+")}}=${L}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 15, 17]]), k = r.int(1, 4), u = r.int(1, 3);
          return {
            q: R`Find the length of the helix $\mathbf r(t)=\langle ${a}\cos(${f.co(u)}t),\,${a}\sin(${f.co(u)}t),\,${b * u}t\rangle$ for $0\le t\le${f.co(k)}\pi$.`, a: piA(c * u * k), v: (() => { let s = 0, p = null; const N = 40000; for (let i = 0; i <= N; i++) { const t = (k * Math.PI * i) / N, q = [a * Math.cos(u * t), a * Math.sin(u * t), b * u * t]; if (p) s += len(sub(q, p)); p = q; } return s; })(),
            hint: R`The speed turns out to be constant.`,
            why: [R`$\mathbf r'=\langle-${a * u}\sin(${f.co(u)}t),\,${a * u}\cos(${f.co(u)}t),\,${b * u}\rangle$.`, R`$|\mathbf r'|=\sqrt{${(a * u) ** 2}+${(b * u) ** 2}}=${c * u}$, using $\sin^2+\cos^2=1$.`, R`$L=${c * u}\cdot${f.co(k)}\pi=${T(piA(c * u * k))}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 4), b = r.int(1, 4), z = r.bool(), n = c * (6 * b + b ** 3), cc = c === 1 ? "" : c;
          if (z) return {
            lv: 2, q: R`Find the length of $\mathbf r(t)=${cc}\langle2t,\,t^2,\,\tfrac13t^3\rangle$ for $0\le t\le${b}$.`, a: f.fr(n, 3), v: num.int((t) => c * Math.sqrt(4 + 4 * t * t + t ** 4), 0, b),
            hint: R`$|\mathbf r'|^2$ is a perfect square.`,
            why: [R`$\mathbf r'=${cc}\langle2,2t,t^2\rangle$.`, R`$4+4t^2+t^4=(2+t^2)^2$, so $|\mathbf r'|=${cc}(2+t^2)$.`, R`$L=${cc}\left[2t+\frac{t^3}3\right]_0^{${b}}=${f.frac(n, 3)}$.`],
          };
          return {
            lv: 2, q: R`Find the length of $\mathbf r(t)=${cc}\langle e^t\cos t,\,e^t\sin t,\,e^t\rangle$ for $0\le t\le${b}$.`, a: `${c}*sqrt(3)*(e^${b}-1)`, v: num.int((t) => len([num.d((s) => c * Math.exp(s) * Math.cos(s), t), num.d((s) => c * Math.exp(s) * Math.sin(s), t), c * Math.exp(t)]), 0, b),
            hint: R`Factor $e^t$ out of $\mathbf r'$, then expand the squares.`,
            why: [R`$\mathbf r'=${cc}e^t\langle\cos t-\sin t,\,\sin t+\cos t,\,1\rangle$.`, R`The squares add to $(1-2\sin t\cos t)+(1+2\sin t\cos t)+1=3$, so $|\mathbf r'|=${cc}\sqrt3\,e^t$.`, R`$L=${cc}\sqrt3\,(e^{${b}}-1)$.`.replace("e^{1}", "e")],
          };
        },
        (r) => {
          const g = 10, v0 = [r.int(1, 9), r.nz(-6, 6), r.int(2, 9) * 5], r0 = [r.int(-5, 5), r.int(-5, 5), 0], tt = v0[2] / 5, X = [r0[0] + v0[0] * tt, r0[1] + v0[1] * tt, (v0[2] * v0[2]) / 20];
          return {
            lv: 2, q: R`A ball starts at $(${r0.join(",")})$ with velocity $${ang(v0)}$ m/s and acceleration $\langle0,0,-10\rangle$. Where does it land ($z=0$), and what is its greatest height?`, a: [X[0], X[1], f.fr(v0[2] * v0[2], 20)], labels: [R`x_{\text{land}}`, R`y_{\text{land}}`, R`z_{\max}`],
            v: (() => { let p = r0.slice(), v = v0.slice(), h = 1e-4, m = 0; do { p = p.map((x, i) => x + v[i] * h - (i === 2 ? 5 * h * h : 0)); v[2] -= 10 * h; m = Math.max(m, p[2]); } while (p[2] > 0); return near(p[0], X[0], 1e-2) && near(p[1], X[1], 1e-2) && near(m, X[2], 1e-3); })(),
            hint: R`Integrate the acceleration twice. At the top, the vertical velocity is $0$.`,
            why: [R`$\mathbf v(t)=\langle ${v0[0]},\,${v0[1]},\,${v0[2]}-10t\rangle$ and $z(t)=${v0[2]}t-5t^2$.`, R`$z=0$ again at $t=${tt}$. Then $x=${r0[0]}+${v0[0]}\cdot${tt}=${X[0]}$ and $y=${r0[1]}+${f.par(v0[1])}\cdot${tt}=${X[1]}$.`, R`Top at $t=${f.frac(v0[2], 10)}$, where $z=${f.frac(v0[2] * v0[2], 20)}$ m.`],
          };
        },
        (r) => {
          const z = r.bool(), a = r.int(1, 6), b = r.int(1, 6), k = r.int(1, 5);
          const K = z ? f.fr(a, a * a + b * b) : 2 * k;
          if (z) return {
            lv: 2, q: R`Find the curvature of the helix $\mathbf r(t)=\langle ${f.co(a)}\cos t,\,${f.co(a)}\sin t,\,${f.co(b)}t\rangle$.`, a: K, v: (() => { const t = 0.7, A = [-a * Math.sin(t), a * Math.cos(t), b], B = [-a * Math.cos(t), -a * Math.sin(t), 0]; return len(cross(A, B)) / len(A) ** 3; })(),
            hint: R`By symmetry the curvature is the same everywhere, so use $t=0$.`,
            why: [R`At $t=0$: $\mathbf r'=\langle0,${a},${b}\rangle$ and $\mathbf r''=\langle-${a},0,0\rangle$.`, R`$\mathbf r'\times\mathbf r''=\langle0,-${a * b},${a * a}\rangle$, length $${f.co(a)}\sqrt{${a * a + b * b}}$.`, R`$\kappa=\frac{${f.co(a)}\sqrt{${a * a + b * b}}}{(${a * a + b * b})^{3/2}}=\frac{${a}}{${a * a + b * b}}${f.gcd(a, a * a + b * b) > 1 ? "=" + f.frac(a, a * a + b * b) : ""}$. With no rise this would be $\frac1{${a}}$, the circle's curvature.`],
          };
          return {
            lv: 2, q: R`Find the curvature of $y=${f.co(k)}x^2$ at its vertex, and the radius of the circle that fits the curve best there.`, a: [K, f.fr(1, 2 * k)], labels: [R`\kappa`, R`\text{radius}`], v: [len(cross([1, 0, 0], [0, 2 * k, 0])), 1 / (2 * k)],
            fig: fig.plot({ x: [-1.6 / k, 1.6 / k], y: [-0.3 / k, 1.9 / k], equal: true, w: 240, fns: [{ f: (x) => k * x * x }], par: [{ x: (t) => Math.cos(t) / (2 * k), y: (t) => 1 / (2 * k) + Math.sin(t) / (2 * k), t: [0, 6.2832], c: 2 }] }),
            hint: R`Use $\mathbf r(t)=\langle t,${f.co(k)}t^2,0\rangle$ at $t=0$.`,
            why: [R`$\mathbf r'=\langle1,0,0\rangle$ and $\mathbf r''=\langle0,${2 * k},0\rangle$ at $t=0$.`, R`$\kappa=\frac{|\mathbf r'\times\mathbf r''|}{|\mathbf r'|^3}=\frac{${2 * k}}{1}=${2 * k}$.`, R`The osculating circle has radius $\frac1\kappa=\frac1{${2 * k}}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 5), t = r.int(1, 4), cc = c === 1 ? "" : c, A = [2 * c, 2 * c * t, c * t * t], B = [0, 2 * c, 2 * c * t];
          return {
            lv: 3, q: R`For $\mathbf r(t)=${cc}\langle2t,\,t^2,\,\tfrac13t^3\rangle$, find the tangential and normal components of the acceleration at $t=${t}$.`, a: [2 * c * t, 2 * c], labels: ["a_T", "a_N"], v: [dot(A, B) / len(A), Math.sqrt(dot(B, B) - (dot(A, B) / len(A)) ** 2)],
            hint: R`$a_T=\frac{\mathbf r'\cdot\mathbf r''}{|\mathbf r'|}$ and $a_N^2=|\mathbf r''|^2-a_T^2$.`,
            why: [R`At $t=${t}$: $\mathbf r'=${ang(A)}$, with length $${c * (2 + t * t)}$, and $\mathbf r''=${ang(B)}$.`, R`$a_T=\frac{${dot(A, B)}}{${c * (2 + t * t)}}=${2 * c * t}$.`, R`$a_N=\sqrt{|\mathbf r''|^2-a_T^2}=\sqrt{${dot(B, B)}-${4 * c * c * t * t}}=${2 * c}$.`],
          };
        },
        {
          lv: 2, q: R`A particle moves smoothly in space with $\mathbf v\ne\mathbf0$. Which statements are always true?`,
          multi: [[R`If its speed is constant, then $\mathbf a\perp\mathbf v$`, true], [R`If it moves at constant speed, then $\mathbf a=\mathbf0$`, false], [R`If $\mathbf v\cdot\mathbf a>0$, it is speeding up`, true], [R`If $\mathbf v\times\mathbf a=\mathbf0$ at all times, it moves along a straight line`, true], [R`Reparametrizing the path changes its curvature`, false]],
          hint: R`Differentiate $|\mathbf v|^2=\mathbf v\cdot\mathbf v$.`,
          why: [R`$\frac{d}{dt}|\mathbf v|^2=2\mathbf v\cdot\mathbf a$. Constant speed makes this $0$, and a positive value means speeding up.`, R`Uniform circular motion has constant speed and $\mathbf a\ne\mathbf0$.`, R`$\mathbf v\times\mathbf a=\mathbf0$ means zero curvature, a straight line. Curvature belongs to the curve, not to how fast it's traced.`],
        },
        {
          lv: 3, q: R`Let $\mathbf r(t)$ be differentiable with $|\mathbf r(t)|=c$ for all $t$. Prove that $\mathbf r(t)\perp\mathbf r'(t)$ for every $t$. Then show the converse: if $\mathbf r\cdot\mathbf r'=0$ for all $t$ in an interval, $|\mathbf r|$ is constant.`,
          hint: R`Work with $\mathbf r\cdot\mathbf r$ rather than $|\mathbf r|$.`,
          proof: {
            model: [R`Let $g(t)=\mathbf r(t)\cdot\mathbf r(t)=|\mathbf r(t)|^2$. By the product rule for dot products, $g'(t)=\mathbf r'\cdot\mathbf r+\mathbf r\cdot\mathbf r'=2\,\mathbf r\cdot\mathbf r'$.`, R`If $|\mathbf r|=c$ for all $t$, then $g$ is the constant $c^2$, so $g'=0$ and $\mathbf r\cdot\mathbf r'=0$. That is, $\mathbf r\perp\mathbf r'$.`, R`Conversely, if $\mathbf r\cdot\mathbf r'=0$ on an interval, then $g'=0$ there, so $g$ is constant on it (Mean Value Theorem).`, R`Since $|\mathbf r|=\sqrt g$, it is constant too.`],
            rubric: [R`Uses $|\mathbf r|^2=\mathbf r\cdot\mathbf r$`, R`Applies the product rule to get $2\,\mathbf r\cdot\mathbf r'$`, R`Concludes perpendicularity from the derivative being $0$`, R`Converse: zero derivative on an interval implies constant`],
          },
        },
      ],
    },

    partials: {
      guide: {
        ideas: [
          R`$f_x=\frac{\partial f}{\partial x}$ is the ordinary derivative in $x$ with the other variables held constant.`,
          R`**Clairaut:** if $f_{xy}$ and $f_{yx}$ are continuous, they're equal.`,
          R`**Chain rule:** if $z=f(x,y)$ with $x=x(t)$, $y=y(t)$, then $\dfrac{dz}{dt}=f_x\dfrac{dx}{dt}+f_y\dfrac{dy}{dt}$. With more variables, add one product per path in the dependency tree.`,
          R`**Implicit:** if $F(x,y,z)=0$ defines $z$, then $\dfrac{\partial z}{\partial x}=-\dfrac{F_x}{F_z}$.`,
          R`$\displaystyle\lim_{(x,y)\to(0,0)}f=L$ only if **every** path gives $L$. Continuous $f_x,f_y$ make $f$ differentiable.`,
        ],
        approach: [
          R`Underline the variable you're differentiating in. Treat every other letter as a number.`,
          R`To show a limit fails, find two paths with different values: $y=mx$, then $y=x^2$ or $x=y^2$.`,
          R`To show a limit is $0$, switch to polar and bound it: $|f|\le(\text{power of }r)$.`,
          R`For the chain rule, write which letters depend on which, then add up the paths.`,
        ],
        ex: {
          q: R`$z=x^2y$, $x=\cos t$, $y=e^t$. Find $\frac{dz}{dt}$ at $t=0$.`,
          s: [R`$\frac{dz}{dt}=2xy\cdot(-\sin t)+x^2\cdot e^t$.`, R`At $t=0$: $x=1$, $y=1$, $\sin0=0$.`],
          a: R`$1$`,
        },
        traps: [
          R`$\frac{\partial z}{\partial x}=-\frac{F_x}{F_z}$ has a minus sign. The "fractions" don't simply cancel.`,
          R`Agreeing along all straight lines doesn't prove a limit exists.`,
          R`Both partials can exist at a point where $f$ isn't even continuous.`,
        ],
        fig: fig.contour({ x: [-2, 2], y: [-1.5, 1.5], f: (x, y) => (x * y) / (x * x + y * y + 1e-9), levels: [-0.45, -0.3, -0.1, 0.1, 0.3, 0.45] }),
        figcap: R`Level curves of $\frac{xy}{x^2+y^2}$ are lines through the origin with different heights, so there is no limit there.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 5), b = r.nz(-5, 5), z = r.int(0, 2);
          const C = [
            [`${a}x^3*y^2+${b}x*y`, `${3 * a}x^2*y^2+${b}y`, `${2 * a}x^3*y+${b}x`],
            [`x*e^(${a}x*y)`, `e^(${a}x*y)*(1+${a}x*y)`, `${a}x^2*e^(${a}x*y)`],
            [`sin(${a}x+${b}y^2)`, `${a}cos(${a}x+${b}y^2)`, `${2 * b}y*cos(${a}x+${b}y^2)`],
          ][z], g = (x, y) => V(C[0], { x, y });
          return {
            q: R`Find $f_x$ and $f_y$ for $f(x,y)=${T(C[0])}$.`, a: [C[1], C[2]], labels: ["f_x", "f_y"], v: [[0.7, 0.4], [-0.5, 1.1]].every(([x, y]) => near(V(C[1], { x, y }), dx(g, x, y)) && near(V(C[2], { x, y }), dy(g, x, y))),
            hint: R`For $f_x$ treat $y$ as a number. For $f_y$ treat $x$ as a number.`,
            why: [[R`$y^2$ is a constant factor for $f_x$: $(x^3)'=3x^2$ and $(x)'=1$.`, R`$x$ appears twice, so $f_x$ needs the product rule. $f_y$ doesn't.`, R`The outside gives a cosine. Multiply by the inside's derivative: $${a}$ in $x$, $${2 * b}y$ in $y$.`][z], R`$f_x=${T(C[1])}$.`, R`$f_y=${T(C[2])}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), p = r.nz(-2, 2), q = r.nz(-2, 2), F = `${a}x^3*y+${b}x^2*y^2+${c}y^3`, g = (x, y) => V(F, { x, y });
          const xx = 6 * a * p * q + 2 * b * q * q, xy = 3 * a * p * p + 4 * b * p * q, yy = 2 * b * p * p + 6 * c * q;
          return {
            q: R`For $f=${T(F)}$, find $f_{xx}$, $f_{xy}$ and $f_{yy}$ at $(${p},${q})$.`, a: [xx, xy, yy], labels: ["f_{xx}", "f_{xy}", "f_{yy}"], v: [num.d((x) => dx(g, x, q), p, 1e-2), num.d((y) => dx(g, p, y), q, 1e-2), num.d((y) => dy(g, p, y), q, 1e-2)],
            hint: R`Differentiate twice, then plug in.`,
            why: [R`$f_x=${T(`${3 * a}x^2*y+${2 * b}x*y^2`)}$ and $f_y=${T(`${a}x^3+${2 * b}x^2*y+${3 * c}y^2`)}$.`, R`$f_{xx}=${T(`${6 * a}x*y+${2 * b}y^2`)}$, $\;f_{xy}=${T(`${3 * a}x^2+${4 * b}x*y`)}$, $\;f_{yy}=${T(`${2 * b}x^2+${6 * c}y`)}$.`, R`At $(${p},${q})$: $${xx}$, $${xy}$, $${yy}$. You get the same $f_{xy}$ from either order.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), P = [
            [R`\frac{${a}xy}{x^2+y^2}`, "DNE", [R`Along $y=mx$ the value is $\frac{${a}m}{1+m^2}$.`, R`That is $0$ for $m=0$ and $${f.frac(a, 2)}$ for $m=1$, so there is no limit.`]],
            [R`\frac{${a}x^2y}{x^2+y^2}`, 0, [R`$\frac{x^2}{x^2+y^2}\le1$, so the size is at most $${a}|y|$.`, R`$${a}|y|\to0$, so the limit is $0$ by squeezing.`]],
            [R`\frac{${a}x^2y}{x^4+y^2}`, "DNE", [R`Along every line $y=mx$ it tends to $0$, which is tempting.`, R`Along $y=x^2$ it equals $\frac{${a}x^4}{2x^4}=${f.frac(a, 2)}$. Two paths disagree, so there is no limit.`]],
            [R`\frac{\sin(${a}(x^2+y^2))}{x^2+y^2}`, a, [R`It depends only on $r$: it is $\frac{\sin(${a}r^2)}{r^2}$.`, R`As $r\to0$ this tends to $${a}$.`]],
            [R`\frac{x^2-${a}y^2}{x^2+y^2}`, "DNE", [R`Along the $x$-axis it is $1$.`, R`Along the $y$-axis it is $-${a}$. No limit.`]],
            [R`\frac{x^3+${a}y^3}{x^2+y^2}`, 0, [R`In polar form it is $r(\cos^3\theta+${a}\sin^3\theta)$.`, R`The bracket is at most $${a + 1}$ in size, so it tends to $0$ from every direction at once.`]],
          ], x = r.pick(P);
          return { lv: 2, q: R`Evaluate $\displaystyle\lim_{(x,y)\to(0,0)}${x[0]}$ (type DNE if it doesn't exist).`, a: x[1], hint: R`Compare degrees of top and bottom. Try a few paths, or polar coordinates.`, why: x[2] };
        },
        (r) => {
          const x0 = r.int(-3, 3), y0 = r.int(-3, 3), p = r.nz(-5, 6), q = r.nz(-5, 6), t = r.int(1, 2), a = r.int(1, 3), b = r.nz(-4, 4), xs = 2 * a * t, ys = b, cx = x0 - a * t * t, cy = y0 - b * t;
          return {
            lv: 2, q: R`$z=f(x,y)$ with $x=${f.poly([a, 0, cx], "t")}$ and $y=${f.poly([b, cy], "t")}$. Given $f_x(${x0},${y0})=${p}$ and $f_y(${x0},${y0})=${q}$, find $\dfrac{dz}{dt}$ at $t=${t}$.`, a: p * xs + q * ys, v: num.d((s) => ((x, y) => p * (x - x0) + q * (y - y0) + (x - x0) * (y - y0))(a * s * s + cx, b * s + cy), t),
            hint: R`$\frac{dz}{dt}=f_x\frac{dx}{dt}+f_y\frac{dy}{dt}$, evaluated at the point where $t=${t}$.`,
            why: [R`At $t=${t}$ the point is $(${x0},${y0})$, where the partials are given.`, R`$\frac{dx}{dt}=${2 * a}t=${xs}$ and $\frac{dy}{dt}=${ys}$.`, R`$\frac{dz}{dt}=${p}\cdot${xs}+${f.par(q)}\cdot${f.par(ys)}=${p * xs + q * ys}$.`],
          };
        },
        (r) => {
          const s = r.int(1, 3), t = r.nz(-2, 2), a = r.nz(-3, 3), b = r.nz(-3, 3), p = r.nz(-5, 5), q = r.nz(-5, 5), x0 = s * s + a * t, y0 = s * t * b;
          return {
            lv: 2, q: R`$w=f(x,y)$, $x=s^2${st(a, "t")}$, $y=${f.co(b)}st$. At $(s,t)=(${s},${t})$ we have $f_x=${p}$, $f_y=${q}$. Find $\dfrac{\partial w}{\partial s}$ and $\dfrac{\partial w}{\partial t}$ there.`, a: [p * 2 * s + q * b * t, p * a + q * b * s], labels: ["w_s", "w_t"],
            v: ((g) => [num.d((u) => g(u, t), s), num.d((u) => g(s, u), t)])((u, w) => { const X = u * u + a * w - x0, Y = b * u * w - y0; return p * X + q * Y + X * Y + X * X; }),
            hint: R`$w_s=f_xx_s+f_yy_s$, and similarly for $t$.`,
            why: [R`$x_s=2s=${2 * s}$, $x_t=${a}$, $y_s=${f.co(b)}t=${b * t}$, $y_t=${f.co(b)}s=${b * s}$.`, R`$w_s=${p}\cdot${2 * s}+${f.par(q)}\cdot${f.par(b * t)}=${p * 2 * s + q * b * t}$.`, R`$w_t=${p}\cdot${f.par(a)}+${f.par(q)}\cdot${f.par(b * s)}=${p * a + q * b * s}$.`],
          };
        },
        (r) => {
          let x, y, z, a, b, Fz;
          do { x = r.nz(-2, 3); y = r.nz(-2, 3); z = r.nz(-2, 2); a = r.int(1, 3); b = r.int(1, 3); Fz = 3 * z * z + b * y; } while (Fz === 0);
          const c = z ** 3 + a * x * x * y + b * y * z, Fx = 2 * a * x * y, Fy = a * x * x + b * z;
          return {
            lv: 2, q: R`$z^3+${f.co(a)}x^2y+${f.co(b)}yz=${c}$ defines $z$ as a function of $x,y$ near $(${x},${y},${z})$. Find $\dfrac{\partial z}{\partial x}$ and $\dfrac{\partial z}{\partial y}$ there.`, a: [f.fr(-Fx, Fz), f.fr(-Fy, Fz)], labels: ["z_x", "z_y"],
            v: (() => { const Z = (X, Y) => { let w = z; for (let i = 0; i < 60; i++) w -= (w ** 3 + a * X * X * Y + b * Y * w - c) / (3 * w * w + b * Y); return w; }; return [num.d((t) => Z(t, y), x, 1e-4), num.d((t) => Z(x, t), y, 1e-4)]; })(),
            hint: R`$z_x=-\frac{F_x}{F_z}$ and $z_y=-\frac{F_y}{F_z}$.`,
            why: [R`$F_x=${2 * a}xy=${Fx}$, $\;F_y=${f.co(a)}x^2+${f.co(b)}z=${Fy}$, $\;F_z=3z^2+${f.co(b)}y=${Fz}$ at the point.`, R`$z_x=-\frac{${Fx}}{${Fz}}=${f.frac(-Fx, Fz)}$.`, R`$z_y=-\frac{${Fy}}{${Fz}}=${f.frac(-Fy, Fz)}$.`],
          };
        },
        (r) => {
          const s1 = r.pick([1, -1]), s2 = r.pick([1, -1]), m = r.pick([0.5, 0.8, 1.2]), g = (x, y) => s1 * (x + 0.15 * x * x) + s2 * m * y, L = [-3, -2, -1, 0, 1, 2, 3], P = r.pick([[0.6, -0.4], [-0.5, 0.7], [0.3, 1.1]]);
          const at = (c) => { const x = 2.15; return [x, (c - s1 * (x + 0.15 * x * x)) / (m * s2)]; };
          const labs = L.map((c) => [...at(c), c]).filter((q) => q[1] > -2.2 && q[1] < 2.3).concat(L.map((c) => { const x = -1.9; return [x, (c - s1 * (x + 0.15 * x * x)) / (m * s2), c]; }).filter((q) => q[1] > -2.2 && q[1] < 2.3));
          return {
            lv: 2, q: R`Level curves of $f$ are shown with their heights. What are the signs of $f_x$ and $f_y$ at $P$?`,
            fig: fig.contour({ x: [-2.4, 2.4], y: [-2.5, 2.5], w: 300, h: 250, nonum: true, f: g, levels: L, pts: [[...P, "P"]], labels: labs.map((q) => [q[0], q[1], q[2], { c: 1, size: 13 }]) }),
            mc: [[s1, s2], [-s1, s2], [s1, -s2], [-s1, -s2]].map(([a, b]) => R`$f_x${a > 0 ? ">" : "<"}0,\;f_y${b > 0 ? ">" : "<"}0$`), v: Math.sign(dx(g, ...P)) === s1 && Math.sign(dy(g, ...P)) === s2,
            hint: R`Move right from $P$. Do the heights go up or down? Then move up.`,
            why: [R`Moving right (increasing $x$) from $P$ you cross curves of ${s1 > 0 ? "greater" : "smaller"} height, so $f_x${s1 > 0 ? ">" : "<"}0$.`, R`Moving up (increasing $y$) the heights ${s2 > 0 ? "increase" : "decrease"}, so $f_y${s2 > 0 ? ">" : "<"}0$.`],
          };
        },
        (r) => {
          const k = r.int(2, 4), P = [[`e^(${k}x)*sin(${k}y)`, true], [`ln(x^2+y^2)`, true], [`x^3-3x*y^2`, true], [`x^2-y^2+${k}x*y`, true], [`arctan(y/x)`, true], [`e^(${k}x)*cos(${k + 1}y)`, false], [`x^2+y^2`, false], [`sin(x)*sin(y)`, false], [`x^3+3x*y^2`, false], [`sqrt(x^2+y^2)`, false]];
          const s = [...r.sample(P.slice(0, 5), 2), ...r.sample(P.slice(5), 2)], lap = (e) => { const g = (x, y) => V(e, { x, y }); return num.d((x) => dx(g, x, 0.8), 0.9, 1e-2) + num.d((y) => dy(g, 0.9, y), 0.8, 1e-2); };
          const val = { [P[5][0]]: T(`${k * k - (k + 1) ** 2}*e^(${k}x)*cos(${k + 1}y)`), "x^2+y^2": "4", "sin(x)*sin(y)": R`-2\sin x\sin y`, "x^3+3x*y^2": "12x", "sqrt(x^2+y^2)": R`\frac{1}{\sqrt{x^2+y^2}}` };
          return {
            lv: 2, q: R`Which functions satisfy Laplace's equation $f_{xx}+f_{yy}=0$ where they are defined?`, multi: s.map((x) => [`$${T(x[0])}$`, x[1]]), v: s.every((x) => near(lap(x[0]), 0, 1e-4) === x[1]),
            hint: R`Compute $f_{xx}$ and $f_{yy}$ for each and add.`,
            why: s.map((x) => (x[1] ? R`$${T(x[0])}$: $f_{yy}=-f_{xx}$, so the sum is $0$.` : R`$${T(x[0])}$: $f_{xx}+f_{yy}=${val[x[0]]}$, not $0$.`)),
          };
        },
        {
          lv: 3, q: R`Which statements about $f(x,y)$ at a point are always true?`,
          multi: [[R`If $f$ is differentiable there, then $f$ is continuous there`, true], [R`If $f_x$ and $f_y$ exist there, then $f$ is continuous there`, false], [R`If $f_x$ and $f_y$ are continuous near the point, then $f$ is differentiable there`, true], [R`If $f$ has the same limit along every line through the point, the limit exists`, false]],
          hint: R`Think about $\frac{xy}{x^2+y^2}$ (with value $0$ at the origin) and about $\frac{x^2y}{x^4+y^2}$.`,
          why: [R`Differentiable means well approximated by a plane, which forces continuity. Continuous partials are a sufficient condition for it.`, R`$\frac{xy}{x^2+y^2}$ with $f(0,0)=0$ is $0$ on both axes, so both partials exist at the origin, yet it has no limit there.`, R`$\frac{x^2y}{x^4+y^2}\to0$ along every line, but equals $\frac12$ on $y=x^2$.`],
        },
      ],
    },

    gradient: {
      guide: {
        ideas: [
          R`$\nabla f=\langle f_x,f_y\rangle$ (or with $f_z$). **Directional derivative** along a **unit** vector $\mathbf u$: $D_{\mathbf u}f=\nabla f\cdot\mathbf u$.`,
          R`$\nabla f$ points in the direction of steepest increase, and the rate there is $|\nabla f|$. Steepest decrease is $-\nabla f$.`,
          R`$\nabla f$ is perpendicular to level curves and level surfaces.`,
          R`**Tangent plane** to $z=f(x,y)$: $z=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)$. The right side is also the linear approximation of $f$.`,
          R`Tangent plane to $F(x,y,z)=k$ at $P$: $\nabla F(P)\cdot(\mathbf r-P)=0$.`,
        ],
        approach: [
          R`Compute the gradient at the point. Then everything is a dot product.`,
          R`Divide a direction by its length before using it.`,
          R`For a surface, decide whether you have a graph $z=f$ or a level set $F=k$, and use the matching formula.`,
          R`To draw $\nabla f$ on a contour plot: perpendicular to the curve, toward greater heights, longer where curves are closer.`,
        ],
        ex: {
          q: R`$f=x^2y$. Find the rate of change at $(1,2)$ toward $(4,6)$.`,
          s: [R`$\nabla f=\langle2xy,x^2\rangle=\langle4,1\rangle$ at $(1,2)$.`, R`Direction: $\langle3,4\rangle$, length $5$, so $\mathbf u=\langle\frac35,\frac45\rangle$.`, R`$D_{\mathbf u}f=\frac{12}5+\frac45$.`],
          a: R`$\frac{16}5$`,
        },
        traps: [
          R`Forgetting to normalize the direction vector.`,
          R`"Toward the point $Q$" means the direction $Q-P$, not $Q$.`,
          R`$\nabla f$ for $f(x,y)$ lives in the $xy$-plane. It's normal to the level curve, not to the graph.`,
        ],
        fig: fig.contour({ x: [-3.2, 3.2], y: [-2.4, 2.6], equal: true, f: (x, y) => x * x + 2 * y * y, levels: [1, 3, 6, 10], hi: 2, segs: [[1.15, 1.53, 1.47, 2.38, { c: 2, arrow: true, w: 2.6 }], [-0.4, 2.12, 2.7, 0.95, { c: 3, dash: true, w: 1.6 }]], pts: [[1.15, 1.53, "P", { dx: -10, dy: 12 }]] }),
        figcap: R`$\nabla f$ at $P$ is perpendicular to the level curve through $P$ and points uphill.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-3, 4), b = r.nz(-3, 4), c = r.nz(-3, 3), x = r.nz(-2, 3), y = r.nz(-2, 3), [u, w, h] = r.pick([[3, 4, 5], [4, -3, 5], [-3, 4, 5], [5, 12, 13], [-4, -3, 5], [12, -5, 13]]), F = `${a}x^2+${b}x*y+${c}y^2`, gx = 2 * a * x + b * y, gy = b * x + 2 * c * y, n = gx * u + gy * w;
          return {
            q: R`Find the directional derivative of $f=${T(F)}$ at $(${x},${y})$ in the direction of $\langle ${u},${w}\rangle$.`, a: f.fr(n, h), v: num.d((t) => V(F, { x: x + (t * u) / h, y: y + (t * w) / h }), 0),
            hint: R`$\nabla f\cdot\mathbf u$ with a **unit** vector $\mathbf u$.`,
            why: [R`$\nabla f=\langle ${T(`${2 * a}x+${b}y`)},\;${T(`${b}x+${2 * c}y`)}\rangle=${ang([gx, gy])}$ at the point.`, R`The direction has length $${h}$, so $\mathbf u=\frac1{${h}}\langle ${u},${w}\rangle$.`, R`$\frac{${f.par(gx)}\cdot${f.par(u)}+${f.par(gy)}\cdot${f.par(w)}}{${h}}=${f.frac(n, h)}$.`],
          };
        },
        (r) => {
          let a, b, x, y, g, L;
          do { a = r.int(1, 4); b = r.nz(-4, 4); x = r.nz(-3, 3); y = r.nz(-3, 3); g = [2 * a * x * y, a * x * x + 2 * b * y]; L = len(g); } while (Math.abs(L - Math.round(L)) > 1e-9 || g[0] * g[1] === 0);
          const F = `${a}x^2*y+${b}y^2`;
          return {
            q: R`The temperature is $T(x,y)=${T(F)}$. At $(${x},${y})$, find $\nabla T$ and the greatest possible rate of increase.`, a: [...g, Math.round(L)], labels: ["T_x", "T_y", R`\text{max rate}`], v: (() => { let m = -1e9; const G = (X, Y) => V(F, { x: X, y: Y }), p = dx(G, x, y), q = dy(G, x, y); for (let i = 0; i < 20000; i++) { const t = (i * Math.PI) / 10000; m = Math.max(m, p * Math.cos(t) + q * Math.sin(t)); } return [p, q, m]; })(),
            hint: R`The greatest rate is $|\nabla T|$.`,
            why: [R`$\nabla T=\langle ${2 * a}xy,\;${f.co(a)}x^2${st(2 * b, "y")}\rangle=${ang(g)}$ at the point.`, R`$D_{\mathbf u}T=|\nabla T|\cos\theta$ is largest when $\mathbf u$ points along $\nabla T$.`, R`$|\nabla T|=\sqrt{${g[0] ** 2}+${g[1] ** 2}}=${Math.round(L)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 3), b = r.nz(-3, 3), x = r.nz(-2, 3), y = r.nz(-2, 3), z = r.bool(), F = z ? `${a}x^2+${b}y^2` : `${a}x^2*y+${b}y`, g = (X, Y) => V(F, { x: X, y: Y }), z0 = g(x, y), p = z ? 2 * a * x : 2 * a * x * y, q = z ? 2 * b * y : a * x * x + b, A = `${p}x+${q}y+${z0 - p * x - q * y}`;
          return {
            q: R`Find the tangent plane to $z=${T(F)}$ at the point where $(x,y)=(${x},${y})$. Give $z$ in terms of $x$ and $y$.`, a: A, v: near(V(A, { x, y }), z0) && near(V(A, { x: x + 1, y }) - z0, dx(g, x, y)) && near(V(A, { x, y: y + 1 }) - z0, dy(g, x, y)),
            hint: R`$z=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)$.`,
            why: [R`$f(${x},${y})=${z0}$.`, R`$f_x=${z ? T(`${2 * a}x`) : T(`${2 * a}x*y`)}=${p}$ and $f_y=${z ? T(`${2 * b}y`) : T(`${a}x^2+${b}`)}=${q}$ there.`, R`$z=${z0}${f.sg(p)}(${f.poly([1, -x])})${f.sg(q)}(${f.poly([1, -y], "y")})=${T(A)}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10]]), h = r.pick([-2, -1, 1, 2, 3]), k = r.pick([-3, -2, -1, 1, 2]), n = c * c * 10 + (a * h + b * k), ap = n / (10 * c);
          return {
            q: R`Use the linear approximation of $f(x,y)=\sqrt{x^2+y^2}$ at $(${a},${b})$ to estimate $\sqrt{${f.num(a + h / 10)}^2+${f.num(b + k / 10)}^2}$.`, a: f.fr(n, 10 * c), v: c + (dx((x, y) => Math.hypot(x, y), a, b) * h) / 10 + (dy((x, y) => Math.hypot(x, y), a, b) * k) / 10,
            hint: R`$f_x=\frac x{\sqrt{x^2+y^2}}$ and $f_y=\frac y{\sqrt{x^2+y^2}}$.`,
            why: [R`$f(${a},${b})=${c}$, $f_x=\frac{${a}}{${c}}$, $f_y=\frac{${b}}{${c}}$.`, R`$L=${c}+\frac{${a}}{${c}}(${h / 10})+\frac{${b}}{${c}}(${k / 10})$.`, R`$=${f.frac(n, 10 * c)}\approx${f.num(ap)}$. The true value is $${f.num(Math.hypot(a + h / 10, b + k / 10))}$.`],
          };
        },
        (r) => {
          const c = [r.int(1, 3), r.int(1, 3), r.int(1, 3)], P = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)], k = dot(c, P.map((x) => x * x)), g = P.map((x, i) => c[i] * x), G = f.gcd(f.gcd(g[0], g[1]), g[2]) * Math.sign(g[0]), n = g.map((x) => x / G), d = k / G;
          return {
            lv: 2, q: R`The tangent plane to $${f.lc(c, ["x^2", "y^2", "z^2"])}=${k}$ at $(${P})$ can be written $${f.co(n[0])}x+by+cz=d$. Find $b,c,d$.`, a: [n[1], n[2], d], labels: ["b", "c", "d"],
            v: near(dot(n, P), d) && [0, 1].every((i) => { const j = 1 - i, D = [0, 0, 0]; D[i] = n[2]; D[2] = -n[i]; D[j] = 0; return near(num.d((t) => dot(c, P.map((x, m) => (x + t * D[m]) ** 2)), 0), 0); }),
            hint: R`$\nabla F$ at the point is the normal.`,
            why: [R`$\nabla F=\langle ${2 * c[0]}x,${2 * c[1]}y,${2 * c[2]}z\rangle=${ang(g.map((x) => 2 * x))}$ at the point.`, R`Any multiple works as a normal: use $${ang(n)}$.`, R`Plug in the point: $d=${n.map((x, i) => `${f.par(x)}\\cdot${f.par(P[i])}`).join("+")}=${d}$.`],
          };
        },
        (r) => {
          const b = r.pick([2, 3]), up = r.bool(), s = up ? 1 : -1, t = r.pick([0.6, 0.9, 2.2, 2.5, 4, 5.4]), Rr = 2, P = [Rr * Math.cos(t), (Rr * Math.sin(t)) / Math.sqrt(b)], g = [2 * P[0], 2 * b * P[1]], L = len(g), u = g.map((x) => (s * 1.1 * x) / L), w = [-u[1], u[0]], D = [["A", u], ["B", u.map((x) => -x)], ["C", w], ["D", w.map((x) => -x)]], names = r.shuffle(["A", "B", "C", "D"]), ar = D.map((d, i) => [names[i], d[1]]);
          const hs = [0.6, 1.9, 4, 7], hl = up ? [1, 2, 3, 4] : [4, 3, 2, 1];
          return {
            q: R`Level curves of $f$ with their heights. Which arrow at $P$ could be $\nabla f$?`,
            fig: fig.contour({ x: [-3.4, 3.4], y: [-2.8, 2.8], w: 320, h: 270, nonum: true, f: (x, y) => x * x + b * y * y, levels: hs, segs: ar.map(([n, d]) => [...P, P[0] + d[0], P[1] + d[1], { c: 2, arrow: true, w: 2.4 }]), labels: [...ar.map(([n, d]) => [P[0] + 1.28 * d[0], P[1] + 1.28 * d[1], n, { c: 2 }]), ...hs.map((h, i) => [-Math.sqrt(h) + (t > 2 && t < 3.6 ? 2 * Math.sqrt(h) : 0), 0, hl[i], { c: 1 }])], pts: [[...P, "", { c: 0 }]] }),
            mc: ["A", "B", "C", "D"], keep: true, ans: "ABCD".indexOf(names[0]), v: Math.abs(dot(u, [-g[1], g[0]])) < 1e-9 && s * dot(u, g) > 0,
            hint: R`It must be perpendicular to the level curve. Which way do the heights increase?`,
            why: [R`${names[2]} and ${names[3]} are tangent to the level curve. $f$ doesn't change in those directions, so they can't be $\nabla f$.`, R`The heights increase ${up ? "outward" : "inward"}, so the gradient is arrow ${names[0]}. Arrow ${names[1]} is $-\nabla f$, the direction of steepest decrease.`],
          };
        },
        (r) => {
          const p = r.nz(-6, 6), q = r.nz(-6, 6), n1 = 3 * p + 4 * q, n2 = p + q;
          return {
            lv: 3, q: R`At a point $P$, $f$ is differentiable. Its directional derivative is $${f.frac(n1, 5)}$ toward $\langle3,4\rangle$ and $${n2 === 0 ? "0" : `\\frac{${n2}}{\\sqrt2}`}$ toward $\langle1,1\rangle$. Find $\nabla f(P)$.`, a: [p, q], labels: ["f_x", "f_y"], v: near((3 * p + 4 * q) / 5, n1 / 5) && near(p + q, n2),
            hint: R`Each directional derivative is one linear equation in $f_x,f_y$.`,
            why: [R`$\frac{3f_x+4f_y}5=${f.frac(n1, 5)}$ gives $3f_x+4f_y=${n1}$.`, R`$\frac{f_x+f_y}{\sqrt2}=\frac{${n2}}{\sqrt2}$ gives $f_x+f_y=${n2}$.`, R`Subtract three times the second: $f_y=${n1}-3\cdot${f.par(n2)}=${q}$, then $f_x=${p}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 4), x0 = r.int(1, 3), c = r.int(1, 4), y0 = c * x0 ** k, A = `${c}x^${k}`;
          return {
            lv: 3, q: R`A heat-seeking bug is at $(${x0},${y0})$ on a plate with temperature $T=100-x^2-${k}y^2$. It always crawls in the direction of greatest increase of $T$. Find its path as $y$ in terms of $x$.`, a: A, v: near(V(A, { x: x0 }), y0) && [0.5, 0.8].every((x) => near(num.d((t) => V(A, { x: t }), x), (2 * k * V(A, { x })) / (2 * x))),
            hint: R`The path follows $\nabla T$, so $\frac{dy}{dx}=\frac{T_y}{T_x}$.`,
            why: [R`$\nabla T=\langle-2x,-${2 * k}y\rangle$, so $\frac{dy}{dx}=\frac{-${2 * k}y}{-2x}=\frac{${k}y}x$.`, R`Separate: $\ln y=${k}\ln x+C$, so $y=cx^{${k}}$.`, R`At $(${x0},${y0})$: $c=${c}$. So $y=${T(A)}$, heading in to the hottest point $(0,0)$.`],
            whyfig: fig.contour({ x: [-0.3, x0 + 0.8], y: [-0.1 * y0, 1.25 * y0], f: (x, y) => x * x + k * y * y, levels: [0.1, 0.25, 0.5, 0.75, 1].map((q) => q * (x0 * x0 + k * y0 * y0)), fns: [{ f: (x) => c * x ** k, from: 0, to: x0, c: 2 }], pts: [[x0, y0]] }),
          };
        },
      ],
    },

    optim: {
      guide: {
        ideas: [
          R`Interior extrema of $f(x,y)$ occur where $\nabla f=\mathbf0$ (or doesn't exist).`,
          R`**Second derivative test** with $D=f_{xx}f_{yy}-f_{xy}^2$: $D>0,f_{xx}>0$ is a min; $D>0,f_{xx}<0$ a max; $D<0$ a saddle; $D=0$ says nothing.`,
          R`A continuous $f$ on a closed bounded region has an absolute max and min, inside at critical points or on the boundary.`,
          R`**Lagrange:** at an extremum of $f$ subject to $g=c$ (with $\nabla g\ne\mathbf0$), $\nabla f=\lambda\nabla g$. The level curve of $f$ is tangent to the constraint.`,
        ],
        approach: [
          R`Solve $f_x=0$ and $f_y=0$ together. Factor rather than divide, so you don't lose solutions.`,
          R`Compute $D$ at each critical point separately.`,
          R`On a region: list interior critical points, then treat the boundary as a one-variable problem (or use Lagrange). Compare values.`,
          R`Lagrange: write $\nabla f=\lambda\nabla g$ plus the constraint, eliminate $\lambda$, and compare $f$ at all the points found.`,
        ],
        ex: {
          q: R`Find the largest value of $xy$ on $x^2+4y^2=8$.`,
          s: [R`$y=2\lambda x$ and $x=8\lambda y$.`, R`Divide: $\frac yx=\frac{x}{4y}$, so $x^2=4y^2$.`, R`Constraint: $2x^2=8$, $x=\pm2$, $y=\pm1$. The same signs give $xy=2$.`],
          a: R`$2$`,
        },
        traps: [
          R`$f_{xx}>0$ alone doesn't make a minimum. Check $D$ first.`,
          R`Dividing by a variable in $\nabla f=\lambda\nabla g$ loses the solutions where it's $0$.`,
          R`On a closed region, a local max inside can still lose to a boundary point.`,
        ],
        fig: fig.contour({ x: [-3.4, 3.4], y: [-2.4, 2.4], f: (x, y) => x * y, levels: [-3, -2, -1, 1, 2, 3], par: [{ x: (t) => Math.sqrt(8) * Math.cos(t), y: (t) => Math.SQRT2 * Math.sin(t), t: [0, 6.2832], c: 2 }], pts: [[2, 1, "", { c: 3 }], [-2, -1, "", { c: 3 }]] }),
        figcap: R`On the ellipse, $xy$ is largest where a level curve of $xy$ just touches it.`,
      },
      qs: [
        (r) => {
          let a, b, c, p, q, D;
          do { a = r.nz(-3, 3); c = r.nz(-3, 3); b = r.nz(-5, 5); D = 4 * a * c - b * b; p = r.int(-3, 3); q = r.int(-3, 3); } while (D === 0 || (p === 0 && q === 0));
          const d = -(2 * a * p + b * q), e = -(b * p + 2 * c * q), F = `${a}x^2+${b}x*y+${c}y^2+${d}x+${e}y`, kind = D < 0 ? "saddle point" : a > 0 ? "local minimum" : "local maximum", o = ["Local minimum", "Local maximum", "Saddle point"];
          return {
            q: R`Find the critical point of $f=${T(F)}$ and the value of $D=f_{xx}f_{yy}-f_{xy}^2$ there.`, a: [p, q, D], labels: ["x", "y", "D"],
            v: near(dx((x, y) => V(F, { x, y }), p, q), 0) && near(dy((x, y) => V(F, { x, y }), p, q), 0) && (() => { const g = (x, y) => V(F, { x, y }); let lo = 1e9, hi = -1e9; for (let i = 0; i < 720; i++) { const z = g(p + Math.cos(i / 100), q + Math.sin(i / 100)) - g(p, q); lo = Math.min(lo, z); hi = Math.max(hi, z); } return (lo < 0 && hi > 0) === D < 0; })(),
            hint: R`$f_x=0$ and $f_y=0$ are two linear equations.`,
            why: [R`$f_x=${T(`${2 * a}x+${b}y+${d}`)}=0$ and $f_y=${T(`${b}x+${2 * c}y+${e}`)}=0$ give $(${p},${q})$.`, R`$f_{xx}=${2 * a}$, $f_{yy}=${2 * c}$, $f_{xy}=${b}$, so $D=${f.par(2 * a)}\cdot${f.par(2 * c)}-${f.par(b)}^2=${D}$.`, R`$D${D > 0 ? ">" : "<"}0$${D > 0 ? R` and $f_{xx}${a > 0 ? ">" : "<"}0$` : ""}: a ${kind}.`],
          };
        },
        (r) => {
          const a = r.int(1, 5) * r.pick([1, -1]), s = a > 0;
          return {
            lv: 2, q: R`$f(x,y)=x^3+y^3${st(-3 * a, "xy")}$ has two critical points. What are they?`,
            mc: [R`Saddle at $(0,0)$, local ${s ? "min" : "max"} at $(${a},${a})$`, R`Local ${s ? "min" : "max"} at $(0,0)$, saddle at $(${a},${a})$`, R`Saddle at $(0,0)$, local ${s ? "max" : "min"} at $(${a},${a})$`, R`Saddles at both $(0,0)$ and $(${a},${a})$`],
            v: (() => { const g = (x, y) => x ** 3 + y ** 3 - 3 * a * x * y; return near(dx(g, a, a), 0) && near(dy(g, a, a), 0) && [...Array(63).keys()].every((i) => Math.sign(g(a + 0.1 * Math.cos(i / 10), a + 0.1 * Math.sin(i / 10)) - g(a, a)) === (s ? 1 : -1)); })(),
            hint: R`$f_x=3x^2${st(-3 * a, "y")}$ and $f_y=3y^2${st(-3 * a, "x")}$.`,
            why: [R`$x^2=${f.co(a)}y$ and $y^2=${f.co(a)}x$ give $x=0$ or $x=${a}$: the points $(0,0)$ and $(${a},${a})$.`, R`$D=36xy-${9 * a * a}$. At $(0,0)$, $D=-${9 * a * a}<0$: saddle.`, R`At $(${a},${a})$, $D=${27 * a * a}>0$ and $f_{xx}=6x=${6 * a}${s ? ">" : "<"}0$: local ${s ? "minimum" : "maximum"}.`],
          };
        },
        (r) => {
          const [a0, b0, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [1, 1, 0], [6, 8, 10]]), k = r.int(1, 4), a = a0, b = b0 * r.pick([1, -1]), z = c === 0, rr = z ? 2 * k * k : k * k, M = z ? 2 * k : c * k;
          return {
            q: R`Find the maximum and minimum of $f=${f.lc([a, b], ["x", "y"])}$ on the circle $x^2+y^2=${rr}$.`, a: [M, -M], labels: [R`\max`, R`\min`], v: (() => { let m = -1e9; for (let i = 0; i < 63000; i++) m = Math.max(m, Math.sqrt(rr) * (a * Math.cos(i / 10000) + b * Math.sin(i / 10000))); return [m, -m]; })(),
            fig: (() => { const q = Math.sqrt(rr), n = Math.hypot(a, b), P = [(q * a) / n, (q * b) / n], t = [-b / n, a / n]; const ln = (s) => [s * P[0] - 2.4 * q * t[0], s * P[1] - 2.4 * q * t[1], s * P[0] + 2.4 * q * t[0], s * P[1] + 2.4 * q * t[1], { c: 1, w: 1.5 }]; return fig.plot({ x: [-1.7 * q, 1.7 * q], y: [-1.4 * q, 1.4 * q], equal: true, w: 250, par: [{ x: (u) => q * Math.cos(u), y: (u) => q * Math.sin(u), t: [0, 6.2832], c: 2 }], segs: [-1, -0.5, 0, 0.5, 1].map(ln) }); })(),
            hint: R`$\nabla f=\lambda\nabla g$ says $\langle ${a},${b}\rangle$ is parallel to $\langle x,y\rangle$.`,
            why: [R`$${a}=2\lambda x$, $${b}=2\lambda y$, so $(x,y)=t\langle ${a},${b}\rangle$.`, R`Constraint: $t^2(${a * a + b * b})=${rr}$, so $t=\pm${f.frac(M, a * a + b * b)}$.`, R`$f=t(${a}^2+${f.par(b)}^2)=\pm${M}$. The extremes are where a level line of $f$ touches the circle.`],
          };
        },
        (r) => {
          const p = r.int(1, 3), q = r.int(1, 3), a = r.int(1, 3), b = r.int(1, 3), k = r.int(1, 2), x = p * b * k, y = q * a * k, c = a * x + b * y, M = x ** p * y ** q;
          return {
            lv: 2, q: R`Maximize $${T(`x^${p}*y^${q}`)}$ subject to $${f.lc([a, b], ["x", "y"])}=${c}$ with $x,y>0$. Give the point.`, a: [x, y], labels: ["x", "y"], v: (() => { const g = (u) => u ** p * ((c - a * u) / b) ** q; return g(x) > g(x + 0.01) && g(x) > g(x - 0.01) && near(num.d(g, x), 0, 1e-4); })(),
            hint: R`Write both equations of $\nabla f=\lambda\nabla g$ and divide one by the other.`,
            why: [R`$${T(`${p}x^(${p - 1})*y^${q}`).replace("x^{0}", "")}=${f.co(a)}\lambda$ and $${T(`${q}x^${p}*y^(${q - 1})`).replace("y^{0}", "")}=${f.co(b)}\lambda$.`, R`Divide: $\frac{${f.co(p)}y}{${f.co(q)}x}=\frac{${a}}{${b}}$, so $y=${q * a === p * b ? "" : f.frac(q * a, p * b)}x$.`, R`Put it into the constraint: $x=${x}$, $y=${y}$. On the ends of the segment the product is $0$, so this is the maximum, with value $${M}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 4), m = r.int(1, 3), a = m * (k - 1), Rr = a + r.int(1, 2), M = k * Rr * Rr + m * m * (k - 1), g = (x, y) => x * x + k * y * y - 2 * a * x;
          return {
            lv: 3, q: R`Find the absolute maximum and minimum of $f=x^2+${k}y^2-${2 * a}x$ on the disk $x^2+y^2\le${Rr * Rr}$.`, a: [M, -a * a], labels: [R`\max`, R`\min`],
            v: (() => { let A = -1e9, B = 1e9; for (let i = 0; i < 6284; i++) for (const s of [1]) { const z = g(Rr * s * Math.cos(i / 1000), Rr * s * Math.sin(i / 1000)); A = Math.max(A, z); B = Math.min(B, z); } for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) { const x = (i * Rr) / 40, y = (j * Rr) / 40; if (x * x + y * y <= Rr * Rr) { const z = g(x, y); A = Math.max(A, z); B = Math.min(B, z); } } return near(A, M, 1e-4) && B >= -a * a - 1e-9 && near(g(a, 0), -a * a); })(),
            hint: R`Check the interior critical point. On the circle, replace $y^2$ by $${Rr * Rr}-x^2$.`,
            why: [R`Inside: $f_x=2x-${2 * a}=0$, $f_y=${2 * k}y=0$ at $(${a},0)$, where $f=-${a * a}$.`, R`On the circle: $f=${k * Rr * Rr}-${f.co(k - 1)}x^2-${2 * a}x$, with derivative $0$ at $x=-${m}$, giving $${k * Rr * Rr}-${(k - 1) * m * m}+${2 * a * m}=${M}$.`, R`At the ends $x=\pm${Rr}$ ($y=0$) the values are $${g(Rr, 0)}$ and $${g(-Rr, 0)}$.`, R`Compare: max $${M}$, min $-${a * a}$.`],
          };
        },
        (r) => {
          const n = r.shuffle(r.pick([[1, 2, 2], [1, 1, 1], [2, 3, 1], [1, 1, 2], [2, 2, 1]])).map((x) => x * r.pick([1, 1, -1])), m = r.nz(-3, 3), N = dot(n, n), d = m * N, P = n.map((x) => m * x);
          return {
            lv: 2, q: R`Find the point of the plane $${planeL(n)}=${d}$ closest to the origin.`, a: P, labels: ["x", "y", "z"], v: near(dot(n, P), d) && len(cross(n, P)) < 1e-9,
            hint: R`Minimize $x^2+y^2+z^2$ with Lagrange multipliers.`,
            why: [R`$\langle2x,2y,2z\rangle=\lambda${ang(n)}$, so $(x,y,z)=t${ang(n)}$: the point lies along the normal.`, R`Constraint: $${N}t=${d}$, so $t=${m}$.`, R`The point is $(${P.join(",")})$, at distance $${f.root(N * m * m)}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 5), V0 = 4 * k ** 3;
          return {
            lv: 2, q: R`An open-topped rectangular tank must hold ${V0} m$^3$. Find the dimensions ($x\le y$ for the base, height $z$) that use the least sheet metal.`, a: [2 * k, 2 * k, k], labels: ["x", "y", "z"],
            v: ((S) => { const s = S(2 * k, 2 * k); for (let i = 0; i < 63; i++) if (S(2 * k + 0.05 * Math.cos(i / 10), 2 * k + 0.05 * Math.sin(i / 10)) < s) return false; return true; })((x, y) => x * y + (2 * V0) / y + (2 * V0) / x),
            hint: R`Minimize $S=xy+2xz+2yz$ with $xyz=${V0}$.`,
            why: [R`Substitute $z=\frac{${V0}}{xy}$: $S=xy+\frac{${2 * V0}}y+\frac{${2 * V0}}x$.`, R`$S_x=y-\frac{${2 * V0}}{x^2}=0$ and $S_y=x-\frac{${2 * V0}}{y^2}=0$, so $x^2y=xy^2$ and $x=y$.`, R`$x^3=${2 * V0}$, $x=y=${2 * k}$, and $z=\frac{${V0}}{${4 * k * k}}=${k}$. There $D=2\cdot2-1>0$, so it's a minimum.`],
          };
        },
        (r) => {
          const P = [[`x^4+y^4`, "min", R`$D=0$, but $x^4+y^4>0$ away from the origin.`], [`x^4-y^4`, "saddle", R`$D=0$, but $f>0$ on the $x$-axis and $f<0$ on the $y$-axis.`], [`x^2+6x*y+y^2`, "saddle", R`$D=2\cdot2-36<0$, even though $f_{xx}$ and $f_{yy}$ are both positive. On $y=-x$, $f=-4x^2$.`], [`x^2+x*y+y^2`, "min", R`$D=2\cdot2-1=3>0$ and $f_{xx}=2>0$.`], [`x^2+y^3`, "saddle", R`$D=0$. On the $y$-axis $f=y^3$ takes both signs.`], [`-x^2-y^4`, "max", R`$D=0$, but $-x^2-y^4<0$ away from the origin.`], [`x^2*y^2+y^4+x^4`, "min", R`$D=0$, but every term is nonnegative and they vanish together only at the origin.`], [`x*y-x^2-y^2`, "max", R`$D=(-2)(-2)-1=3>0$ and $f_{xx}=-2<0$.`]];
          const x = r.pick(P), g = (a, b) => V(x[0], { x: a, y: b }), o = { min: 0, max: 1, saddle: 2 };
          return {
            lv: 2, q: R`What does $f=${T(x[0])}$ have at the origin?`, keep: true, ans: o[x[1]], mc: ["A local minimum", "A local maximum", "Neither (a saddle)"],
            v: (() => { let lo = 1e9, hi = -1e9; for (let i = 0; i < 628; i++) { const z = g(0.1 * Math.cos(i / 100), 0.1 * Math.sin(i / 100)); lo = Math.min(lo, z); hi = Math.max(hi, z); } return x[1] === (lo > 0 ? "min" : hi < 0 ? "max" : "saddle"); })(),
            hint: R`Compute $D$. If $D=0$, look at the sign of $f$ along different lines.`, why: [x[2], R`So it's ${{ min: "a local minimum", max: "a local maximum", saddle: "neither" }[x[1]]}.`],
          };
        },
        {
          lv: 3, q: R`Which statements are true for smooth $f,g$ with $\nabla g\ne\mathbf0$ on the curve $g=c$?`,
          multi: [[R`If $f$ restricted to $g=c$ has its maximum at $P$, then $\nabla f(P)$ is parallel to $\nabla g(P)$ (or zero)`, true], [R`Every point where $\nabla f=\lambda\nabla g$ is a max or a min of $f$ on $g=c$`, false], [R`If $M(c)$ is the maximum value (smooth in $c$), then $M'(c)=\lambda$`, true], [R`If $f$ has exactly one critical point on $\R^2$ and it's a local min, it's the absolute min`, false]],
          hint: R`The claim about a single critical point is true in one variable. Is it in two?`,
          why: [R`A constrained maximum satisfies the Lagrange condition. Points satisfying it can also be neither, like inflection points of $f$ along the curve.`, R`$\lambda$ is the rate at which the best value changes when the constraint is relaxed.`, R`The "only critical point" test fails in two variables: $f$ can have one local min and still go to $-\infty$ elsewhere, e.g. $x^2+y^2(1+x)^3$, whose only critical point is $(0,0)$.`],
        },
      ],
    },

    multint: {
      guide: {
        ideas: [
          R`**Fubini:** a double integral of a continuous function is two single integrals, in either order. The inner limits may depend on the outer variable.`,
          R`**Polar:** $dA=r\,dr\,d\theta$. **Cylindrical:** $dV=r\,dz\,dr\,d\theta$. **Spherical:** $dV=\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$, with $\phi$ measured from the $z$-axis.`,
          R`**Change of variables:** $dA=\left|\dfrac{\partial(x,y)}{\partial(u,v)}\right|du\,dv$.`,
          R`$\iint_R1\,dA$ is area, $\iiint_E1\,dV$ is volume. Average value is the integral divided by the area or volume.`,
        ],
        approach: [
          R`Sketch the region. Shoot an arrow in the inner variable's direction: where it enters and leaves are the inner limits. The outer limits are numbers.`,
          R`Stuck inner integral ($e^{x^2}$, $\sin(y^2)$, $\frac{\sin x}x$)? Reverse the order.`,
          R`Circles or $x^2+y^2$: polar or cylindrical. Spheres or cones: spherical.`,
          R`Use symmetry. The integral of an odd function over a symmetric region is $0$.`,
        ],
        ex: {
          q: R`Evaluate $\displaystyle\int_0^1\!\int_y^1e^{x^2}dx\,dy$.`,
          s: [R`$e^{x^2}$ has no elementary antiderivative in $x$. The region is $0\le y\le x\le1$.`, R`Reverse: $\int_0^1\int_0^xe^{x^2}dy\,dx=\int_0^1xe^{x^2}dx$.`, R`$=\frac12e^{x^2}\big|_0^1$.`],
          a: R`$\frac{e-1}2$`,
          fig: fig.plot({ x: [-0.2, 1.4], y: [-0.2, 1.3], h: 180, w: 260, fns: [{ f: (x) => x, label: "y = x", at: 0.45 }], area: [{ f: (x) => x, a: 0, b: 1 }], segs: [[0.7, 0, 0.7, 0.7, { c: 2, arrow: true }]] }),
        },
        traps: [
          R`Leaving out the $r$ in $r\,dr\,d\theta$, or the $\rho^2\sin\phi$.`,
          R`Swapping $dx\,dy$ without changing the limits. Only rectangles allow that.`,
          R`Outer limits containing a variable: something is wrong.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(1, 3), b = r.int(1, 3), p = r.int(1, 4), q = r.nz(-4, 4), A = f.fr(p * a * a * b ** 3 + 3 * q * a * b, 1);
          return {
            q: R`Evaluate $\displaystyle\int_0^{${a}}\!\int_0^{${b}}\left(${6 * p}xy^2${f.sg(3 * q)}\right)dy\,dx$.`, a: A, v: int2((x, y) => 6 * p * x * y * y + 3 * q, 0, a, 0, b),
            hint: R`Integrate in $y$ first, with $x$ held constant.`,
            why: [R`Inner: $\left[${2 * p}xy^3${st(3 * q, "y")}\right]_{y=0}^{${b}}=${2 * p * b ** 3}x${f.sg(3 * q * b)}$.`, R`Outer: $\left[${f.co(p * b ** 3)}x^2${st(3 * q * b, "x")}\right]_0^{${a}}=${p * b ** 3 * a * a}${f.sg(3 * q * a * b)}$.`, R`$=${A}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), b = r.int(1, 3), p = r.int(1, 2), q = r.int(0, 2), g = (x, y) => x ** p * y ** q, n = k ** (q + 1) * b ** (p + q + 2), d = (q + 1) * (p + q + 2);
          return {
            q: R`Let $D$ be the triangle with vertices $(0,0)$, $(${b},0)$, $(${b},${k * b})$. Evaluate $\displaystyle\iint_D${T(`x^${p}${q ? `*y^${q}` : ""}`)}\,dA$.`, a: f.fr(n, d), v: int2(g, 0, b, 0, (x) => k * x),
            fig: fig.plot({ x: [-0.15 * b, 1.3 * b], y: [-0.1 * k * b, 1.15 * k * b], h: 190, w: 280, polys: [{ pts: [[0, 0], [b, 0], [b, k * b]] }] }),
            hint: R`For fixed $x$, $y$ runs from $0$ up to the line $y=${f.co(k)}x$.`,
            why: [R`$\int_0^{${b}}\int_0^{${f.co(k)}x}${T(`x^${p}${q ? `*y^${q}` : ""}`)}\,dy\,dx$.`, R`Inner integral: $${q === 0 ? `${f.co(k)}x^{${p + 1}}` : `${f.frac(k ** (q + 1), q + 1)}x^{${p + q + 1}}`}$.`, R`Outer: $\frac{${k ** (q + 1)}}{${q + 1}}\cdot\frac{${b}^{${p + q + 2}}}{${p + q + 2}}=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 3), z = r.int(0, 2), c = r.int(1, 3);
          const C = [
            [`e^{${f.co(c)}x^2}`, `(e^${c * k * k}-1)/${2 * c}`, (x) => Math.exp(c * x * x), R`\frac1{${2 * c}}e^{${f.co(c)}x^2}`],
            [R`\cos(${f.co(c)}x^2)`, `sin(${c * k * k})/${2 * c}`, (x) => Math.cos(c * x * x), R`\frac1{${2 * c}}\sin(${f.co(c)}x^2)`],
            [R`\frac{1}{1+${f.co(c * c)}x^4}`, `arctan(${c * k * k})/${2 * c}`, (x) => 1 / (1 + c * c * x ** 4), R`\frac1{${2 * c}}\arctan(${f.co(c)}x^2)`],
          ][z];
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^{${k}}\!\int_y^{${k}}${C[0]}\,dx\,dy$.`, a: C[1], v: near(int2((y, x) => C[2](x), 0, k, (y) => y, k, 200), V(C[1]), 1e-5),
            hint: R`You can't do the $x$-integral first. Sketch the region and reverse the order.`,
            why: [R`The region is $0\le y\le x\le${k}$, a triangle.`, R`Reversed: $\int_0^{${k}}\int_0^x${C[0]}\,dy\,dx=\int_0^{${k}}x\cdot ${C[0]}\,dx$. The extra $x$ is what was missing.`, R`An antiderivative is $${C[3]}$, so the value is $${T(C[1])}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 4), z = r.int(0, 2), w = (s) => R`$\displaystyle ${s}$`, i = (a, b, c, d, o) => w(R`\int_{${a}}^{${b}}\!\int_{${c}}^{${d}}f\,${o}`), K = k * k;
          const C = [
            [R`\int_0^{${K}}\!\int_{\sqrt x}^{${k}}f\,dy\,dx`, [i(0, k, 0, "y^2", "dx\\,dy"), i(0, k, "y^2", K, "dx\\,dy"), i("\\sqrt x", k, 0, K, "dx\\,dy"), i(0, K, 0, "y^2", "dx\\,dy")], R`The region lies above $y=\sqrt x$ and below $y=${k}$, with $x$ starting at $0$.`, R`For fixed $y$ in $[0,${k}]$, $x$ goes from $0$ to the curve $x=y^2$.`],
            [R`\int_0^{${k}}\!\int_{x^2}^{${f.co(k)}x}f\,dy\,dx`, [i(0, K, `y/${k}`, "\\sqrt y", "dx\\,dy"), i(0, K, "\\sqrt y", `y/${k}`, "dx\\,dy"), i(0, k, `y/${k}`, "\\sqrt y", "dx\\,dy"), i("x^2", `${k}x`, 0, k, "dx\\,dy")], R`The region lies between the parabola $y=x^2$ and the line $y=${k}x$, from $(0,0)$ to $(${k},${K})$.`, R`For fixed $y$ in $[0,${K}]$, $x$ enters at the line, $x=\frac y{${k}}$, and leaves at the parabola, $x=\sqrt y$.`],
            [R`\int_1^{e^{${k}}}\!\int_0^{\ln x}f\,dy\,dx`, [i(0, k, "e^y", `e^{${k}}`, "dx\\,dy"), i(0, k, 1, "e^y", "dx\\,dy"), i(0, k, 0, "e^y", "dx\\,dy"), i(0, `e^{${k}}`, "e^y", k, "dx\\,dy")], R`The region lies under $y=\ln x$ from $x=1$ to $x=e^{${k}}$.`, R`For fixed $y$ in $[0,${k}]$, $x$ starts on the curve, $x=e^y$, and ends at $x=e^{${k}}$.`],
          ][z];
          return { lv: 2, q: R`Which integral equals $\displaystyle ${C[0]}$?`, mc: C[1], hint: R`Sketch the region, then draw a horizontal arrow through it.`, why: [C[2], C[3]] };
        },
        (r) => {
          const a = r.int(1, 3), n = r.int(1, 2), z = r.int(0, 2), hf = r.pick([1, 2, 4]), nm = { 1: "disk", 2: "upper half of the disk", 4: "first-quadrant quarter of the disk" }[hf];
          const C = [[n === 1 ? "(x^2+y^2)" : "(x^2+y^2)^2", piA(a ** (2 * n + 2), (n + 1) * hf), (t) => t ** (2 * n), R`r^{${2 * n}}`, R`\frac{${a}^{${2 * n + 2}}}{${2 * n + 2}}`], ["e^{-(x^2+y^2)}", `${f.fr(1, hf)}*pi*(1-e^(-${a * a}))`, (t) => Math.exp(-t * t), "e^{-r^2}", R`\frac{1-e^{-${a * a}}}{2}`], [R`\sqrt{x^2+y^2}`, piA(2 * a ** 3, 3 * hf), (t) => t, "r", R`\frac{${a}^3}3`]][z];
          return {
            lv: 2, q: R`Evaluate $\displaystyle\iint_D${C[0]}\,dA$, where $D$ is the ${nm} $x^2+y^2\le${a * a}$.`, a: C[1], v: near(int2((x, y) => C[2](Math.hypot(x, y)) , 0, a, 0, (x) => Math.sqrt(a * a - x * x), 400) * (4 / hf), V(C[1]), 1e-4),
            hint: R`Polar coordinates: $x^2+y^2=r^2$ and $dA=r\,dr\,d\theta$.`,
            why: [R`$\int_0^{${{ 1: "2\\pi", 2: "\\pi", 4: "\\pi/2" }[hf]}}\int_0^{${a}}${C[3]}\cdot r\,dr\,d\theta$.`, R`The $r$-integral is $${C[4]}$.`, R`Multiply by the angle $${{ 1: "2\\pi", 2: "\\pi", 4: "\\frac\\pi2" }[hf]}$: $${T(C[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4), z = r.bool(), A = z ? f.fr(a * b * c, 6) : f.fr(a * b * c * c, 24);
          return {
            lv: 2, q: R`$E$ is the solid in the first octant under $\frac x{${a}}+\frac y{${b}}+\frac z{${c}}=1$. Evaluate $\displaystyle\iiint_E${z ? "1" : "z"}\,dV$.`.replaceAll(/\\frac ([xyz])\{1\}/g, "$1"), a: A, v: int2((x, y) => { const h = c * (1 - x / a - y / b); return z ? h : (h * h) / 2; }, 0, a, 0, (x) => b * (1 - x / a)),
            hint: z ? R`It's a tetrahedron.` : R`Slice by height: at height $z$ the cross-section is a triangle.`,
            why: z ? [R`The intercepts are $${a}$, $${b}$ and $${c}$.`, R`Volume of a tetrahedron with these perpendicular edges: $\frac16\cdot${a}\cdot${b}\cdot${c}=${A.includes("/") ? f.frac(a * b * c, 6) : A}$. The triple integral $\int_0^{${a}}\int\int dz\,dy\,dx$ gives the same.`]
              : [R`At height $z$ the slice is a triangle with legs shrunk by $s=1-\frac z{${c}}$, so its area is $\frac{${a}\cdot${b}}2s^2$.`, R`$\int_0^{${c}}z\cdot\frac{${a * b}}2\left(1-\frac z{${c}}\right)^2dz$. With $u=\frac z{${c}}$ this is $\frac{${a * b}\cdot${c * c}}2\int_0^1u(1-u)^2du$.`, R`$\int_0^1u(1-u)^2du=\frac1{12}$, so the value is $${f.frac(a * b * c * c, 24)}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 6), a = r.int(1, 4), z = r.bool();
          return z ? {
            lv: 2, q: R`Find the volume of the solid between the paraboloid $z=x^2+y^2$ and the plane $z=${2 * k}$.`, a: piA(2 * k * k), v: 2 * Math.PI * num.int((t) => (2 * k - t * t) * t, 0, Math.sqrt(2 * k)),
            hint: R`Cylindrical coordinates: for fixed $r$, $z$ goes from $r^2$ to $${2 * k}$.`,
            why: [R`They meet where $r^2=${2 * k}$.`, R`$V=\int_0^{2\pi}\int_0^{\sqrt{${2 * k}}}(${2 * k}-r^2)\,r\,dr\,d\theta$.`, R`$=2\pi\left[${f.co(k)}r^2-\frac{r^4}4\right]_0^{\sqrt{${2 * k}}}=2\pi(${2 * k * k}-${k * k})=${T(piA(2 * k * k))}$.`],
          } : {
            lv: 2, q: R`Find the volume of the solid below the plane $z=${a}$ and above the cone $z=\sqrt{x^2+y^2}$, weighted by density $\delta=z$ (that is, find its mass).`, a: piA(a ** 4, 4), v: 2 * Math.PI * num.int((t) => ((a * a - t * t) / 2) * t, 0, a),
            hint: R`Cylindrical: $r\le z\le${a}$, and the mass is $\iiint z\,dV$.`,
            why: [R`$m=\int_0^{2\pi}\int_0^{${a}}\int_r^{${a}}z\,r\,dz\,dr\,d\theta$.`, R`The $z$-integral is $\frac{${a * a}-r^2}2$.`, R`$m=2\pi\cdot\frac12\left[\frac{${a * a}r^2}2-\frac{r^4}4\right]_0^{${a}}=\pi\cdot\frac{${a ** 4}}4${a % 2 === 0 ? `=${T(piA(a ** 4, 4))}` : ""}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), z = r.bool(), n = r.int(1, 3), [pt, ph, cs, A] = r.pick([["\\frac\\pi3", Math.PI / 3, "\\frac12", piA(a ** 3, 3)], ["\\frac\\pi4", Math.PI / 4, "\\frac{\\sqrt2}2", `${f.fr(a ** 3, 3)}*pi*(2-sqrt(2))`], ["\\frac\\pi6", Math.PI / 6, "\\frac{\\sqrt3}2", `${f.fr(a ** 3, 3)}*pi*(2-sqrt(3))`]]);
          const rt = { "\\frac\\pi3": "z\\ge\\sqrt{\\frac{x^2+y^2}3}", "\\frac\\pi4": "z\\ge\\sqrt{x^2+y^2}", "\\frac\\pi6": "z\\ge\\sqrt{3(x^2+y^2)}" }[pt];
          return z ? {
            lv: 3, q: R`Find the volume of the region inside the sphere $x^2+y^2+z^2=${a * a}$ with $${rt}$ (an ice-cream cone).`, a: A, form: "any", v: 2 * Math.PI * num.int((p) => Math.sin(p) * (a ** 3 / 3), 0, ph),
            hint: R`In spherical coordinates the cone is $\phi=$ constant.`,
            why: [R`On the cone $\tan\phi=\frac{r}{z}$, giving $\phi=${pt}$.`, R`$V=\int_0^{2\pi}\int_0^{${pt}}\int_0^{${a}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta=2\pi\cdot\left(1-\cos${pt}\right)\cdot\frac{${a ** 3}}3$.`, R`With $\cos${pt}=${cs}$ this is $${T(A)}$.`],
          } : {
            lv: 3, q: R`Evaluate $\displaystyle\iiint_E${n === 2 ? "(x^2+y^2+z^2)" : n === 1 ? "\\sqrt{x^2+y^2+z^2}" : "(x^2+y^2+z^2)^{3/2}"}\,dV$ over the ball $x^2+y^2+z^2\le${a * a}$.`, a: piA(4 * a ** (n + 3), n + 3), v: 4 * Math.PI * num.int((p) => p ** (n + 2), 0, a),
            hint: R`The integrand is $\rho^{${n}}$ and $dV=\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$.`.replace("^{1}", ""),
            why: [R`The angles give $\int_0^{2\pi}\int_0^\pi\sin\phi\,d\phi\,d\theta=4\pi$.`, R`$\int_0^{${a}}\rho^{${n}}\cdot\rho^2d\rho=\frac{${a}^{${n + 3}}}{${n + 3}}$.`, R`Multiply: $${T(piA(4 * a ** (n + 3), n + 3))}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(1, 3), p = r.int(0, 2), q = r.int(1, 2), n = a ** (p + 1) * b ** (q + 1), d = 2 * (p + 1) * (q + 1);
          const E = `${p === 0 ? "" : p === 1 ? "(x+y)" : "(x+y)^2"}${q === 1 ? "(x-y)" : "(x-y)^2"}`;
          return {
            lv: 3, q: R`$D$ is the rectangle $0\le x+y\le${a}$, $0\le x-y\le${b}$. Evaluate $\displaystyle\iint_D${E}\,dA$.`, a: f.fr(n, d),
            fig: fig.plot({ x: [-0.4, (a + b) / 2 + 0.5], y: [-b / 2 - 0.4, a / 2 + 0.4], equal: true, w: 260, polys: [{ pts: [[0, 0], [a / 2, a / 2], [(a + b) / 2, (a - b) / 2], [b / 2, -b / 2]] }] }),
            v: (() => { const g = (x, y) => (x + y) ** p * (x - y) ** q, lo = (x) => Math.max(-x, x - b), hi = (x) => Math.min(a - x, x), X = [0, Math.min(a, b) / 2, Math.max(a, b) / 2, (a + b) / 2]; return [0, 1, 2].reduce((s, i) => s + (X[i + 1] > X[i] ? int2(g, X[i], X[i + 1], lo, hi) : 0), 0); })(),
            hint: R`Let $u=x+y$ and $v=x-y$. Don't forget the Jacobian.`,
            why: [R`$x=\frac{u+v}2$, $y=\frac{u-v}2$, so $\frac{\partial(x,y)}{\partial(u,v)}=\frac12\cdot\left(-\frac12\right)-\frac12\cdot\frac12=-\frac12$, and $dA=\frac12du\,dv$.`, R`$\frac12\int_0^{${a}}${p ? pw(p, "u") + "\\," : ""}du\cdot\int_0^{${b}}${pw(q, "v")}\,dv=\frac12\cdot\frac{${a ** (p + 1)}}{${p + 1}}\cdot\frac{${b ** (q + 1)}}{${q + 1}}$.`, R`$=${f.frac(n, d)}$.`],
          };
        },
      ],
    },

    lineint: {
      guide: {
        ideas: [
          R`$\displaystyle\int_Cf\,ds=\int_a^bf(\mathbf r(t))\,|\mathbf r'(t)|\,dt$. Work: $\displaystyle\int_C\mathbf F\cdot d\mathbf r=\int_a^b\mathbf F(\mathbf r(t))\cdot\mathbf r'(t)\,dt=\int_CP\,dx+Q\,dy$.`,
          R`**Fundamental theorem:** if $\mathbf F=\nabla f$, then $\displaystyle\int_C\mathbf F\cdot d\mathbf r=f(\text{end})-f(\text{start})$, whatever the path.`,
          R`$\mathbf F=\langle P,Q\rangle$ is conservative on a region **without holes** exactly when $P_y=Q_x$.`,
          R`**Green:** for $C$ closed and counterclockwise, with $\mathbf F$ smooth inside, $\displaystyle\oint_CP\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA$.`,
          R`Area from a boundary integral: $\displaystyle\frac12\oint_Cx\,dy-y\,dx$.`,
        ],
        approach: [
          R`First test $P_y=Q_x$. If it holds, find a potential $f$ and just subtract values.`,
          R`If not, and $C$ is closed, try Green. Clockwise changes the sign.`,
          R`Otherwise parametrize and integrate.`,
          R`To find $f$: integrate $P$ in $x$, add an unknown $g(y)$, then match $f_y$ with $Q$.`,
        ],
        ex: {
          q: R`Find $\displaystyle\int_C2xy\,dx+x^2\,dy$ along any path from $(0,0)$ to $(2,3)$.`,
          s: [R`$P_y=2x=Q_x$, so it's conservative.`, R`$f=x^2y$ has $\nabla f=\langle2xy,x^2\rangle$.`, R`$f(2,3)-f(0,0)=12$.`],
          a: R`$12$`,
        },
        traps: [
          R`$\langle-y,x\rangle/(x^2+y^2)$ satisfies $P_y=Q_x$ but is not conservative around the origin, where it's undefined.`,
          R`$ds$ needs the speed $|\mathbf r'|$. $d\mathbf r$ doesn't.`,
          R`Green's theorem needs a **closed** curve. You may have to add a piece and subtract it afterwards.`,
        ],
        fig: fig.field({ x: [-2, 2], y: [-1.6, 1.6], v: (x, y) => [-y, x], n: 10, par: [{ x: (t) => 1.2 * Math.cos(t), y: (t) => 1.2 * Math.sin(t), t: [0, 6.2832], c: 2 }] }),
        figcap: R`$\mathbf F=\langle-y,x\rangle$ pushes along the circle all the way round, so the closed-loop work isn't $0$.`,
      },
      qs: [
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]), p = r.int(2, 4), q = r.nz(-1, 4), z = r.bool();
          const n = z ? c * a * b : c * (p * a + q * b), d = z ? 3 : 2, E = z ? "xy" : f.lc([p, q], ["x", "y"]);
          return {
            q: R`Evaluate $\displaystyle\int_C${z ? E : `(${E})`}\,ds$ along the straight segment from $(0,0)$ to $(${a},${b})$.`, a: f.fr(n, d), v: num.int((t) => (z ? a * t * b * t : p * a * t + q * b * t) * c, 0, 1),
            hint: R`$\mathbf r(t)=\langle ${a}t,${b}t\rangle$ for $0\le t\le1$. Don't forget the speed.`,
            why: [R`$|\mathbf r'|=|\langle ${a},${b}\rangle|=${c}$.`, R`On the segment, $${E}=${z ? `${a * b}t^2` : p * a + q * b === 0 ? "0" : `${f.co(p * a + q * b)}t`}$.`, R`$${c}\int_0^1${z ? `${a * b}t^2` : `${p * a + q * b}t`}\,dt=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 3), b = r.nz(-4, 4), k = r.int(1, 2);
          let a;
          do { a = r.nz(-4, 4); } while (a + b * n === 0);
          const N = k ** (n + 1) * (a + b * n), A = f.fr(N, n + 1);
          return {
            q: R`Evaluate $\displaystyle\int_C${f.co(a)}y\,dx${st(b, "x")}\,dy$ along $y=x^{${n}}$ from $(0,0)$ to $(${k},${k ** n})$.`, a: A, v: line((x, y) => [a * y, b * x], (t) => t, (t) => t ** n, 0, k),
            hint: R`Use $x=t$, $y=t^{${n}}$, $dx=dt$, $dy=${n}${pw(n - 1, "t")}\,dt$.`,
            why: [R`$\int_0^{${k}}\left(${f.co(a)}t^{${n}}${st(b, "t")}\cdot${n}${pw(n - 1, "t")}\right)dt=\int_0^{${k}}${f.co(a + b * n)}t^{${n}}\,dt$.`, R`$=${a + b * n}\cdot\frac{${k}^{${n + 1}}}{${n + 1}}=${T(A)}$.`, a === b ? R`Here $P_y=Q_x$, so any path would give the same value.` : R`Here $P_y=${a}$ and $Q_x=${b}$ differ, so another path could give another value.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), A = `${a}x^2*y+${b}x+${c}y^2`, P = `${2 * a}x*y+${b}`, Q = `${a}x^2+${2 * c}y`;
          return {
            q: R`Find a potential function $f$ with $\nabla f=\langle ${T(P)},\;${T(Q)}\rangle$.`, a: A, plusC: true, v: (() => { const g = (x, y) => V(A, { x, y }); return near(dx(g, 1.3, 0.7), V(P, { x: 1.3, y: 0.7 })) && near(dy(g, 1.3, 0.7), V(Q, { x: 1.3, y: 0.7 })); })(),
            hint: R`Integrate the first component in $x$ and add an unknown function of $y$.`,
            why: [R`$f=\int(${T(P)})\,dx=${T(`${a}x^2*y+${b}x`)}+g(y)$.`, R`Then $f_y=${f.co(a)}x^2+g'(y)$ must equal $${T(Q)}$, so $g'(y)=${2 * c}y$ and $g=${f.co(c)}y^2$.`, R`$f=${T(A)}+C$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), P = [[`y^2`, `2x*y`, true], [`e^x*cos(y)`, `-e^x*sin(y)`, true], [`${k}x-y`, `-x+${k}y`, true], [`y*cos(x*y)`, `x*cos(x*y)`, true], [`y`, `-x`, false], [`x*y`, `x*y`, false], [`x^2*y`, `x*y^2`, false], [`e^y`, `e^x`, false], [`${k}y`, `x`, false]];
          const s = [...r.sample(P.slice(0, 4), 2), ...r.sample(P.slice(4), 2)], pt = [0.7, 1.2];
          return {
            q: R`Which vector fields are conservative on $\R^2$?`, multi: s.map((x) => [R`$\langle ${T(x[0])},\;${T(x[1])}\rangle$`, x[2]]), v: s.every((x) => near(dy((a, b) => V(x[0], { x: a, y: b }), ...pt), dx((a, b) => V(x[1], { x: a, y: b }), ...pt)) === x[2]),
            hint: R`Compare $P_y$ with $Q_x$.`, why: [R`On all of $\R^2$ (no holes), conservative means $P_y=Q_x$.`, ...s.map((x) => R`$\langle ${T(x[0])},${T(x[1])}\rangle$: $P_y${x[2] ? "=" : "\\ne "}Q_x$.`)],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.nz(-3, 3), p = r.nz(-2, 2), q = r.nz(-2, 3), n = r.int(1, 3), E = `${a}x^2*y+${b}y^3`, F = (x, y) => V(E, { x, y }), A = F(0, q) - F(p, 0);
          return {
            lv: 2, q: R`Let $\mathbf F=\nabla\left(${T(E)}\right)$. Evaluate $\displaystyle\int_C\mathbf F\cdot d\mathbf r$ for $C$: $\mathbf r(t)=\langle ${f.co(p)}\cos t,\;${f.co(q)}\sin^{${n}}t\rangle$, $0\le t\le\frac\pi2$.`.replace("^{1}t", " t"), a: A, v: line((x, y) => [2 * a * x * y, a * x * x + 3 * b * y * y], (t) => p * Math.cos(t), (t) => q * Math.sin(t) ** n, 0, Math.PI / 2),
            hint: R`Only the endpoints matter.`,
            why: [R`Start ($t=0$): $(${p},0)$. End ($t=\frac\pi2$): $(0,${q})$.`, R`$f(0,${q})=${F(0, q)}$ and $f(${p},0)=0$.`, R`The integral is $${A}$, with no need to integrate along the curve.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-5, 5), Rr = r.int(1, 4), cw = r.bool(0.3);
          const c = b - a;
          if (c === 0) return { lv: 2, q: R`Evaluate $\displaystyle\oint_C(${f.co(a)}y+e^{x^2})\,dx+(${f.co(b)}x+\sin y^3)\,dy$ for $C$ the circle $x^2+y^2=${Rr * Rr}$, counterclockwise.`, a: 0, v: line((x, y) => [a * y + Math.exp(x * x / 20), b * x + Math.sin(y ** 3)], (t) => Rr * Math.cos(t), (t) => Rr * Math.sin(t), 0, 2 * Math.PI), hint: R`Green's theorem.`, why: [R`$Q_x-P_y=${b}-${f.par(a)}=0$.`, R`So the double integral, and the line integral, are $0$.`] };
          const A = piA((cw ? -1 : 1) * c * Rr * Rr);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\oint_C(${f.co(a)}y+e^{x^2})\,dx+(${f.co(b)}x+\sin y^3)\,dy$ for $C$ the circle $x^2+y^2=${Rr * Rr}$, **${cw ? "clockwise" : "counterclockwise"}**.`, a: A, v: (cw ? -1 : 1) * line((x, y) => [a * y, b * x], (t) => Rr * Math.cos(t), (t) => Rr * Math.sin(t), 0, 2 * Math.PI),
            hint: R`You can't integrate $e^{x^2}$ directly. Use Green's theorem.`,
            why: [R`$Q_x-P_y=${b}-${f.par(a)}=${c}$. The terms $e^{x^2}$ and $\sin y^3$ differentiate away.`, R`$\iint_D${c === 1 ? "1" : c}\,dA=${c}\cdot\pi\cdot${Rr}^2=${T(piA(c * Rr * Rr))}$.`, cw ? R`Clockwise is the wrong orientation, so change the sign: $${T(A)}$.` : R`Counterclockwise is the positive orientation, so no sign change.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 3), z = r.bool(), p = r.int(1, 3), q = r.nz(-3, 3);
          const n = p * a * a * b - q * a * b * b, d = z ? 1 : 3, V3 = z ? [[0, 0], [a, 0], [a, b], [0, b]] : [[0, 0], [a, 0], [0, b]];
          return {
            lv: 2, q: R`Evaluate $\displaystyle\oint_C${f.co(q)}y^2\,dx+${f.co(p)}x^2\,dy$ counterclockwise around the ${z ? "rectangle" : "triangle"} with vertices $${V3.map((x) => `(${x})`).join(",\\,")}$.`, a: f.fr(n, d),
            fig: fig.plot({ x: [-0.5, a + 0.7], y: [-0.5, b + 0.6], w: 260, h: 170, polys: [{ pts: V3 }] }),
            v: V3.reduce((s, A, i) => { const B = V3[(i + 1) % V3.length]; return s + line((x, y) => [q * y * y, p * x * x], (t) => A[0] + t * (B[0] - A[0]), (t) => A[1] + t * (B[1] - A[1]), 0, 1); }, 0),
            hint: R`Green: the integrand becomes $Q_x-P_y=${2 * p}x${st(-2 * q, "y")}$.`,
            why: [R`$Q_x-P_y=${2 * p}x${st(-2 * q, "y")}$.`, z ? R`$\int_0^{${b}}\int_0^{${a}}(${2 * p}x${st(-2 * q, "y")})\,dx\,dy=${p}\cdot${a * a}\cdot${b}${q > 0 ? "-" : "+"}${Math.abs(q)}\cdot${a}\cdot${b * b}$.` : R`Area $\frac{${a * b}}2$, centroid $\left(\frac{${a}}3,\frac{${b}}3\right)$. A linear function integrates to area times its value at the centroid: $\frac{${a * b}}2\cdot\frac{${2 * p * a}${f.sg(-2 * q * b)}}3$.`, R`$=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const h = r.pick([0, 1, 2, 3, 4, 5]), Rr = r.pick([1, 2, 3, 4]), inn = h < Rr;
          if (h === Rr) return { lv: 3, q: R`For $\mathbf F=\dfrac{\langle-y,x\rangle}{x^2+y^2}$, evaluate $\displaystyle\oint_C\mathbf F\cdot d\mathbf r$ counterclockwise around the ellipse $\frac{x^2}{${(h + 1) ** 2}}+\frac{y^2}{${(h + 2) ** 2}}=1$.`, a: "2*pi", v: line((x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], (t) => (h + 1) * Math.cos(t), (t) => (h + 2) * Math.sin(t), 0, 2 * Math.PI), hint: R`$\mathbf F$ is undefined at the origin. Compare with a small circle around it.`, why: [R`$Q_x=P_y$ away from the origin, so by Green on the region between, $C$ and a small circle around the origin give the same integral.`, R`On a circle of radius $\varepsilon$, $\mathbf F\cdot\mathbf r'=\frac{\varepsilon^2}{\varepsilon^2}=1$, so the integral is $2\pi$.`] };
          return {
            lv: 3, q: R`For $\mathbf F=\dfrac{\langle-y,x\rangle}{x^2+y^2}$, evaluate $\displaystyle\oint_C\mathbf F\cdot d\mathbf r$ counterclockwise around the circle of radius $${Rr}$ centred at $(${h},0)$.`, a: inn ? "2*pi" : 0,
            fig: fig.plot({ x: [Math.min(h - Rr, 0) - 1, h + Rr + 1], y: [-Rr - 0.7, Rr + 0.7], equal: true, w: 260, par: [{ x: (t) => h + Rr * Math.cos(t), y: (t) => Rr * Math.sin(t), t: [0, 6.2832] }], pts: [[0, 0, "origin", { dx: 4, dy: 14 }]] }),
            v: line((x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], (t) => h + Rr * Math.cos(t), (t) => Rr * Math.sin(t), 0, 2 * Math.PI),
            hint: R`Is the origin inside the circle?`,
            why: [R`Away from the origin $Q_x=P_y=\frac{y^2-x^2}{(x^2+y^2)^2}$.`, inn ? R`The origin is inside, since $${h}<${Rr}$, so Green's theorem can't be used on the whole disk.` : R`The origin is outside, since $${h}>${Rr}$, so $\mathbf F$ is smooth on the disk and Green gives $0$.`, inn ? R`$\mathbf F$ measures the change of polar angle $\theta$. One turn around the origin gives $2\pi$.` : R`The polar angle $\theta$ goes up and comes back to where it started.`],
          };
        },
        (r) => {
          const fs = [["\\langle-y,x\\rangle", (x, y) => [-y, x]], ["\\langle x,y\\rangle", (x, y) => [x, y]], ["\\langle1,0\\rangle", () => [1, 0]], ["\\langle y,0\\rangle", (x, y) => [y, 0]]], [nm, F] = r.pick(fs);
          const ps = [["the upper half circle from $(1,0)$ to $(-1,0)$", (t) => Math.cos(t), (t) => Math.sin(t), [0, Math.PI]], ["the right half circle from $(0,1)$ to $(0,-1)$", (t) => Math.sin(t), (t) => Math.cos(t), [0, Math.PI]], ["the segment from $(-1,-1)$ to $(1,1)$", (t) => t, (t) => t, [-1, 1]], ["the segment from $(0,0)$ to $(1.3,0)$", (t) => t, () => 0, [0, 1.3]]], [pn, X, Y, t] = r.pick(ps);
          const val = line(F, X, Y, ...t), s = Math.abs(val) < 1e-6 ? 2 : val > 0 ? 0 : 1, e = [X(t[1]), Y(t[1])], b = [X(t[1] - 0.12), Y(t[1] - 0.12)], mid = (t[0] + t[1]) / 2;
          return {
            q: R`The field is $${nm}$, and the path $C$ is ${pn}. What is the sign of $\displaystyle\int_C\mathbf F\cdot d\mathbf r$?`,
            fig: fig.field({ x: [-1.7, 1.7], y: [-1.5, 1.5], v: F, n: 10, par: [{ x: X, y: Y, t, c: 2 }], segs: [[...b, ...e, { c: 2, arrow: true, w: 2.4 }]] }),
            keep: true, ans: s, mc: ["Positive", "Negative", "Zero"],
            hint: R`Does the field push along the direction of travel, against it, or across it?`,
            why: [R`${s === 0 ? "On balance the field points along the direction of travel." : s === 1 ? "On balance the field points against the direction of travel." : "The field is either perpendicular to the path, or the help and the hindrance cancel exactly."}`, R`Parametrizing gives $\int_C\mathbf F\cdot d\mathbf r${s === 2 ? "=0" : `\\approx${f.num(val, 2)}`}$.`],
          };
        },
      ],
    },

    surface: {
      guide: {
        ideas: [
          R`$\nabla\cdot\mathbf F=P_x+Q_y+R_z$ (divergence, a number) and $\nabla\times\mathbf F=\langle R_y-Q_z,\,P_z-R_x,\,Q_x-P_y\rangle$ (curl, a vector).`,
          R`Surface element: $dS=|\mathbf r_u\times\mathbf r_v|\,du\,dv$. For a graph $z=g(x,y)$: $dS=\sqrt{1+g_x^2+g_y^2}\,dA$.`,
          R`**Flux** upward through $z=g$: $\displaystyle\iint_S\mathbf F\cdot d\mathbf S=\iint_D(-Pg_x-Qg_y+R)\,dA$.`,
          R`**Divergence theorem:** $\displaystyle\iint_{\partial E}\mathbf F\cdot d\mathbf S=\iiint_E\nabla\cdot\mathbf F\,dV$, closed surface, outward normal.`,
          R`**Stokes:** $\displaystyle\oint_{\partial S}\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot d\mathbf S$, with the boundary oriented by the right-hand rule.`,
        ],
        approach: [
          R`Closed surface? Use the divergence theorem. Closed curve in space? Use Stokes with the simplest surface that has that boundary.`,
          R`Flux of a curl depends only on the boundary, so swap the surface for a flat disk.`,
          R`Open surface with a nasty shape: close it with a disk, use the divergence theorem, subtract the disk's flux.`,
          R`On a sphere centred at $0$ with radius $a$, the unit normal is $\frac{\langle x,y,z\rangle}a$.`,
        ],
        ex: {
          q: R`Find the outward flux of $\mathbf F=\langle x,2y,3z\rangle$ through the sphere $x^2+y^2+z^2=4$.`,
          s: [R`$\nabla\cdot\mathbf F=1+2+3=6$.`, R`Volume of the ball: $\frac43\pi\cdot8=\frac{32\pi}3$.`, R`Flux $=6\cdot\frac{32\pi}3$.`],
          a: R`$64\pi$`,
        },
        traps: [
          R`The divergence theorem needs $\mathbf F$ smooth everywhere **inside**. $\frac{\mathbf r}{|\mathbf r|^3}$ has divergence $0$ but flux $4\pi$ around the origin.`,
          R`A hemisphere isn't closed. The bottom disk is a separate piece.`,
          R`Reversing the normal changes the sign of a flux, but not a surface area.`,
        ],
        fig: fig.draw(300, 175, [fig.P.path("M50 115 A100 88 0 0 1 250 115", { c: 1 }), fig.P.ellipse(150, 115, 100, 26, { c: 2, w: 2.6 }), fig.P.arrow(150, 27, 150, 4, { c: 1 }), fig.P.arrow(221, 53, 239, 37, { c: 1 }), fig.P.arrow(79, 53, 61, 37, { c: 1 }), fig.P.arrow(150, 141, 158, 141, { c: 2 }), fig.P.text(178, 12, "n", { c: 1 }), fig.P.text(150, 158, "∂S", { c: 2 })]),
        figcap: R`Seen from the tip of $\mathbf n$, the boundary runs counterclockwise. The dome and the flat disk share this boundary.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-3, 4), b = r.nz(-3, 4), c = r.nz(-3, 4), p = [r.nz(-2, 2), r.nz(-2, 2), r.nz(-2, 2)], [x, y, z] = p;
          const F = [(x, y, z) => a * x * x * y, (x, y, z) => b * y * z, (x, y, z) => c * x * z * z], D = (i, j) => num.d((t) => { const q = p.slice(); q[j] = t; return F[i](...q); }, p[j]);
          const dv = 2 * a * x * y + b * z + 2 * c * x * z, cu = [-b * y, -c * z * z, -a * x * x];
          return {
            q: R`For $\mathbf F=\langle ${f.co(a)}x^2y,\;${f.co(b)}yz,\;${f.co(c)}xz^2\rangle$ find $\nabla\cdot\mathbf F$ and the components of $\nabla\times\mathbf F$ at $(${p})$.`, a: [dv, ...cu.map((q) => q + 0)], labels: [R`\operatorname{div}`, R`\operatorname{curl}_x`, R`\operatorname{curl}_y`, R`\operatorname{curl}_z`], v: [D(0, 0) + D(1, 1) + D(2, 2), D(2, 1) - D(1, 2), D(0, 2) - D(2, 0), D(1, 0) - D(0, 1)],
            hint: R`Curl is $\langle R_y-Q_z,\,P_z-R_x,\,Q_x-P_y\rangle$.`,
            why: [R`$\nabla\cdot\mathbf F=${2 * a}xy${st(b, "z")}${st(2 * c, "xz")}=${dv}$ at the point.`, R`$\nabla\times\mathbf F=\langle ${f.co(-b)}y,\;${f.co(-c)}z^2,\;${f.co(-a)}x^2\rangle$.`, R`At the point: $${ang(cu)}$.`],
          };
        },
        (r) => {
          const z = r.bool(), [R2, m] = r.pick([[2, 3], [6, 5], [12, 7], [20, 9]]), [a, b, c] = r.pick([[2, 2, 3], [1, 2, 0], [4, 8, 9], [6, 6, 0], [2, -2, 3]]), Rr = r.int(1, 4), L = Math.sqrt(1 + a * a + b * b);
          if (z) return {
            lv: 2, q: R`Find the area of the part of the paraboloid $z=x^2+y^2$ below $z=${R2}$.`, a: piA(m ** 3 - 1, 6), v: 2 * Math.PI * num.int((t) => t * Math.sqrt(1 + 4 * t * t), 0, Math.sqrt(R2)),
            hint: R`$dS=\sqrt{1+4x^2+4y^2}\,dA$. Use polar coordinates.`,
            why: [R`$A=\int_0^{2\pi}\int_0^{\sqrt{${R2}}}\sqrt{1+4r^2}\;r\,dr\,d\theta$.`, R`With $u=1+4r^2$, $du=8r\,dr$: $2\pi\cdot\frac18\int_1^{${4 * R2 + 1}}\sqrt u\,du$.`, R`$=\frac\pi6\left(${4 * R2 + 1}^{3/2}-1\right)=\frac\pi6(${m ** 3}-1)=${T(piA(m ** 3 - 1, 6))}$.`],
          };
          const A = Number.isInteger(L) ? piA(L * Rr * Rr) : `${Rr * Rr === 1 ? "" : Rr * Rr + "*"}${f.rootA(1 + a * a + b * b)}*pi`;
          return {
            q: R`Find the area of the part of the plane $z=${f.lc([a, b, c + 5], ["x", "y", ""])}$ inside the cylinder $x^2+y^2=${Rr * Rr}$.`, a: A, form: "any", v: L * Math.PI * Rr * Rr,
            hint: R`For a plane, $dS$ is a constant multiple of $dA$.`,
            why: [R`$\sqrt{1+z_x^2+z_y^2}=\sqrt{1+${a * a}+${b * b}}=${f.root(1 + a * a + b * b)}$.`, R`The shadow on the $xy$-plane is a disk of area $${T(piA(Rr * Rr))}$.`, R`Area: $${T(A)}$.`],
          };
        },
        (r) => {
          const p = r.int(-3, 5), q = r.int(-3, 5), s = r.int(-3, 5), d = p + q + s, Rr = r.int(1, 3), h = r.int(1, 5), z = r.bool(), w = r.nz(-3, 3);
          if (d === 0) return { q: R`Find the outward flux of $\mathbf F=\langle y^2z,\,xz,\,x^2y\rangle$ through the sphere of radius $${Rr + 1}$ centred at $(${p},${q},${s})$.`, a: 0, hint: R`Divergence theorem.`, why: [R`Each component is missing its own variable, so $\nabla\cdot\mathbf F=0+0+0$.`, R`The flux through any closed surface is $0$.`] };
          const A = z ? piA(4 * d * Rr ** 3, 3) : piA(d * Rr * Rr * h), P = (c, v, e) => `${c === 0 ? "" : f.co(c) + v + "+"}${e}`;
          return {
            q: R`Find the outward flux of $\mathbf F=\langle ${P(p, "x", "yz")},\;${P(q, "y", "e^z")},\;${P(s, "z", "xy")}\rangle$ through the ${z ? R`sphere $x^2+y^2+z^2=${Rr * Rr}$` : R`closed cylinder $x^2+y^2=${Rr * Rr}$, $0\le z\le${h}$ (with top and bottom)`}.`, a: A,
            v: z ? int2((ph, th) => { const n = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)], X = n.map((u) => Rr * u); return (n[0] * (p * X[0] + X[1] * X[2]) + n[1] * (q * X[1] + Math.exp(X[2])) + n[2] * (s * X[2] + X[0] * X[1])) * Rr * Rr * Math.sin(ph); }, 0, Math.PI, 0, 2 * Math.PI, 60) : int2((th, zz) => (p * Math.cos(th) ** 2 + q * Math.sin(th) ** 2) * Rr * Rr, 0, 2 * Math.PI, 0, h, 60) + s * h * Math.PI * Rr * Rr,
            hint: R`It's a closed surface. Compute the divergence first.`,
            why: [R`$\nabla\cdot\mathbf F=${p}${f.sg(q)}${f.sg(s)}=${d}$. The extra terms don't depend on their own variable and drop out.`, R`Volume enclosed: $${z ? T(piA(4 * Rr ** 3, 3)) : T(piA(Rr * Rr * h))}$.`, R`Flux $=${T(A)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 4), c = r.int(2, 4), k = f.lcm(f.lcm(a, b), c) * r.int(1, 2), d = k, n = d ** 3, D = 2 * a * b * c;
          return {
            lv: 2, q: R`Find the upward flux of $\mathbf F=\langle x,y,z\rangle$ through the part of the plane $${planeL([a, b, c])}=${d}$ in the first octant.`, a: f.fr(n, D),
            v: int2((x, y) => (a / c) * x + (b / c) * y + (d - a * x - b * y) / c, 0, d / a, 0, (x) => (d - a * x) / b),
            hint: R`Write $z=g(x,y)$ and use $-Pg_x-Qg_y+R$.`,
            why: [R`$z=\frac{${d}-${f.co(a)}x-${f.co(b)}y}{${c}}$, so $-g_x=\frac{${a}}{${c}}$ and $-g_y=\frac{${b}}{${c}}$.`, R`The integrand is $\frac{${f.co(a)}x+${f.co(b)}y}{${c}}+z=\frac{${d}}{${c}}$, a constant.`, R`The shadow is a triangle with legs $${f.frac(d, a)}$ and $${f.frac(d, b)}$, area $${f.frac(d * d, 2 * a * b)}$.`, R`Flux $=${f.frac(d, c)}\cdot${f.frac(d * d, 2 * a * b)}=${f.frac(n, D)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), c = r.nz(-4, 5), b = a + c, h = r.int(1, 5), Rr = r.int(1, 4), z = r.bool(), A = piA(c * Rr * Rr), F = R`\langle ${f.co(a)}y+z^2,\;${b === 0 ? "" : f.co(b) + "x+"}z^3,\;xyz\rangle`;
          return {
            lv: 2, q: z ? R`Evaluate $\displaystyle\oint_C\mathbf F\cdot d\mathbf r$ for $\mathbf F=${F}$, where $C$ is the circle $x^2+y^2=${Rr * Rr}$ in the plane $z=${h}$, counterclockwise seen from above.` : R`$S$ is the part of $z=${h + Rr * Rr}-x^2-y^2$ above $z=${h}$, with upward normal. Evaluate $\displaystyle\iint_S(\nabla\times\mathbf F)\cdot d\mathbf S$ for $\mathbf F=${F}$.`,
            a: A, v: line((x, y) => [a * y + h * h, b * x + h ** 3], (t) => Rr * Math.cos(t), (t) => Rr * Math.sin(t), 0, 2 * Math.PI),
            hint: z ? R`Use Stokes with the flat disk inside $C$.` : R`The answer depends only on the boundary. Replace $S$ by a flat disk.`,
            why: [z ? R`Take the flat disk in $z=${h}$ with normal $\mathbf k$. Only the $z$-component of the curl matters.` : R`The boundary is the circle $x^2+y^2=${Rr * Rr}$ at $z=${h}$. The flat disk there has the same boundary, so the same flux of curl.`, R`$(\nabla\times\mathbf F)\cdot\mathbf k=Q_x-P_y=${b}-${f.par(a)}=${c}$.`, R`Times the disk's area: $${c}\cdot\pi\cdot${Rr}^2=${T(A)}$.`],
          };
        },
        (r) => {
          const Rr = r.int(1, 3), z = r.int(0, 1), h = r.int(1, 4), B = z ? piA(12 * Rr ** 5, 5) : piA(3 * Rr ** 4 * h + 2 * Rr * Rr * h ** 3, 2);
          return {
            lv: 2, q: R`Find the outward flux of $\mathbf F=\langle x^3,y^3,z^3\rangle$ through the boundary of the ${z ? R`ball $x^2+y^2+z^2\le${Rr * Rr}$` : R`cylinder $x^2+y^2\le${Rr * Rr}$, $0\le z\le${h}$`}.`, a: B,
            v: z ? int2((ph, th) => { const n = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)]; return Rr ** 5 * n.reduce((s, u) => s + u ** 4, 0) * Math.sin(ph); }, 0, Math.PI, 0, 2 * Math.PI, 60) : h * num.int((t) => Rr ** 4 * (Math.cos(t) ** 4 + Math.sin(t) ** 4), 0, 2 * Math.PI) + h ** 3 * Math.PI * Rr * Rr,
            hint: R`$\nabla\cdot\mathbf F=3(x^2+y^2+z^2)$. Which coordinates suit the region?`,
            why: z ? [R`$\nabla\cdot\mathbf F=3\rho^2$.`, R`$\int_0^{2\pi}\int_0^\pi\int_0^{${Rr}}3\rho^2\cdot\rho^2\sin\phi\,d\rho\,d\phi\,d\theta=4\pi\cdot\frac{3\cdot${Rr}^5}5$.`, R`$=${T(B)}$.`]
              : [R`$\nabla\cdot\mathbf F=3(r^2+z^2)$ and $dV=r\,dz\,dr\,d\theta$.`, R`$r^2$ part: $3\cdot2\pi\cdot${h}\cdot\frac{${Rr}^4}4=${T(piA(3 * Rr ** 4 * h, 2))}$.`, R`$z^2$ part: $3\cdot\pi\cdot${Rr}^2\cdot\frac{${h}^3}3=${T(piA(Rr * Rr * h ** 3))}$.`, R`Total: $${T(B)}$.`],
          };
        },
        (r) => {
          const p = r.int(0, 4), q = r.int(0, 4), k = r.nz(-4, 5), Rr = r.int(1, 3), d = p + q + 1, n = 2 * d * Rr ** 3 + 3 * k * Rr * Rr, P = (c, v, e) => `${c === 0 ? "" : f.co(c) + v + "+"}${e}`;
          const A = piA(n, 3);
          return {
            lv: 3, q: R`$S$ is the upper hemisphere $z=\sqrt{${Rr * Rr}-x^2-y^2}$, **without** its flat bottom, with upward normal. Find the flux of $\mathbf F=\langle ${P(p, "x", "z^2")},\;${P(q, "y", "z^2")},\;z${f.sg(k)}\rangle$ through $S$.`, a: n === 0 ? 0 : A,
            v: int2((ph, th) => { const s = Math.sin(ph), m = [s * Math.cos(th), s * Math.sin(th), Math.cos(ph)], X = m.map((u) => Rr * u); return (m[0] * (p * X[0] + X[2] ** 2) + m[1] * (q * X[1] + X[2] ** 2) + m[2] * (X[2] + k)) * Rr * Rr * s; }, 0, Math.PI / 2, 0, 2 * Math.PI, 60),
            hint: R`Close the surface with the disk $z=0$, use the divergence theorem, then subtract the disk.`,
            why: [R`$\nabla\cdot\mathbf F=${d}$, and the half ball has volume $${T(piA(2 * Rr ** 3, 3))}$. Outward flux through dome and disk together: $${T(piA(2 * d * Rr ** 3, 3))}$.`, R`On the disk $z=0$ the outward normal is $-\mathbf k$, so $\mathbf F\cdot\mathbf n=${-k}$ and its flux is $${T(piA(-k * Rr * Rr))}$.`, R`Dome: $${T(piA(2 * d * Rr ** 3, 3))}-\left(${T(piA(-k * Rr * Rr))}\right)=${n === 0 ? "0" : T(A)}$.`],
          };
        },
        {
          lv: 3, q: R`$\mathbf F=\dfrac{\langle x,y,z\rangle}{(x^2+y^2+z^2)^{3/2}}$ and $S$ is the unit sphere, outward normal. Which step is wrong?`, keep: true, ans: 2,
          mc: [R`$\nabla\cdot\mathbf F=0$ at every point except the origin`, R`On $S$, $\mathbf F\cdot\mathbf n=1$`, R`By the divergence theorem the flux is $\iiint_{\text{ball}}0\,dV=0$`],
          hint: R`Compute the flux directly from the second line.`,
          why: [R`The first two lines are correct. From the second, the flux is $1\cdot4\pi=4\pi$.`, R`The divergence theorem needs $\mathbf F$ to be smooth on the whole ball, but $\mathbf F$ blows up at the origin.`, R`It can be used **between** two surfaces around the origin, which shows every such surface has flux $4\pi$.`],
        },
        {
          lv: 2, q: R`$f$ and $\mathbf F$ are smooth on all of $\R^3$. Which are always true?`,
          multi: [[R`$\nabla\times(\nabla f)=\mathbf0$`, true], [R`$\nabla\cdot(\nabla\times\mathbf F)=0$`, true], [R`$\nabla\cdot(\nabla f)=0$`, false], [R`The flux of $\nabla\times\mathbf F$ through any closed surface is $0$`, true], [R`If $\nabla\cdot\mathbf F=0$ then $\mathbf F=\nabla f$ for some $f$`, false], [R`If $\nabla\times\mathbf F=\mathbf0$ then $\oint_C\mathbf F\cdot d\mathbf r=0$ for every closed curve`, true]],
          hint: R`Mixed partials commute. Then use the integral theorems.`,
          why: [R`Equal mixed partials give $\nabla\times\nabla f=\mathbf0$ and $\nabla\cdot(\nabla\times\mathbf F)=0$. The second, with the divergence theorem, gives zero flux of a curl.`, R`$\nabla\cdot\nabla f=f_{xx}+f_{yy}+f_{zz}$, which is $6$ for $x^2+y^2+z^2$. $\langle-y,x,0\rangle$ has zero divergence but nonzero curl, so it isn't a gradient.`, R`Zero curl on all of $\R^3$ (no holes) makes $\mathbf F$ conservative.`],
        },
      ],
    },
  });
})();
