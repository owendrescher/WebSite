/* Riemannian Geometry */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  const cl = (a, b, e = 1e-5) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
  /* numeric Christoffel symbols G[k][i][j] and Gauss curvature of a metric g(x,y) = [[E,F],[F,G]] */
  const chris = (g, x, y) => {
    const m = g(x, y), D = m[0][0] * m[1][1] - m[0][1] ** 2, inv = [[m[1][1] / D, -m[0][1] / D], [-m[0][1] / D, m[0][0] / D]];
    const d = [0, 1].map((k) => [0, 1].map((i) => [0, 1].map((j) => (k ? num.d((t) => g(x, t)[i][j], y) : num.d((t) => g(t, y)[i][j], x)))));
    return [0, 1].map((k) => [0, 1].map((i) => [0, 1].map((j) => [0, 1].reduce((s, l) => s + 0.5 * inv[k][l] * (d[i][j][l] + d[j][i][l] - d[l][i][j]), 0))));
  };
  const gaussK = (g, x, y) => {
    const C = chris(g, x, y), a = num.d((t) => chris(g, t, y)[1][0][1], x, 2e-3), b = num.d((t) => chris(g, x, t)[1][0][0], y, 2e-3);
    return -(a - b + C[0][0][1] * C[1][0][0] - C[0][0][0] * C[1][0][1] + C[1][0][1] ** 2 - C[1][0][0] * C[1][1][1]) / g(x, y)[0][0];
  };
  const diag = (a, b) => (x, y) => [[a(x, y), 0], [0, b(x, y)]];
  const pip = (n, d = 1) => { const [a, b] = f.fr(n, d).split("/"), c = a === "1" ? "" : a === "-1" ? "-" : a; return n === 0 ? "0" : b ? (a[0] === "-" ? "-" : "") + R`\frac{${a.replace("-", "") === "1" ? "" : a.replace("-", "")}\pi}{${b}}` : c + R`\pi`; };
  const pia = (n, d = 1) => (n === 0 ? "0" : `${n / f.gcd(n, d)}*pi/${d / f.gcd(n, d)}`);
  /* spherical triangle picture */
  const sph = (labs) => fig.draw(220, 190, [P.circle(110, 95, 80, { c: 0 }), P.ellipse(110, 95, 80, 22, { c: 0, dash: true, w: 1.2 }), P.path("M110 28Q62 62 58 118Q108 138 166 112Q158 60 110 28Z", { c: 1, fill: true, w: 2.4 }), P.text(110, 46, labs[0], { c: 2 }), P.text(74, 108, labs[1], { c: 2 }), P.text(148, 104, labs[2], { c: 2 })], "Geodesic triangle on a sphere");
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => Math.hypot(...a), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

  MQ.add("riemannian", {
    surfaces: {
      guide: {
        ideas: [
          R`**Frenet:** for a unit-speed curve with $\kappa>0$: $T'=\kappa N$, $N'=-\kappa T+\tau B$, $B'=-\tau N$. For any regular curve, $\kappa=\frac{|\gamma'\times\gamma''|}{|\gamma'|^3}$ and $\tau=\frac{\det(\gamma',\gamma'',\gamma''')}{|\gamma'\times\gamma''|^2}$.`,
          R`First form: $E=X_u\cdot X_u$, $F=X_u\cdot X_v$, $G=X_v\cdot X_v$. Second form: $L=X_{uu}\cdot n$, $M=X_{uv}\cdot n$, $N=X_{vv}\cdot n$.`,
          R`The shape operator $S=-dn$ is self-adjoint. Its eigenvalues $k_1,k_2$ are the principal curvatures, $K=k_1k_2=\frac{LN-M^2}{EG-F^2}$ and $H=\frac{k_1+k_2}2=\frac{EN-2FM+GL}{2(EG-F^2)}$.`,
          R`**Theorema Egregium:** $K$ depends only on $E,F,G$ and their derivatives, so local isometries preserve it. $H$ is not preserved.`,
          R`Minimal surface: $H=0$, so $K\le0$. Every compact surface without boundary in $\R^3$ has a point with $K>0$.`,
        ],
        approach: [
          R`For a graph with horizontal tangent plane at $p$, the second form is the Hessian. Then $K=\det$ and $2H=\tr$.`,
          R`Otherwise compute $X_u,X_v,n$, then $E,F,G,L,M,N$.`,
          R`To prove surfaces are not locally isometric, compare $K$. Equal $K$ functions alone do not give an isometry, unless $K$ is constant.`,
          R`For global statements, look at extreme points: where the distance to the origin is largest, the surface curves at least as much as the sphere.`,
        ],
        ex: {
          q: R`Find $K$ and $H$ at the origin for the saddle $z=xy$.`,
          s: [R`The tangent plane at the origin is horizontal, so $E=G=1$, $F=0$ there.`, R`The second form is the Hessian $\begin{pmatrix}0&1\\1&0\end{pmatrix}$, with eigenvalues $\pm1$.`],
          a: R`$K=-1$, $H=0$`,
        },
        traps: [
          R`The Hessian is the second form only where $\nabla z=0$. Elsewhere divide by $\sqrt{1+|\nabla z|^2}$ and use the first form.`,
          R`The sign of $H$ depends on the choice of $n$. The sign of $K$ does not.`,
          R`A cylinder has $K=0$ but is not flat in the everyday sense: $H\ne0$.`,
        ],
        fig: fig.draw(330, 150, [P.path("M20 100Q55 20 90 100", { c: 1 }), P.path("M34 73Q55 47 76 73", { c: 2 }), P.text(55, 126, "K > 0"), P.path("M130 40L130 100M200 40L200 100", { c: 1 }), P.ellipse(165, 40, 35, 10, { c: 2 }), P.ellipse(165, 100, 35, 10, { c: 2 }), P.text(165, 126, "K = 0"), P.path("M235 90Q275 20 315 90", { c: 1 }), P.path("M252 34Q275 78 298 34", { c: 2 }), P.text(275, 126, "K < 0")], "Surfaces with positive, zero and negative curvature"),
        figcap: R`Sign of $K$: both sections bend the same way, one is straight, or they bend in opposite ways.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), b = r.nz(-6, 6), s = a * a + b * b, g = [(t) => a * Math.cos(t), (t) => a * Math.sin(t), (t) => b * t];
          const d1 = (t) => [-a * Math.sin(t), a * Math.cos(t), b], d2 = (t) => [0, 1, 2].map((i) => num.d((s2) => d1(s2)[i], t)), d3 = (t) => [0, 1, 2].map((i) => num.d((s2) => d2(s2)[i], t)), c = cross(d1(0.7), d2(0.7));
          return {
            q: R`Find the curvature and torsion of the helix $\gamma(t)=(${f.co(a)}\cos t,\ ${f.co(a)}\sin t,\ ${f.co(b)}t)$.`, a: [f.fr(a, s), f.fr(b, s)], labels: [R`\kappa`, R`\tau`], v: [nrm(c) / nrm(d1(0.7)) ** 3, dot(c, d3(0.7)) / dot(c, c)],
            why: [R`$|\gamma'|^2=${a}^2+${f.par(b)}^2=${s}$.`, R`$\gamma'\times\gamma''=(${a * b}\sin t,\ ${-a * b}\cos t,\ ${a * a})$, whose square length is $${a * a}\cdot${s}$. So $\kappa=\frac{${a}\sqrt{${s}}}{${s}\sqrt{${s}}}=${f.frac(a, s)}$.`, R`$\det(\gamma',\gamma'',\gamma''')=${a * a * b}$, so $\tau=\frac{${a * a * b}}{${a * a * s}}=${f.frac(b, s)}$. The sign of $\tau$ tells right-handed from left-handed.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), c = r.nz(-5, 5), b = r.int(-4, 4), ds = Math.sqrt((a - c) ** 2 + 4 * b * b), k1 = (a + c + ds) / 2, k2 = (a + c - ds) / 2;
          return {
            q: R`A surface is $z=\frac12\left(${f.lc([a, 2 * b, c], ["x^2", "xy", "y^2"])}\right)$. Find $K$ and $H$ at the origin, with $n=(0,0,1)$.`, a: [a * c - b * b, f.fr(a + c, 2)], labels: ["K", "H"], v: [k1 * k2, (k1 + k2) / 2],
            why: [R`$\nabla z=0$ at the origin, so the first form is the identity and the second form is the Hessian $${f.mat([[a, b], [b, c]])}$.`, R`$K=\det=${a * c}-${b * b}=${a * c - b * b}$.`, R`$H=\frac12\tr=${f.frac(a + c, 2)}$.`],
          };
        },
        (r) => {
          let E, F, G, L, M, N, D; do { E = r.int(1, 5); G = r.int(1, 5); F = r.int(-2, 2); L = r.int(-4, 4); M = r.int(-3, 3); N = r.int(-4, 4); D = E * G - F * F; } while (D < 1 || L * N - M * M === 0);
          const S = f.mmul([[G / D, -F / D], [-F / D, E / D]], [[L, M], [M, N]]), h = E * N - 2 * F * M + G * L;
          return {
            q: R`At a point, $(E,F,G)=(${E},${F},${G})$ and $(L,M,N)=(${L},${M},${N})$. Find the Gauss and mean curvatures.`, a: [f.fr(L * N - M * M, D), f.fr(h, 2 * D)], labels: ["K", "H"], v: [f.det(S), (S[0][0] + S[1][1]) / 2],
            hint: R`The shape operator is $S=\mathrm{I}^{-1}\mathrm{II}$.`,
            why: [R`$EG-F^2=${D}$ and $LN-M^2=${L * N - M * M}$, so $K=${f.frac(L * N - M * M, D)}$.`, R`$EN-2FM+GL=${E * N}${f.sg(-2 * F * M)}${f.sg(G * L)}=${h}$, so $H=\frac{${h}}{2\cdot${D}}=${f.frac(h, 2 * D)}$.`],
          };
        },
        (r) => {
          const s = r.int(1, 4), B = s + r.int(1, 5), [t, c2, nm] = r.pick([[0, 2, "0"], [Math.PI / 3, 1, R`\frac\pi3`], [Math.PI, -2, R`\pi`], [(2 * Math.PI) / 3, -1, R`\frac{2\pi}3`]]), n = c2, d = s * (2 * B + s * c2);
          return {
            lv: 2, q: R`The torus $X(\theta,\phi)=\big((${B}+${f.co(s)}\cos\theta)\cos\phi,\ (${B}+${f.co(s)}\cos\theta)\sin\phi,\ ${f.co(s)}\sin\theta\big)$. What is $K$ where $\theta=${nm}$?`, a: f.fr(n, d), v: gaussK(diag(() => s * s, (x) => (B + s * Math.cos(x)) ** 2), t, 0.3),
            hint: R`The meridian circle has curvature $\frac1{${s}}$. The other principal curvature is $\frac{\cos\theta}{${B}+${f.co(s)}\cos\theta}$.`,
            why: [R`For this torus $K=\frac{\cos\theta}{${f.co(s)}(${B}+${f.co(s)}\cos\theta)}$.`, R`$\cos\theta=${f.frac(c2, 2)}$ gives $K=${f.frac(n, d)}$.`, R`The outer half ($\cos\theta>0$) has $K>0$ and the inner half has $K<0$.`],
          };
        },
        {
          lv: 2, q: R`Which pairs of surfaces are locally isometric (near any two suitably chosen points)?`,
          multi: [[R`A round cylinder and the plane`, true], [R`A cone without its vertex and the plane`, true], [R`The catenoid and the helicoid`, true], [R`The unit sphere and the sphere of radius $2$`, false], [R`The paraboloid $z=x^2+y^2$ and the plane`, false]],
          why: [R`Cylinders and cones unroll onto the plane without stretching.`, R`The catenoid $(\cosh v\cos u,\cosh v\sin u,v)$ and the helicoid $(\sinh v\cos u,\sinh v\sin u,u)$ both have first form $\cosh^2v\,(du^2+dv^2)$.`, R`The spheres have $K=1$ and $\frac14$. The paraboloid has $K>0$ everywhere, so it is nowhere flat.`],
        },
        {
          lv: 2, q: R`$S\subset\R^3$ is a minimal surface ($H=0$) and $K(p)\ne0$. What can you say at $p$?`,
          mc: [R`The surface crosses its tangent plane at $p$, and two perpendicular directions have zero normal curvature`, R`The surface lies on one side of its tangent plane near $p$`, R`$K(p)>0$, because the area is smallest`, R`Both principal curvatures are zero`],
          hint: R`What are the signs of $k_1$ and $k_2$?`,
          why: [R`$k_1=-k_2\ne0$, so $K=-k_1^2<0$: a saddle point, crossing the tangent plane.`, R`By Euler's formula the normal curvature at angle $\theta$ is $k_1\cos^2\theta+k_2\sin^2\theta=k_1\cos2\theta$.`, R`It vanishes at $\theta=\pm45^\circ$, which are perpendicular.`],
        },
        {
          lv: 2, q: R`Order the proof that a compact surface $S\subset\R^3$ without boundary has a point with $K>0$.`,
          order: [R`$|x|^2$ attains its maximum on $S$ at some $p$, by compactness. Let $\rho=|p|>0$`, R`Let $\gamma$ be a unit-speed curve in $S$ with $\gamma(0)=p$. Then $|\gamma(s)|^2$ has a maximum at $0$`, R`First derivative zero: $\gamma'(0)\cdot p=0$, so $n=p/\rho$ is a unit normal at $p$`, R`Second derivative: $2+2\gamma''(0)\cdot p\le0$, so $\gamma''(0)\cdot n\le-\frac1\rho$`, R`So every normal curvature at $p$ is $\le-\frac1\rho$, and $K(p)\ge\frac1{\rho^2}>0$`],
          why: [R`Compactness supplies $p$. The first derivative identifies the normal, which is needed to read the second derivative as a normal curvature.`, R`Two principal curvatures of the same sign and size at least $1/\rho$ multiply to at least $1/\rho^2$.`],
        },
        {
          lv: 3, q: R`Prove: if every point of a connected smooth surface $S\subset\R^3$ is umbilic ($S_p=\lambda(p)\,\id$), then $S$ lies in a plane or a sphere.`,
          proof: {
            model: [R`Work in a parametrization $X(u,v)$ with connected domain and unit normal $n$. The hypothesis says $n_u=-\lambda X_u$ and $n_v=-\lambda X_v$. Here $\lambda=-\frac{n_u\cdot X_u}{X_u\cdot X_u}$ is smooth.`, R`Differentiate: $n_{uv}=-\lambda_vX_u-\lambda X_{uv}$ and $n_{vu}=-\lambda_uX_v-\lambda X_{uv}$. Since $n_{uv}=n_{vu}$, $\lambda_vX_u=\lambda_uX_v$. $X_u,X_v$ are independent, so $\lambda_u=\lambda_v=0$ and $\lambda$ is constant on the patch.`, R`If $\lambda=0$, $n$ is constant and $(X\cdot n)_u=X_u\cdot n=0=(X\cdot n)_v$, so the patch lies in a plane $x\cdot n=c$.`, R`If $\lambda\ne0$, then $(X+\frac1\lambda n)_u=X_u-X_u=0$ and the same for $v$. So $X+\frac1\lambda n=c$ is constant and $|X-c|=\frac1{|\lambda|}$: the patch lies in a sphere.`, R`Cover a path between any two points by finitely many patches. On overlaps $|\lambda|$ agrees, and two planes, or two spheres of the same radius, that share an open piece of $S$ (with the same normals) coincide. So all of $S$ lies in one plane or sphere.`],
            rubric: [R`Differentiates $n_u=-\lambda X_u$ and uses equality of mixed partials to get $\lambda$ constant`, R`Treats $\lambda=0$ and $\lambda\ne0$ separately`, R`Passes from local to global by connectedness`],
          },
        },
      ],
    },

    metrics: {
      guide: {
        ideas: [
          R`A Riemannian metric $g$ is a smoothly varying inner product on each $T_pM$. In coordinates $g=\sum g_{ij}dx^idx^j$ with $(g_{ij})$ symmetric positive definite.`,
          R`Length is $\int|\gamma'|_g\,dt$, and $d(p,q)$ is the infimum over piecewise smooth curves. On a connected $M$ this $d$ is a metric giving the manifold topology.`,
          R`Volume is $\int\sqrt{\det g}\;dx^1\cdots dx^n$. An immersion $F:M\to N$ pulls back a metric: $(F^*g)(v,w)=g(dF\,v,dF\,w)$.`,
          R`The gradient is defined by $g(\nabla f,v)=df(v)$, so $(\nabla f)^i=\sum_jg^{ij}\partial_jf$.`,
          R`**Hyperbolic plane:** $\frac{dx^2+dy^2}{y^2}$ on $y>0$. The maps $z\mapsto\frac{az+b}{cz+d}$ with real $ad-bc=1$ are isometries.`,
        ],
        approach: [
          R`To find an induced metric, substitute the parametrization into $dx^2+dy^2+dz^2$ and collect $du^2$, $du\,dv$, $dv^2$.`,
          R`For rotationally symmetric metrics $dr^2+\phi(r)^2d\theta^2$, circles have length $2\pi\phi(r)$, and the metric closes up smoothly at $r=0$ when $\phi(0)=0$, $\phi'(0)=1$ and $\phi$ is odd.`,
          R`To compare distances, bound the length of every curve from below. One curve only gives an upper bound.`,
        ],
        ex: {
          q: R`Find the distance from $i$ to $ai$, $a>1$, in the hyperbolic upper half-plane.`,
          s: [R`The vertical segment has length $\int_1^a\frac{dy}y=\ln a$.`, R`For any curve from $i$ to $ai$, $\int\frac{\sqrt{\dot x^2+\dot y^2}}{y}dt\ge\int\frac{|\dot y|}{y}dt\ge\ln a$.`],
          a: R`$\ln a$, attained by the vertical segment`,
        },
        traps: [
          R`Raise an index with the **inverse** matrix $g^{ij}$, not $g_{ij}$.`,
          R`The cross term in $E\,du^2+2F\,du\,dv+G\,dv^2$ carries a $2$: the matrix entry is half the coefficient.`,
          R`Completeness depends on the metric, not only on the manifold: $(0,1)$ is incomplete with $dx^2$ but complete with a suitable other metric.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), t = r.pick([0, 1]);
          /* h = a u v + b u  or  a u^2/2... keep derivatives simple */
          const hu = t ? `${2 * a}*u` : `${a}*v+${b}`, hv = t ? `${b}` : `${a}*u`, hT = t ? f.lc([a, b], ["u^2", "v"]) : f.lc([a, b], ["uv", "u"]), huT = t ? f.lc([2 * a], ["u"]) : f.lc([a, b], ["v", ""]), hvT = t ? String(b) : f.lc([a], ["u"]);
          const h = (u, v) => (t ? a * u * u + b * v : a * u * v + b * u), g11 = `1+(${hu})^2`, g12 = `(${hu})*(${hv})`, g22 = `1+(${hv})^2`;
          const ok = [[0.4, 1.2], [-1.1, 0.7]].every(([u, v]) => { const p = num.d((s) => h(s, v), u), q = num.d((s) => h(u, s), v); return cl(MQ.val(g11, { u, v }), 1 + p * p) && cl(MQ.val(g12, { u, v }), p * q) && cl(MQ.val(g22, { u, v }), 1 + q * q); });
          return {
            q: R`$F(u,v)=(u,\ v,\ ${hT})$ maps $\R^2$ into Euclidean $\R^3$. Find the matrix $(g_{ij})$ of the induced metric in coordinates $(u,v)$.`, mat: [[g11, g12], [g12, g22]], v: ok, show: R`$\begin{pmatrix}1+(${huT})^2&(${huT})(${hvT})\\(${huT})(${hvT})&1+(${hvT})^2\end{pmatrix}$`,
            why: [R`$F_u=(1,0,${huT})$ and $F_v=(0,1,${hvT})$.`, R`$g_{11}=F_u\cdot F_u=1+(${huT})^2$, $g_{12}=F_u\cdot F_v=(${huT})(${hvT})$, $g_{22}=1+(${hvT})^2$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = a * r.int(2, 5), w = r.int(1, 9), k = r.pick([0, 1]);
          return k
            ? { q: R`In the hyperbolic metric $\frac{dx^2+dy^2}{y^2}$, find the area of the region $0<x<${w}$, $y>${a}$.`, a: f.fr(w, a), v: num.int((s) => w, 0, 1 / a, 50), why: [R`$\sqrt{\det g}=\frac1{y^2}$.`, R`$\int_0^{${w}}\int_{${a}}^\infty\frac{dy\,dx}{y^2}=${w}\cdot\frac1{${a}}=${f.frac(w, a)}$. The region is unbounded but has finite area.`] }
            : { q: R`In the hyperbolic metric $\frac{dx^2+dy^2}{y^2}$, find the length of the vertical segment from $(${w},${a})$ to $(${w},${b})$, and of the horizontal segment from $(0,${a})$ to $(${w},${a})$.`, a: [`ln(${b / a})`, f.fr(w, a)], labels: [R`\text{vertical}`, R`\text{horizontal}`], v: [num.int((y) => 1 / y, a, b), num.int(() => 1 / a, 0, w, 10)], why: [R`On the vertical segment $ds=\frac{dy}y$: $\int_{${a}}^{${b}}\frac{dy}y=\ln\frac{${b}}{${a}}=\ln${b / a}$.`, R`On the horizontal one $y=${a}$, so $ds=\frac{dx}{${a}}$ and the length is $${f.frac(w, a)}$.`, R`The horizontal segment is **not** the shortest path between its ends. The geodesic is an arc that rises above it.`] };
        },
        (r) => {
          const b = r.int(2, 9), k = r.pick([["sin", "sine"], ["sinh", "sinh"], ["tanh", "tanh"], ["tan", "tan"]])[0], p = r.nz(1, 5);
          return {
            lv: 2, q: R`For which $a>0$ does $g=dr^2+a^2\${k}^2(${b}r)\,d\theta^2$ ($\theta$ of period $${p === 1 ? R`2\pi` : 2 * p + R`\pi`}$) extend to a smooth metric at $r=0$?`.replace(/\\\$\{k\}/, "\\" + k), a: f.fr(1, b * p), v: 1 / (p * num.d((x) => Math[k](b * x), 0)),
            hint: R`Small circles around a smooth point have length about $2\pi r$.`,
            why: [R`The circle at radius $r$ has length $${2 * p}\pi\cdot a\,\${k}(${b}r)\approx${2 * p}\pi\,a\cdot${b}r$.`.replace(/\\\$\{k\}/, "\\" + k), R`This must match $2\pi r$ as $r\to0$, so $${b * p}a=1$.`, R`The function is odd and smooth in $r$, so this is also sufficient: $a=\frac1{${b * p}}$. Any other $a$ gives a cone point.`],
          };
        },
        (r) => {
          let E, F, G, D; do { E = r.int(1, 5); G = r.int(1, 5); F = r.nz(-3, 3); D = E * G - F * F; } while (D < 1);
          const p = r.nz(-5, 5), q = r.int(-5, 5), x = G * p - F * q, y = -F * p + E * q;
          return {
            q: R`At a point, $(g_{ij})=${f.mat([[E, F], [F, G]])}$ and $df=${f.lc([p, q], ["dx^1", "dx^2"])}$. Find the components of $\nabla f$.`, a: [f.fr(x, D), f.fr(y, D)], labels: [R`(\nabla f)^1`, R`(\nabla f)^2`], v: cl((E * x + F * y) / D, p) && cl((F * x + G * y) / D, q) ? [x / D, y / D] : false,
            why: [R`$g^{-1}=\frac1{${D}}${f.mat([[G, -F], [-F, E]])}$.`, R`$\nabla f=g^{-1}${f.vec([p, q])}=\frac1{${D}}${f.vec([x, y])}$.`, R`Check: multiplying by $(g_{ij})$ gives back $(${p},${q})$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 4); let p, q; do { p = r.int(-4, 4); q = r.int(-4, 4); } while (p === q && a === b);
          const s = (p - q) ** 2 + (a - b) ** 2, n = 2 * a * b + s, d = 2 * a * b;
          const t = Math.log(((Math.hypot(p - q, a + b) + Math.hypot(p - q, a - b)) / (Math.hypot(p - q, a + b) - Math.hypot(p - q, a - b))));
          return {
            lv: 2, q: R`Let $d$ be the distance in the hyperbolic upper half-plane between $z=${p ? p + "+" : ""}${f.co(a)}i$ and $w=${q ? q + "+" : ""}${f.co(b)}i$. Compute $\cosh d$.`, a: f.fr(n, d), v: Math.cosh(t),
            hint: R`$\cosh d(z,w)=1+\dfrac{|z-w|^2}{2\,\mathrm{Im}z\,\mathrm{Im}w}$, which is invariant under isometries and correct on the imaginary axis.`,
            why: [R`$|z-w|^2=${(p - q) ** 2}+${(a - b) ** 2}=${s}$ and $2\,\mathrm{Im}z\,\mathrm{Im}w=${d}$.`, R`$\cosh d=1+${f.frac(s, d)}=${f.frac(n, d)}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`Every smooth manifold (second countable, Hausdorff) has a Riemannian metric`, true], [R`Every smooth manifold has a Lorentz metric (signature $(1,n-1)$)`, false], [R`Every compact Riemannian manifold has finite diameter and volume (if connected)`, true], [R`Two metrics on $\R^2$ with the same area form are isometric`, false], [R`If $F:(M,g)\to(N,h)$ is a local isometry, then $d_N(F(p),F(q))\le d_M(p,q)$`, true]],
          why: [R`Positive definite forms can be averaged with a partition of unity. Lorentz forms cannot, and $S^2$ has none: it would give a line field, which needs $\chi=0$.`, R`$dx^2+dy^2$ and $e^{2\phi}dx^2+e^{-2\phi}dy^2$ have the same area form, but usually different curvature.`, R`A local isometry preserves lengths of curves, so it cannot increase distance. It can decrease it, as $\R\to S^1$ shows.`],
        },
        {
          lv: 1, q: R`Order the proof that every smooth manifold $M$ has a Riemannian metric.`,
          order: [R`Cover $M$ by charts $(U_i,\varphi_i)$ and take a subordinate smooth partition of unity $\{\rho_i\}$`, R`On $U_i$ let $g_i$ be the pullback by $\varphi_i$ of the Euclidean inner product`, R`Define $g=\sum_i\rho_ig_i$, a locally finite sum of smooth symmetric tensors`, R`At each $p$ all $\rho_i(p)\ge0$ and some $\rho_j(p)>0$, so $g_p(v,v)\ge\rho_j(p)g_j(v,v)>0$ for $v\ne0$, and $g$ is a metric`],
          why: [R`Positivity is checked last, and uses that positive definite forms make a convex set.`],
        },
        {
          lv: 3, q: R`$M$ is a connected Riemannian manifold and $d(p,q)$ is the infimum of lengths of piecewise smooth curves. Prove $d(p,q)>0$ if $p\ne q$.`,
          proof: {
            model: [R`Take a chart $\varphi:U\to\R^n$ with $\varphi(p)=0$ and $r>0$ such that the closed ball $\bar B_r$ is inside $\varphi(U)$ and $q\notin\varphi^{-1}(\bar B_r)$ (possible as $M$ is Hausdorff and $p\neq q$).`, R`The function $(x,v)\mapsto g_x(v,v)$ is continuous and positive on the compact set $\bar B_r\times S^{n-1}$, so it has a minimum $c^2>0$. By scaling, $|v|_g\ge c|v|_{euc}$ for all $x\in\bar B_r$ and all $v$.`, R`Let $\gamma:[0,1]\to M$ join $p$ to $q$. It must leave $\varphi^{-1}(B_r)$. Let $t_0$ be the first time with $|\varphi(\gamma(t_0))|=r$.`, R`On $[0,t_0]$ the curve stays in $\varphi^{-1}(\bar B_r)$, so $L_g(\gamma)\ge\int_0^{t_0}|\gamma'|_gdt\ge c\int_0^{t_0}|(\varphi\gamma)'|_{euc}dt\ge cr$.`, R`This holds for every $\gamma$, so $d(p,q)\ge cr>0$.`],
            rubric: [R`Compares $g$ with the Euclidean metric on a compact coordinate ball`, R`Gets a uniform constant from compactness`, R`Uses the first exit time, so the bound covers **all** curves`],
          },
        },
      ],
    },

    connections: {
      guide: {
        ideas: [
          R`A connection satisfies $\nabla_{hX}Y=h\nabla_XY$ and $\nabla_X(hY)=(Xh)Y+h\nabla_XY$. In coordinates $\nabla_{\partial_i}\partial_j=\sum_k\Gamma^k_{ij}\partial_k$.`,
          R`**Levi-Civita:** there is exactly one connection that is metric, $X\langle Y,Z\rangle=\langle\nabla_XY,Z\rangle+\langle Y,\nabla_XZ\rangle$, and torsion-free, $\nabla_XY-\nabla_YX=[X,Y]$.`,
          R`$\Gamma^k_{ij}=\frac12\sum_lg^{kl}\left(\partial_ig_{jl}+\partial_jg_{il}-\partial_lg_{ij}\right)$, symmetric in $i,j$.`,
          R`$V$ along $\gamma$ is **parallel** if $\frac{DV}{dt}=0$. Parallel transport for a metric connection is a linear isometry $T_{\gamma(a)}M\to T_{\gamma(b)}M$.`,
          R`On a surface, transport around the boundary of a disk $\Omega$ rotates vectors by $\int_\Omega K\,dA$.`,
        ],
        approach: [
          R`For diagonal metrics only three patterns occur: $\Gamma^i_{ii}=\frac{\partial_ig_{ii}}{2g_{ii}}$, $\Gamma^i_{ij}=\frac{\partial_jg_{ii}}{2g_{ii}}$, $\Gamma^i_{jj}=-\frac{\partial_ig_{jj}}{2g_{ii}}$.`,
          R`To compute $\nabla_XY$: differentiate the components of $Y$ along $X$, then add $\Gamma^k_{ij}X^iY^j$.`,
          R`For surfaces in $\R^3$: differentiate in $\R^3$ and project to the tangent plane.`,
        ],
        ex: {
          q: R`Find the Christoffel symbols of the Euclidean plane in polar coordinates, $g=dr^2+r^2d\theta^2$.`,
          s: [R`Only $g_{\theta\theta}=r^2$ is not constant, and it depends on $r$.`, R`$\Gamma^r_{\theta\theta}=-\frac12\partial_r(r^2)=-r$.`, R`$\Gamma^\theta_{r\theta}=\frac{\partial_r(r^2)}{2r^2}=\frac1r$. The rest are $0$.`],
          a: R`$\Gamma^r_{\theta\theta}=-r$, $\Gamma^\theta_{r\theta}=\Gamma^\theta_{\theta r}=\frac1r$`,
        },
        traps: [
          R`The $\Gamma^k_{ij}$ are not a tensor. They can be nonzero in flat space and vanish at any chosen point in normal coordinates.`,
          R`$\nabla_XY$ at $p$ depends only on $X_p$, but on $Y$ **near** $p$ (along a curve tangent to $X_p$).`,
          R`Torsion-free means $\nabla_XY-\nabla_YX=[X,Y]$, not $0$.`,
        ],
        fig: sph(["α", "β", "γ"]),
        figcap: R`Carrying a vector round this triangle turns it by the enclosed curvature, $\alpha+\beta+\gamma-\pi$ on the unit sphere.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 5), c = r.pick([
            [k === 1 ? "r" : `r^{${k}}`, `-${k}*r^${2 * k - 1}`, `${k}/r`, (x) => x ** k, R`\phi'=${k}r^{${k - 1}}`],
            [`e^{${k}r}`, `-${k}*e^(${2 * k}r)`, `${k}`, (x) => Math.exp(k * x), R`\phi'=${k}e^{${k}r}`],
            [R`\cosh(${k}r)`, `-${k}*cosh(${k}r)*sinh(${k}r)`, `${k}*tanh(${k}r)`, (x) => Math.cosh(k * x), R`\phi'=${k}\sinh(${k}r)`],
            [`(1+${k}r^2)`, `-${2 * k}r*(1+${k}r^2)`, `${2 * k}r/(1+${k}r^2)`, (x) => 1 + k * x * x, R`\phi'=${2 * k}r`],
          ]);
          const g = diag(() => 1, (x) => c[3](x) ** 2), ok = [0.6, 1.1].every((x) => { const C = chris(g, x, 0.2); return cl(C[0][1][1], MQ.val(c[1], { r: x })) && cl(C[1][0][1], MQ.val(c[2], { r: x })); });
          return {
            q: R`For $g=dr^2+\phi(r)^2d\theta^2$ with $\phi(r)=${c[0]}$, find $\Gamma^r_{\theta\theta}$ and $\Gamma^\theta_{r\theta}$.`, a: [c[1], c[2]], labels: [R`\Gamma^r_{\theta\theta}`, R`\Gamma^\theta_{r\theta}`], v: ok,
            hint: R`In terms of $\phi$ these are $-\phi\phi'$ and $\phi'/\phi$.`,
            why: [R`$g_{rr}=1$ and $g_{\theta\theta}=\phi^2$ depends only on $r$.`, R`$\Gamma^r_{\theta\theta}=-\frac12\partial_r(\phi^2)=-\phi\phi'$ and $\Gamma^\theta_{r\theta}=\frac{\partial_r(\phi^2)}{2\phi^2}=\frac{\phi'}\phi$.`, R`Here $${c[4]}$, so $\Gamma^r_{\theta\theta}=${MQ.tex(c[1])}$ and $\Gamma^\theta_{r\theta}=${MQ.tex(c[2])}$.`],
          };
        },
        (r) => {
          const k = 2 * r.nz(-4, 4), h = k / 2, g = diag((x, y) => y ** k, (x, y) => y ** k), C = chris(g, 0.3, 1.2), cc = [C[0][0][1], C[1][0][0], C[1][1][1]], A = [`${h}/y`, `${-h}/y`, `${h}/y`];
          return {
            lv: 2, q: R`On $y>0$ let $g=y^{${k}}(dx^2+dy^2)$. Find $\Gamma^x_{xy}$, $\Gamma^y_{xx}$ and $\Gamma^y_{yy}$.`, a: A, labels: [R`\Gamma^x_{xy}`, R`\Gamma^y_{xx}`, R`\Gamma^y_{yy}`], v: A.every((s, i) => cl(MQ.val(s, { y: 1.2 }), cc[i])),
            why: [R`Here $g_{xx}=g_{yy}=y^{${k}}$, and $\partial_y(y^{${k}})/(2y^{${k}})=\frac{${k}}{2y}=${h < 0 ? "-" : ""}\frac{${Math.abs(h)}}y$.`, R`$\Gamma^x_{xy}=\frac{\partial_yg_{xx}}{2g_{xx}}$ and $\Gamma^y_{yy}=\frac{\partial_yg_{yy}}{2g_{yy}}$ both equal this.`, R`$\Gamma^y_{xx}=-\frac{\partial_yg_{xx}}{2g_{yy}}$ is its negative.${k === -2 ? " This is the hyperbolic plane." : ""}`],
          };
        },
        (r) => {
          const r0 = r.int(1, 4), X = [r.nz(-3, 3), r.nz(-3, 3)], a = r.nz(-3, 3), b = r.nz(-3, 3), Y = [a * r0, b];
          /* Y = a r d_r + b d_theta, at r = r0 */
          const o1 = X[0] * a - r0 * X[1] * Y[1], n2 = X[0] * Y[1] + X[1] * Y[0], C = chris(diag(() => 1, (x) => x * x), r0, 0.4);
          return {
            lv: 2, q: R`In the plane with polar coordinates, let $X=${f.lc(X, [R`\partial_r`, R`\partial_\theta`])}$ and $Y=${f.lc([a, b], [R`r\,\partial_r`, R`\partial_\theta`])}$. Find the components of $\nabla_XY$ at $r=${r0}$.`, a: [String(o1), f.fr(n2, r0)], labels: [R`\partial_r`, R`\partial_\theta`],
            v: [0, 1].map((k) => (k ? 0 : X[0] * a) + [0, 1].reduce((s, i) => s + [0, 1].reduce((t, j) => t + C[k][i][j] * X[i] * Y[j], 0), 0)),
            hint: R`$\Gamma^r_{\theta\theta}=-r$ and $\Gamma^\theta_{r\theta}=\frac1r$.`,
            why: [R`$(\nabla_XY)^r=X(Y^r)+\Gamma^r_{\theta\theta}X^\theta Y^\theta=${f.par(X[0])}\cdot${f.par(a)}-${r0}\cdot${f.par(X[1])}\cdot${f.par(b)}=${o1}$.`, R`$(\nabla_XY)^\theta=X(Y^\theta)+\frac1r(X^rY^\theta+X^\theta Y^r)=0+\frac1{${r0}}\left(${X[0] * Y[1]}${f.sg(X[1] * Y[0])}\right)=${f.frac(n2, r0)}$.`],
          };
        },
        (r) => {
          const R0 = r.int(1, 4), k = r.pick([1, 2, 3, 4, 5, 6]), n = k, sg = r.pick([1, -1]);
          return {
            lv: 2, q: R`A surface has constant curvature $K=${f.frac(sg, R0 * R0)}$. A vector is parallel transported once counter-clockwise around the boundary of a disk of area $${pip(n * R0 * R0, 6)}$. Through what angle (counter-clockwise positive) has it turned?`, a: pia(sg * n, 6), v: (sg / (R0 * R0)) * ((n * R0 * R0 * Math.PI) / 6), show: "$" + pip(sg * n, 6) + "$",
            why: [R`Holonomy around the boundary of a disk is rotation by $\int K\,dA$.`, R`$K$ is constant: $${f.frac(sg, R0 * R0)}\cdot${pip(n * R0 * R0, 6)}=${pip(sg * n, 6)}$.`, sg > 0 ? R`On a sphere the vector turns in the same sense as the loop.` : R`With negative curvature it turns against the sense of the loop.`],
          };
        },
        {
          lv: 2, q: R`$G$ is a Lie group with a bi-invariant metric, and $X,Y$ are left-invariant fields. What is $\nabla_XY$ for the Levi-Civita connection?`,
          mc: [R`$\frac12[X,Y]$`, R`$0$`, R`$[X,Y]$`, R`$\frac12\left(XY+YX\right)$`],
          hint: R`Bi-invariance gives $\langle[X,Y],Z\rangle=\langle X,[Y,Z]\rangle$. Use the Koszul formula, or first find $\nabla_XX$.`,
          why: [R`Inner products of left-invariant fields are constant, so Koszul reads $2\langle\nabla_XY,Z\rangle=\langle[X,Y],Z\rangle-\langle[Y,Z],X\rangle+\langle[Z,X],Y\rangle$.`, R`Bi-invariance gives $\langle[Z,X],Y\rangle=\langle Z,[X,Y]\rangle$ and $\langle[Y,Z],X\rangle=\langle[X,Y],Z\rangle$, so the sum is $\langle[X,Y],Z\rangle$.`, R`The option $0$ is a metric connection but has torsion $-[X,Y]$. The option $[X,Y]$ has torsion $+[X,Y]$.`],
        },
        {
          lv: 2, q: R`Which statements about the Levi-Civita connection are true?`,
          multi: [[R`If $|V|$ is constant along $\gamma$, then $\left\langle\frac{DV}{dt},V\right\rangle=0$`, true], [R`Two parallel fields along $\gamma$ make a constant angle`, true], [R`If $\Gamma^k_{ij}(p)=0$ for all $i,j,k$ in some chart, then the curvature vanishes at $p$`, false], [R`A nonzero vector field $V$ with $\nabla V=0$ has constant length on a connected $M$`, true], [R`Parallel transport between two points is independent of the path`, false]],
          why: [R`$\frac{d}{dt}\langle V,W\rangle=\langle\frac{DV}{dt},W\rangle+\langle V,\frac{DW}{dt}\rangle$ gives the first, second and fourth.`, R`In normal coordinates $\Gamma(p)=0$ always. Curvature involves derivatives of $\Gamma$.`, R`Path dependence is exactly what curvature measures. On the sphere, different paths give different results.`],
        },
        {
          lv: 2, q: R`Order the uniqueness half of the Levi-Civita theorem.`,
          order: [R`Let $\nabla$ be metric and torsion-free. Write $X\langle Y,Z\rangle=\langle\nabla_XY,Z\rangle+\langle Y,\nabla_XZ\rangle$ and its two cyclic versions`, R`Add the first two and subtract the third`, R`Replace each $\nabla_AB-\nabla_BA$ that appears by $[A,B]$, using zero torsion`, R`The result gives $2\langle\nabla_XY,Z\rangle$ in terms of $g$ and brackets only`, R`$Z$ is arbitrary and $g$ is nondegenerate, so $\nabla_XY$ is determined`],
          why: [R`The torsion condition can only be used after the combination creates differences such as $\nabla_XZ-\nabla_ZX$.`, R`The formula obtained is Koszul's. It also defines the connection for the existence half.`],
        },
        {
          lv: 2, q: R`Let $\nabla$ be a connection on $(M,g)$. Prove: if $\nabla$ is compatible with $g$, then parallel transport along any smooth curve is a linear isometry.`,
          proof: {
            model: [R`Let $\gamma:[a,b]\to M$. In a chart, $\frac{DV}{dt}=0$ reads $\dot V^k+\sum\Gamma^k_{ij}(\gamma)\dot\gamma^iV^j=0$, a **linear** ODE. So for each $v\in T_{\gamma(a)}M$ there is a unique parallel $V$ on $[a,b]$ with $V(a)=v$ (patching finitely many charts). Let $P(v)=V(b)$.`, R`Sums and multiples of parallel fields are parallel, so by uniqueness $P$ is linear. Transport along the reversed curve inverts it, so $P$ is an isomorphism.`, R`Compatibility gives, for fields along $\gamma$, $\frac{d}{dt}\langle V,W\rangle=\left\langle\frac{DV}{dt},W\right\rangle+\left\langle V,\frac{DW}{dt}\right\rangle$.`, R`If $V,W$ are parallel the right side is $0$, so $\langle V,W\rangle$ is constant: $\langle P(v),P(w)\rangle=\langle v,w\rangle$.`],
            rubric: [R`Explains existence and uniqueness through a linear ODE`, R`Shows linearity and invertibility`, R`Uses the product rule along $\gamma$ to get constant inner products`],
          },
        },
      ],
    },

    geodesics: {
      guide: {
        ideas: [
          R`A geodesic satisfies $\frac{D\gamma'}{dt}=0$, that is $\ddot x^k+\sum\Gamma^k_{ij}\dot x^i\dot x^j=0$. Its speed is constant. It is determined by $\gamma(0)$ and $\gamma'(0)$.`,
          R`$\exp_p(v)=\gamma_v(1)$, with $d(\exp_p)_0=\id$. In normal coordinates at $p$, $g_{ij}(p)=\delta_{ij}$ and $\Gamma^k_{ij}(p)=0$.`,
          R`**Gauss lemma:** radial geodesics from $p$ meet geodesic spheres orthogonally. So geodesics are **locally** length-minimizing, and every minimizing curve (with constant speed) is a geodesic.`,
          R`**Hopf-Rinow** ($M$ connected): equivalent are: $(M,d)$ is complete; $\exp_p$ is defined on all of $T_pM$ for one $p$ (or all $p$); closed bounded sets are compact. Then any two points are joined by a minimizing geodesic.`,
          R`**Clairaut:** on a surface of revolution, $\rho\cos\alpha$ is constant on a geodesic, where $\rho$ is the distance to the axis and $\alpha$ the angle with the parallel.`,
        ],
        approach: [
          R`Use symmetry before solving ODEs: the fixed set of an isometry is totally geodesic, so if it is a curve, it is a geodesic.`,
          R`Use conserved quantities: speed, and $g(\gamma',X)$ for a Killing field $X$ (Clairaut is the rotation field).`,
          R`To show uniqueness or rigidity, compare initial position and velocity.`,
        ],
        ex: {
          q: R`Find the geodesics of the hyperbolic upper half-plane.`,
          s: [R`Reflection $x\mapsto-x$ is an isometry with fixed set the $y$-axis, so the $y$-axis is a geodesic.`, R`Isometries $\frac{az+b}{cz+d}$ send it to vertical lines and to semicircles centered on the $x$-axis.`, R`There is one of these through every point in every direction, so there are no others.`],
          a: R`Vertical lines and semicircles centered on $y=0$`,
          fig: fig.plot({ x: [-3.4, 3.4], y: [0, 3.2], equal: true, w: 300, nonum: true, par: [{ x: (t) => 2 * Math.cos(t), y: (t) => 2 * Math.sin(t), t: [0, 3.1416], c: 1 }, { x: (t) => 1.5 + Math.cos(t), y: (t) => Math.sin(t), t: [0, 3.1416], c: 3 }], segs: [[-2.6, 0, -2.6, 3.2, { c: 2 }]] }),
        },
        traps: [
          R`Geodesics need not minimize globally: a great circle arc longer than $\pi$ on $S^2$.`,
          R`Geodesics have constant speed. A reparametrized geodesic traces the same path but fails the equation.`,
          R`Minimizing geodesics may exist between all points of an incomplete manifold (an open disk), so the last part of Hopf-Rinow has no converse.`,
        ],
      },
      qs: [
        (r) => {
          const c = r.int(-3, 3); let t, x1, y1, x2, y2;
          t = r.pick([[3, 4, 5], [5, 12, 13], [1, 7, 50], [1, 2, 5]]);
          const [a, b] = r.shuffle(t.slice(0, 2)), s1 = r.pick([1, -1]); x1 = c + s1 * a; y1 = b; x2 = c + (a === b ? -s1 : r.pick([1, -1])) * b; y2 = a;
          const s = a * a + b * b;
          return {
            q: R`The hyperbolic geodesic in the upper half-plane through $(${x1},${y1})$ and $(${x2},${y2})$ is a semicircle centered on the $x$-axis. Find its center $(c,0)$ and the square of its Euclidean radius.`, a: [c, s], labels: ["c", R`\rho^2`], v: [(x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1) / (2 * (x2 - x1)), ((x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1) / (2 * (x2 - x1)) - x1) ** 2 + y1 * y1],
            why: [R`The center is equidistant from both points: $(${x1}-c)^2+${y1 * y1}=(${x2}-c)^2+${y2 * y2}$.`, R`Expanding, $${2 * (x2 - x1)}c=${x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1}$, so $c=${c}$.`, R`$\rho^2=${(x1 - c) ** 2}+${y1 * y1}=${s}$.`],
          };
        },
        (r) => {
          const q = r.int(2, 7), p = r.int(1, q - 1), m = r.int(1, 4) * q, k = r.int(2, 4), R2 = m * k, D = f.gcd(p, q);
          return {
            lv: 2, q: R`On a surface of revolution, a geodesic crosses the parallel of radius $${m}$ at an angle $\alpha$ to that parallel with $\cos\alpha=\frac{${p / D}}{${q / D}}$. What is the closest it can come to the axis, and what is $\cos\alpha$ where the parallel has radius $${R2}$?`,
            a: [f.fr(m * p, q), f.fr(p, q * k)], labels: [R`\rho_{\min}`, R`\cos\alpha`], v: ((z) => [z, z / R2])(m * Math.cos(Math.acos(p / q))),
            hint: R`$\rho\cos\alpha$ is constant, and $\cos\alpha\le1$.`,
            why: [R`Clairaut's constant is $${m}\cdot\frac{${p / D}}{${q / D}}=${f.frac(m * p, q)}$.`, R`Since $\cos\alpha\le1$, $\rho\ge${f.frac(m * p, q)}$, with equality when the geodesic is tangent to a parallel.`, R`At $\rho=${R2}$: $\cos\alpha=\frac{${m * p / q}}{${R2}}=${f.frac(p, q * k)}$.`],
          };
        },
        (r) => {
          const r0 = r.int(1, 3), w = r.nz(-3, 3), u = r.nz(-3, 3), n = r.int(1, 3), c = r.pick([[n === 1 ? "r" : `r^{${n}}`, r0 ** n, n * r0 ** (n - 1), (x) => x ** n], [`(1+r^2)`, 1 + r0 * r0, 2 * r0, (x) => 1 + x * x]]), A = c[1] * c[2] * w * w, C = chris(diag(() => 1, (x) => c[3](x) ** 2), r0, 0.1), B = f.fr(-2 * c[2] * u * w, c[1]);
          return {
            lv: 2, q: R`$g=dr^2+\phi(r)^2d\theta^2$ with $\phi=${c[0]}$. A geodesic has $r=${r0}$, $\dot r=${u}$, $\dot\theta=${w}$ at some moment. Find $\ddot r$ and $\ddot\theta$ there.`, a: [A, B], labels: [R`\ddot r`, R`\ddot\theta`], v: [-C[0][1][1] * w * w, -2 * C[1][0][1] * u * w],
            hint: R`The equations are $\ddot r=\phi\phi'\dot\theta^2$ and $\ddot\theta=-2\frac{\phi'}\phi\dot r\dot\theta$.`,
            why: [R`$\phi(${r0})=${c[1]}$ and $\phi'(${r0})=${c[2]}$.`, R`$\ddot r=\phi\phi'\dot\theta^2=${c[1]}\cdot${c[2]}\cdot${w * w}=${A}$.`, R`$\ddot\theta=-2\cdot\frac{${c[2]}}{${c[1]}}\cdot${f.par(u)}\cdot${f.par(w)}=${f.frac(-2 * c[2] * u * w, c[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), R0 = r.int(1, 5);
          const c = r.pick([
            [R`the flat torus $\R^2/(${a}\Z\times${b}\Z)$`, f.fr(Math.min(a, b), 2), f.rootA(a * a + b * b) + "/2", f.frac(Math.min(a, b), 2), R`\frac{${f.root(a * a + b * b)}}2`, [R`Geodesics are straight lines mod the lattice. The shortest closed one has length $${Math.min(a, b)}$, and geodesics stop minimizing halfway round it.`, R`The farthest point from $0$ is the center of the rectangle, at distance $\frac12\sqrt{${a * a}+${b * b}}$.`]],
            [R`the sphere $S^2$ of radius $${R0}$`, `${R0}pi`, `${R0}pi`, f.co(R0) + R`\pi`, f.co(R0) + R`\pi`, [R`All geodesics from $p$ meet at the antipode, at distance $${f.co(R0)}\pi$, and minimize until then.`, R`The antipode is also the farthest point.`]],
            [R`$\R P^2$ obtained from the sphere of radius $${R0}$`, `${R0}pi/2`, `${R0}pi/2`, pip(R0, 2), pip(R0, 2), [R`A great semicircle becomes a closed geodesic of length $${f.co(R0)}\pi$, so geodesics minimize up to $${pip(R0, 2)}$.`, R`No point is farther from $[x]$ than the images of the equator, at distance $${pip(R0, 2)}$.`]],
          ]);
          return { lv: 2, q: R`Find the injectivity radius and the diameter of ${c[0]}.`, a: [c[1], c[2]], labels: [R`\text{inj}`, R`\text{diam}`], why: [...c[5], R`So the injectivity radius is $${c[3]}$ and the diameter is $${c[4]}$.`] };
        },
        {
          lv: 2, q: R`Which connected Riemannian manifolds are complete?`,
          multi: [[R`The hyperbolic plane`, true], [R`$\R^2\setminus\{0\}$ with the Euclidean metric`, false], [R`Any closed embedded submanifold of $\R^n$ with the induced metric`, true], [R`The open unit disk with $\frac{4(dx^2+dy^2)}{(1-x^2-y^2)^2}$`, true], [R`The open unit disk with the Euclidean metric`, false]],
          why: [R`Straight lines run into the missing point or the edge in finite time for the second and fifth.`, R`In a closed submanifold, intrinsic distance is at least Euclidean distance. So intrinsic Cauchy sequences converge in $\R^n$, to a point of the submanifold.`, R`The fourth is the Poincaré model of the hyperbolic plane. Its isometry group is transitive, so geodesics can always be extended by a uniform amount.`],
        },
        {
          lv: 2, q: R`**Claim:** a geodesic $\gamma:[0,L]\to M$ always minimizes length. Which step fails?`,
          mc: [R`By the Gauss lemma, each point has a ball in which radial geodesics are the shortest paths`, R`By compactness, $[0,L]$ splits into short pieces on each of which $\gamma$ is minimizing`, R`A concatenation of minimizing pieces is minimizing between its endpoints`, R`So $\gamma$ minimizes length from $\gamma(0)$ to $\gamma(L)$`], keep: true, ans: 2,
          why: [R`Steps 1 and 2 are the correct statement that geodesics are locally minimizing.`, R`Minimizing on each piece does not control shortcuts between points on different pieces. On $S^2$, two arcs of length $2$ on one great circle make an arc of length $4>\pi$, and the other way round is shorter.`],
        },
        {
          lv: 3, q: R`$M$ is complete, connected and noncompact. Order the proof that for every $p$ there is a **ray**: a unit-speed geodesic $\gamma:[0,\infty)\to M$ from $p$ with $d(p,\gamma(t))=t$ for all $t$.`,
          order: [R`By Hopf-Rinow $M$ is unbounded, since closed bounded sets are compact. Pick $q_n$ with $t_n=d(p,q_n)\to\infty$`, R`Let $\gamma_n(t)=\exp_p(tv_n)$, $|v_n|=1$, be a minimizing geodesic from $p$ to $q_n$`, R`The unit sphere in $T_pM$ is compact, so pass to a subsequence with $v_n\to v$`, R`Let $\gamma(t)=\exp_p(tv)$. Fix $t\ge0$. For large $n$, $t\le t_n$ and $d(p,\gamma_n(t))=t$`, R`Let $n\to\infty$: $\gamma_n(t)\to\gamma(t)$ by continuity of $\exp_p$, so $d(p,\gamma(t))=t$`],
          why: [R`Completeness is used twice: for minimizing geodesics to exist, and for $\exp_p$ to be defined on all of $T_pM$.`, R`Subsegments of minimizing geodesics are minimizing, which gives $d(p,\gamma_n(t))=t$.`],
        },
        {
          lv: 3, q: R`$F,G:M\to N$ are isometries (or local isometries) of Riemannian manifolds, $M$ connected. Prove: if $F(p)=G(p)$ and $dF_p=dG_p$ for one $p$, then $F=G$.`,
          proof: {
            model: [R`Let $A=\{q\in M:F(q)=G(q),\ dF_q=dG_q\}$. It contains $p$, and it is closed by continuity of $F,G,dF,dG$.`, R`Local isometries preserve the metric, hence the Levi-Civita connection, so they send geodesics to geodesics. Thus $F(\exp_q(v))=\exp_{F(q)}(dF_qv)$ wherever $\exp_q(v)$ is defined.`, R`Let $q\in A$. Choose $\varepsilon$ such that $\exp_q$ is a diffeomorphism from $B_\varepsilon(0)\subset T_qM$ onto a neighborhood $U$ of $q$. For $x=\exp_q(v)\in U$: $F(x)=\exp_{F(q)}(dF_qv)=\exp_{G(q)}(dG_qv)=G(x)$.`, R`So $F=G$ on the open set $U$, and therefore $dF=dG$ on $U$. Hence $U\subseteq A$ and $A$ is open.`, R`$M$ is connected and $A$ is nonempty, open and closed, so $A=M$.`],
            rubric: [R`Uses naturality of the exponential map`, R`Defines the agreement set to include the differentials`, R`Shows it is open with normal neighborhoods, and closed`, R`Concludes by connectedness`],
          },
        },
      ],
    },

    curvature: {
      guide: {
        ideas: [
          R`$R(X,Y)Z=\nabla_X\nabla_YZ-\nabla_Y\nabla_XZ-\nabla_{[X,Y]}Z$ is a tensor. It vanishes near $p$ iff the metric is locally Euclidean there.`,
          R`Symmetries of $\langle R(X,Y)Z,W\rangle$: skew in $X,Y$, skew in $Z,W$, symmetric under swapping the pairs, and $R(X,Y)Z+R(Y,Z)X+R(Z,X)Y=0$.`,
          R`**Sectional:** $K(X,Y)=\frac{\langle R(X,Y)Y,X\rangle}{|X|^2|Y|^2-\langle X,Y\rangle^2}$. All sectional curvatures together determine $R$. $\mathrm{Ric}(X,X)=\sum_iK(X,e_i)$ for a unit $X$ and orthonormal $e_i\perp X$. Scalar curvature is the trace of $\mathrm{Ric}$.`,
          R`Surfaces: $dr^2+\phi^2d\theta^2$ has $K=-\frac{\phi''}\phi$, and $e^{2u}(dx^2+dy^2)$ has $K=-e^{-2u}(u_{xx}+u_{yy})$.`,
          R`**Gauss equation:** for a hypersurface in $\R^{n+1}$, in principal directions $K(e_i,e_j)=k_ik_j$.`,
        ],
        approach: [
          R`For a $2$-dimensional metric, put it in one of the two special forms and use the formula.`,
          R`Use symmetry: constant curvature if the isometry group acts transitively on tangent $2$-planes.`,
          R`For products, planes mixing the factors have curvature $0$.`,
          R`For hypersurfaces, diagonalize the shape operator.`,
        ],
        ex: {
          q: R`Compute $K$ for the hyperbolic metric $\frac{dx^2+dy^2}{y^2}$.`,
          s: [R`$e^{2u}=y^{-2}$, so $u=-\ln y$.`, R`$u_{xx}+u_{yy}=\frac1{y^2}$.`, R`$K=-e^{-2u}\cdot\frac1{y^2}=-y^2\cdot\frac1{y^2}$.`],
          a: R`$K=-1$`,
        },
        traps: [
          R`Books differ on the sign of $R(X,Y)Z$. Check that the unit sphere comes out with $K=+1$.`,
          R`Positive Ricci curvature is weaker than positive sectional curvature: $S^2\times S^2$.`,
          R`Scaling $g$ by $c^2$ multiplies $K$ by $\frac1{c^2}$, leaves $\mathrm{Ric}$ (as a bilinear form) unchanged and multiplies scalar curvature by $\frac1{c^2}$.`,
        ],
      },
      qs: [
        (r) => {
          const k = r.int(2, 5), c = r.pick([
            [`r^{${k}}`, `${-k * (k - 1)}/r^2`, (x) => x ** k, R`\phi''=${k * (k - 1)}r^{${k - 2}}`],
            [R`\sinh(${k}r)`, `${-k * k}`, (x) => Math.sinh(k * x), R`\phi''=${k * k}\sinh(${k}r)`],
            [R`e^{-${k}r}`, `${-k * k}`, (x) => Math.exp(-k * x), R`\phi''=${k * k}e^{-${k}r}`],
            [`1+${k}r^2`, `${-2 * k}/(1+${k}r^2)`, (x) => 1 + k * x * x, R`\phi''=${2 * k}`],
            [R`\sin(${k}r)`, `${k * k}`, (x) => Math.sin(k * x), R`\phi''=-${k * k}\sin(${k}r)`],
            [R`e^{r^2}`, `-2-4r^2`, (x) => Math.exp(x * x), R`\phi''=(2+4r^2)e^{r^2}`],
            [R`\ln r`, `1/(r^2*ln(r))`, (x) => Math.log(x), R`\phi''=-\frac1{r^2}`],
          ]);
          const at = c[0] === R`\ln r` ? [1.6, 2.1, 2.7] : c[0].startsWith(R`\sin(`) ? [0.21, 0.35, 0.42] : [0.6, 1.1, 1.4];
          return {
            q: R`Find the Gauss curvature of $dr^2+\phi(r)^2d\theta^2$ with $\phi(r)=${c[0]}$.`, a: c[1], v: (x) => gaussK(diag(() => 1, (s) => c[2](s) ** 2), x, 0.3), in: "r", at, dom: "pos",
            hint: R`$K=-\phi''/\phi$.`, why: [R`$${c[3]}$.`, R`$K=-\frac{\phi''}{\phi}=${MQ.tex(c[1])}$.`],
          };
        },
        (r) => {
          let k; do k = r.nz(-6, 6); while (k === -2); const p = k + 2, A = p > 0 ? `${k}/(2*y^${p})` : `${k}*y^${-p}/2`;
          return {
            lv: 2, q: R`Find the Gauss curvature of $g=y^{${k}}(dx^2+dy^2)$ on $y>0$.`, a: A, in: "y", v: (y) => gaussK((a, b) => [[b ** k, 0], [0, b ** k]], 0.2, y), dom: "pos",
            hint: R`Write $y^{${k}}=e^{2u}$.`, show: p > 0 ? R`$${k % 2 ? R`\frac{${k}}{2y${p > 1 ? `^{${p}}` : ""}}` : k === 2 ? R`\frac{1}{y^{${p}}}` : R`\frac{${k / 2}}{y${p > 1 ? `^{${p}}` : ""}}`}$` : R`$${f.frac(k, 2)}y${p < -1 ? `^{${-p}}` : ""}$`,
            why: [R`$u=\frac{${k}}2\ln y$, so $u_{xx}+u_{yy}=-\frac{${k}}{2y^2}$.`, R`$K=-e^{-2u}(u_{xx}+u_{yy})=y^{${-k}}\cdot\frac{${k}}{2y^2}=${f.frac(k, 2)}\,y^{${-p}}$.`, R`It has the sign of the exponent $${k}$. Only the exponent $-2$ gives constant nonzero curvature.`],
          };
        },
        (r) => {
          const k = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)], s = 2 * (k[0] * k[1] + k[0] * k[2] + k[1] * k[2]), H = k[0] + k[1] + k[2];
          return {
            lv: 2, q: R`A hypersurface in $\R^4$ has principal curvatures $${k.join(",\\ ")}$ at $p$, with principal directions $e_1,e_2,e_3$. Find $\mathrm{Ric}(e_1,e_1)$ and the scalar curvature at $p$.`, a: [k[0] * (k[1] + k[2]), s], labels: [R`\mathrm{Ric}(e_1,e_1)`, R`\text{scal}`], v: [k[0] * H - k[0] ** 2, H * H - k.reduce((t, x) => t + x * x, 0)],
            hint: R`$K(e_i,e_j)=k_ik_j$.`,
            why: [R`$K_{12}=${k[0] * k[1]}$, $K_{13}=${k[0] * k[2]}$, $K_{23}=${k[1] * k[2]}$ by the Gauss equation.`, R`$\mathrm{Ric}(e_1,e_1)=K_{12}+K_{13}=${k[0] * (k[1] + k[2])}$.`, R`The scalar curvature is $2(K_{12}+K_{13}+K_{23})=${s}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 5), m = r.int(2, 5), a = r.int(1, 3), b = r.int(1, 3), s = f.fr(n * (n - 1) * b * b + m * (m - 1) * a * a, a * a * b * b);
          const v = (() => { let t = 0; for (let i = 0; i < n + m; i++) for (let j = 0; j < n + m; j++) if (i !== j) { if (i < n && j < n) t += 1 / (a * a); else if (i >= n && j >= n) t += 1 / (b * b); } return t; })();
          return {
            lv: 2, q: R`What is the scalar curvature of $S^{${n}}(${a})\times S^{${m}}(${b})$, the product of round spheres of radii $${a}$ and $${b}$?`, a: s, v,
            hint: R`Scalar curvature is the sum of $K(e_i,e_j)$ over ordered pairs $i\ne j$.`,
            why: [R`Planes inside the first factor have $K=${f.frac(1, a * a)}$, inside the second $K=${f.frac(1, b * b)}$, and mixed planes $e_i,e_j$ have $K=0$.`, R`The first factor has $${n}\cdot${n - 1}$ ordered pairs and the second $${m}\cdot${m - 1}$.`, R`$\text{scal}=${f.frac(n * (n - 1), a * a)}+${f.frac(m * (m - 1), b * b)}=${f.frac(n * (n - 1) * b * b + m * (m - 1) * a * a, a * a * b * b)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 8), N = (n * (n - 1)) / 2;
          return {
            lv: 2, q: R`How many independent components can the curvature tensor have at a point of a Riemannian manifold of dimension $${n}$?`, a: (n * n * (n * n - 1)) / 12, v: (N * (N + 1)) / 2 - f.binom(n, 4),
            hint: R`The pair symmetries make it a symmetric form on $\Lambda^2$. Then impose the first Bianchi identity.`,
            why: [R`Skew in each pair and symmetric under swapping: a symmetric form on $\Lambda^2\R^{${n}}$, of dimension $${N}$. That is $\frac{${N}\cdot${N + 1}}2=${(N * (N + 1)) / 2}$ parameters.`, R`The Bianchi identity adds one new condition for each $4$ distinct indices: $\binom{${n}}4=${f.binom(n, 4)}$.`, R`$${(N * (N + 1)) / 2}-${f.binom(n, 4)}=${(n * n * (n * n - 1)) / 12}$, which is $\frac{n^2(n^2-1)}{12}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`If all sectional curvatures of $g$ at $p$ equal $c$, then $\langle R(X,Y)Z,W\rangle=c\big(\langle Y,Z\rangle\langle X,W\rangle-\langle X,Z\rangle\langle Y,W\rangle\big)$ at $p$`, true], [R`A Riemannian product of two surfaces with $K>0$ has all sectional curvatures positive`, false], [R`A Lie group with a bi-invariant metric has sectional curvature $\ge0$`, true], [R`On a surface, $\mathrm{Ric}=K\,g$`, true], [R`If $\mathrm{Ric}=0$ then $g$ is flat, in every dimension`, false]],
          why: [R`Sectional curvatures determine $R$, and the right side is a curvature tensor with all sectional curvatures $c$.`, R`Mixed planes in a product have curvature $0$. For bi-invariant metrics $K(X,Y)=\frac14|[X,Y]|^2$ for orthonormal $X,Y$.`, R`Ricci-flat implies flat in dimension at most $3$. In dimension $4$ there are Ricci-flat metrics on K3 surfaces that are not flat.`],
        },
        {
          lv: 3, q: R`Order the proof that a metric with $R\equiv0$ near $p$ is locally isometric to $\R^n$.`,
          order: [R`$R=0$ makes parallel transport near $p$ independent of the path, so an orthonormal basis at $p$ extends to parallel fields $E_1,\dots,E_n$ on a small ball`, R`Zero torsion gives $[E_i,E_j]=\nabla_{E_i}E_j-\nabla_{E_j}E_i=0$`, R`Commuting independent fields are coordinate fields: there are coordinates with $E_i=\partial/\partial x^i$`, R`In these coordinates $g_{ij}=\langle E_i,E_j\rangle=\delta_{ij}$, because parallel transport keeps the $E_i$ orthonormal`],
          why: [R`The parallel frame is the only place where $R=0$ is used. Commuting fields are needed before coordinates exist.`],
        },
        {
          lv: 3, q: R`Prove that a $3$-dimensional Einstein manifold, $\mathrm{Ric}=\lambda g$ with $\lambda$ constant, has constant sectional curvature.`,
          proof: {
            model: [R`Fix $p$ and a $2$-plane $\sigma\subset T_pM$. Choose an orthonormal basis $e_1,e_2,e_3$ with $e_1,e_2$ spanning $\sigma$, and write $K_{ij}=K(e_i,e_j)$.`, R`Taking traces, $\mathrm{Ric}(e_1,e_1)=K_{12}+K_{13}$, $\mathrm{Ric}(e_2,e_2)=K_{12}+K_{23}$ and $\mathrm{Ric}(e_3,e_3)=K_{13}+K_{23}$. All three equal $\lambda$.`, R`Then $2K_{12}=\mathrm{Ric}(e_1,e_1)+\mathrm{Ric}(e_2,e_2)-\mathrm{Ric}(e_3,e_3)=\lambda$.`, R`So $K(\sigma)=\frac\lambda2$. Neither $p$ nor $\sigma$ was special and $\lambda$ is constant, so every sectional curvature is $\frac\lambda2$.`],
            rubric: [R`Chooses an orthonormal basis adapted to an arbitrary plane`, R`Writes the three Ricci values as sums of sectional curvatures`, R`Solves for $K_{12}$ and notes it is independent of plane and point`],
          },
        },
      ],
    },

    gaussbonnet: {
      guide: {
        ideas: [
          R`**Global:** for a closed surface with any metric, $\int_MK\,dA=2\pi\chi(M)$.`,
          R`**With boundary:** for a compact oriented surface $\Omega$ with piecewise smooth boundary and exterior angles $\varepsilon_i$, $\int_\Omega K\,dA+\int_{\partial\Omega}k_g\,ds+\sum\varepsilon_i=2\pi\chi(\Omega)$.`,
          R`For a geodesic triangle bounding a disk with interior angles $\alpha,\beta,\gamma$: $\int K\,dA=\alpha+\beta+\gamma-\pi$.`,
          R`$k_g$ is the signed curvature within the surface, positive when the curve turns toward the region. Geodesics have $k_g=0$.`,
          R`In even dimensions there is a general version: the Euler characteristic is the integral of the Pfaffian of the curvature.`,
        ],
        approach: [
          R`Identify $\Omega$ and $\chi(\Omega)$: disk $1$, annulus $0$, pair of pants $-1$.`,
          R`Fill in what vanishes: $k_g=0$ on geodesics, no corners on smooth curves.`,
          R`Solve for the missing quantity: area, angle sum, total curvature or genus.`,
          R`For impossibility proofs, compare signs on the two sides.`,
        ],
        ex: {
          q: R`Find the area of a geodesic triangle with three right angles on the unit sphere.`,
          s: [R`$K=1$, so the area equals $\int K\,dA$.`, R`This is the angle excess: $3\cdot\frac\pi2-\pi=\frac\pi2$.`],
          a: R`$\frac\pi2$, one eighth of $4\pi$`, fig: sph(["90°", "90°", "90°"]),
        },
        traps: [
          R`The formula uses **exterior** angles $\varepsilon=\pi-\alpha$.`,
          R`On a region with several boundary curves, each must be oriented with the region on its left.`,
          R`$\chi(\Omega)$ is $1$ only for a disk. Two closed geodesics often bound an annulus, with $\chi=0$.`,
        ],
        fig: fig.draw(330, 140, [P.poly([[20, 112], [100, 112], [60, 34]], { c: 1, fill: true }), P.text(60, 128, "sum = π"), P.path("M126 108Q165 124 206 108Q206 58 166 28Q124 58 126 108Z", { c: 2, fill: true }), P.text(166, 130, "sum > π"), P.path("M232 112Q272 98 314 112Q280 88 273 30Q266 88 232 112Z", { c: 3, fill: true }), P.text(273, 130, "sum < π")], "Triangles with zero, positive and negative curvature"),
        figcap: R`Angle sums of geodesic triangles for $K=0$, $K>0$ and $K<0$.`,
      },
      qs: [
        (r) => {
          const o = r.bool(), g = r.int(o ? 0 : 1, 8), x = o ? 2 - 2 * g : 2 - g;
          return {
            q: o ? R`A closed orientable surface of genus $${g}$ has some Riemannian metric. What is $\int K\,dA$?` : R`${g > 1 ? R`A connected sum of $${g}$ projective planes` : "The projective plane"} has some Riemannian metric. What is $\int K\,dA$?`, a: x === 0 ? 0 : `${2 * x}pi`, v: o ? 4 * Math.PI * (1 - g) : 4 * Math.PI - 2 * Math.PI * g,
            why: [R`Gauss-Bonnet: $\int K\,dA=2\pi\chi$, whatever the metric. (For nonorientable surfaces, pass to the double cover and halve.)`, R`$\chi=${o ? R`2-2\cdot${g}` : `2-${g}`}=${x}$, so the integral is $${x === 0 ? 0 : f.co(2 * x) + R`\pi`}$.`],
          };
        },
        (r) => {
          const R0 = r.int(1, 4), D = r.pick([60, 72, 90, 120]); let a, b, c, s; do { a = r.int(3, 11); b = r.int(3, 11); c = r.int(3, 11); s = a + b + c; } while (s <= 12 || a + b - c >= 12 || a + c - b >= 12 || b + c - a >= 12);
          const n = (s - 12) * R0 * R0, t = (k) => pip(k, 12);
          return {
            q: R`A geodesic triangle on a sphere of radius $${R0}$ has interior angles $${t(a)},\ ${t(b)},\ ${t(c)}$. What is its area?`, a: pia(n, 12), show: "$" + pip(n, 12) + "$", v: (R0 * R0 * (15 * (a + b + c) - 180) * Math.PI) / 180, fig: sph(["", "", ""]),
            why: [R`The angle excess is $${t(a)}+${t(b)}+${t(c)}-\pi=${t(s - 12)}$.`, R`$K=${f.frac(1, R0 * R0)}$, so $${f.frac(1, R0 * R0)}\cdot\text{area}=${t(s - 12)}$.`, R`The area is $${R0 * R0}\cdot${t(s - 12)}=${pip(n, 12)}$.`],
          };
        },
        (r) => {
          const n = r.int(4, 12); let m; do m = r.int(2, 12); while (n * (m - 2) <= 2 * m); const k = (n - 2) * m - 2 * n;
          /* interior angles 2pi/m ... need n(1-2/m) > 2 */
          return {
            q: R`A regular hyperbolic $${n}$-gon (in $K=-1$) has all interior angles equal to $${pip(2, m)}$. What is its area?`, a: pia(k, m), show: "$" + pip(k, m) + "$", v: 2 * Math.PI * (n * (0.5 - 1 / m) - 1),
            why: [R`The exterior angles are $\pi-${pip(2, m)}$, and there are $${n}$ of them.`, R`Gauss-Bonnet on a disk: $-\text{area}+${n}\left(\pi-${pip(2, m)}\right)=2\pi$.`, R`So the area is $${n - 2}\pi-${pip(2 * n, m)}=${pip(k, m)}$. Positive area is exactly the condition for such a polygon to exist.`],
          };
        },
        (r) => {
          const q = r.int(2, 9), p = r.int(1, q - 1), h = p / q, g = f.gcd(p, q);
          return {
            lv: 2, q: R`On the unit sphere, the circle $z=${f.frac(p, q)}$ bounds the cap above it. What is its total geodesic curvature $\int k_g\,ds$ as the boundary of that cap?`, a: pia(2 * p, q), show: "$" + pip(2 * p, q) + "$", v: (h / Math.sqrt(1 - h * h)) * 2 * Math.PI * Math.sqrt(1 - h * h),
            hint: R`The area of the cap is $2\pi(1-z)$.`,
            why: [R`The cap is a disk, $\chi=1$, with smooth boundary.`, R`$\int K\,dA=2\pi\left(1-${f.frac(p, q)}\right)=${pip(2 * (q - p), q)}$.`, R`So $\int k_g\,ds=2\pi-${pip(2 * (q - p), q)}=${pip(2 * p, q)}$. It is $0$ only for the equator, the one geodesic among these circles.`],
          };
        },
        (r) => {
          const g = r.int(2, 9), c = r.int(1, 4), A = 4 * (g - 1) * c * c;
          return {
            lv: 2, q: R`A closed orientable surface with constant curvature $K=${f.frac(-1, c * c)}$ has area $${A}\pi$. What is its genus?`, a: g, v: 1 + (A * Math.PI) / (c * c) / (4 * Math.PI),
            why: [R`$\int K\,dA=${f.frac(-1, c * c)}\cdot${A}\pi=${-A / (c * c)}\pi$.`, R`This equals $2\pi(2-2g)$, so $2-2g=${-A / (c * c) / 2}$.`, R`$g=${g}$. For hyperbolic surfaces the area determines the topology.`],
          };
        },
        {
          lv: 2, q: R`Which statements follow from Gauss-Bonnet for a closed orientable surface $M$?`,
          multi: [[R`If $K>0$ everywhere, $M$ is diffeomorphic to $S^2$`, true], [R`Every metric on $T^2$ has a point where $K=0$`, true], [R`If $\chi(M)<0$, every metric has $K<0$ everywhere`, false], [R`$S^2$ has no metric with $K\le0$ everywhere`, true], [R`Two metrics on $M$ with the same total curvature are isometric`, false]],
          why: [R`$K>0$ gives $\chi>0$, and the only such orientable surface is $S^2$. On the sphere $\int K=4\pi>0$, so $K\le0$ is impossible.`, R`On the torus $\int K=0$, so $K$ is identically zero or takes both signs. Continuity and connectedness give a zero.`, R`Negative total curvature only forces $K<0$ **somewhere**. Total curvature is the same for all metrics, so it cannot tell them apart.`],
        },
        {
          lv: 3, q: R`$S^2$ has a metric with $K>0$. Order the proof that any two simple closed geodesics on it intersect.`,
          order: [R`Suppose $\gamma_1,\gamma_2$ are disjoint simple closed geodesics`, R`By the Jordan curve theorem they bound a region $\Omega$ between them, which is an annulus, so $\chi(\Omega)=0$`, R`$\partial\Omega$ is smooth with $k_g=0$ and has no corners`, R`Gauss-Bonnet gives $\int_\Omega K\,dA=2\pi\cdot0=0$`, R`But $K>0$ on $\Omega$, which has positive area: contradiction`],
          why: [R`Disjointness is what produces an annulus. If the curves crossed, the region would have corners.`, R`The geodesic condition removes the boundary term, leaving only the curvature.`],
        },
        {
          lv: 3, q: R`$M$ is a surface with $K\le0$. Prove that two distinct geodesics starting at $p$ cannot meet again at a point $q$ in such a way that the two arcs from $p$ to $q$ bound a smooth embedded disk.`,
          proof: {
            model: [R`Suppose they do, and call the disk $\Omega$. Its boundary has two geodesic sides and two corners, at $p$ and $q$, with interior angles $\alpha$ and $\beta$.`, R`If the two sides left $p$ in the same direction, they would be the same geodesic, by uniqueness. So $\alpha>0$. Arguing at $q$ in the same way, $\beta>0$.`, R`Gauss-Bonnet with $k_g=0$ and $\chi(\Omega)=1$: $\int_\Omega K\,dA+(\pi-\alpha)+(\pi-\beta)=2\pi$.`, R`So $\int_\Omega K\,dA=\alpha+\beta>0$.`, R`But $K\le0$ gives $\int_\Omega K\,dA\le0$, a contradiction.`],
            rubric: [R`Sets up a disk with two corners and geodesic sides`, R`Justifies that both interior angles are strictly positive, using uniqueness of geodesics`, R`Applies Gauss-Bonnet with the right exterior angles and gets the sign contradiction`],
          },
        },
      ],
    },

    jacobi: {
      guide: {
        ideas: [
          R`A **Jacobi field** along a geodesic $\gamma$ solves $\frac{D^2J}{dt^2}+R(J,\gamma')\gamma'=0$. These are the variation fields of families of geodesics. With $J(0)=0$: $J(t)=d(\exp_p)_{t\gamma'(0)}(t\,J'(0))$.`,
          R`$q$ is **conjugate** to $p$ along $\gamma$ if a nonzero Jacobi field vanishes at both. Equivalently $d\exp_p$ is singular there. A geodesic does not minimize past its first conjugate point.`,
          R`**Cartan-Hadamard:** if $M^n$ is complete, connected, with $K\le0$, then $\exp_p:T_pM\to M$ is a covering map. If also simply connected, $M$ is diffeomorphic to $\R^n$.`,
          R`**Bonnet-Myers:** if $M^n$ is complete, connected and $\mathrm{Ric}\ge(n-1)\frac1{\rho^2}g$, then $\operatorname{diam}M\le\pi\rho$, so $M$ is compact and $\pi_1(M)$ is finite.`,
          R`**Synge:** $M$ compact with $K>0$. If $\dim M$ is even and $M$ is orientable, $\pi_1(M)=0$. If $\dim M$ is odd, $M$ is orientable.`,
        ],
        approach: [
          R`In constant curvature, normal Jacobi fields are $f(t)E(t)$ with $E$ parallel and $f''+Kf=0$.`,
          R`Upper bounds on $K$ delay conjugate points. Lower bounds (even just on $\mathrm{Ric}$) force them.`,
          R`To rule out a metric on a given manifold, compare $\pi_1$ and the universal cover with these theorems.`,
          R`Second variation: $I(V,V)=\int_0^L\left(|V'|^2-\langle R(V,\gamma')\gamma',V\rangle\right)dt\ge0$ for a minimizing geodesic and $V$ vanishing at the ends.`,
        ],
        ex: {
          q: R`Find the normal Jacobi fields with $J(0)=0$ on the unit sphere and the first conjugate point.`,
          s: [R`$J=f(t)E(t)$ with $f''+f=0$, $f(0)=0$.`, R`So $f=c\sin t$, which vanishes next at $t=\pi$.`],
          a: R`$J=c\sin t\,E$. The antipode is conjugate, of multiplicity $n-1$.`,
        },
        traps: [
          R`No conjugate points does not mean globally minimizing: on a flat torus there are none, yet long geodesics do not minimize.`,
          R`Bonnet-Myers needs a **uniform** positive bound. A paraboloid has $K>0$ and is complete but not compact.`,
          R`Cartan-Hadamard needs completeness.`,
        ],
        fig: fig.plot({ x: [0, 3.4], y: [-1.6, 1.6], nonum: true, w: 320, h: 190, fns: [{ f: (x) => 0.55 * Math.sin(x), c: 2, to: 3.1416, label: "K = 1", at: 2.35 }, { f: (x) => -0.55 * Math.sin(x), c: 2, to: 3.1416 }, { f: (x) => 0.4 * x, c: 1, label: "K = 0", at: 2.9 }, { f: (x) => -0.4 * x, c: 1 }, { f: (x) => 0.3 * Math.sinh(x), c: 3, label: "K = −1", at: 1.9 }, { f: (x) => -0.3 * Math.sinh(x), c: 3 }], pts: [[3.1416, 0, "conjugate", { dx: -34, dy: 13 }]] }),
        figcap: R`Nearby geodesics from one point: they refocus, spread linearly, or spread exponentially.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 6), a = r.int(1, 8), s = r.pick([1, -1]), T = s > 0 ? "sin" : "sinh", FT = (a % k ? f.frac(a, k) : f.co(a / k)) + "\\" + T + `(${k}t)`, A = `${a}*${T}(${k}t)/${k}`;
          const ode = (t) => { let x = 0, v = a, n = 2000, h = t / n, F = (y) => -s * k * k * y; for (let i = 0; i < n; i++) { const k1 = v, l1 = F(x), k2 = v + (h / 2) * l1, l2 = F(x + (h / 2) * k1), k3 = v + (h / 2) * l2, l3 = F(x + (h / 2) * k2), k4 = v + h * l3, l4 = F(x + h * k3); x += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); v += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4); } return x; };
          return {
            q: R`$M$ has constant curvature $${s * k * k}$. $J=f(t)E(t)$ is a Jacobi field along a unit-speed geodesic $\gamma$, with $E$ a parallel unit field normal to $\gamma$, $f(0)=0$ and $f'(0)=${a}$. Find $f(t)$.`, a: A, in: "t", v: ode, at: [0.3, 0.6, 0.9], show: "$" + FT + "$",
            why: [R`In constant curvature $R(J,\gamma')\gamma'=${s * k * k}J$ for $J\perp\gamma'$, and $E$ is parallel, so $f''${s > 0 ? "+" : "-"}${k * k}f=0$.`, R`With $f(0)=0$: $f=c\,${"\\" + T}(${k}t)$, and $f'(0)=${k}c=${a}$.`, R`So $f(t)=${FT}$. ${s > 0 ? "It returns to zero, so there are conjugate points." : "It never returns to zero, so there are no conjugate points."}`],
          };
        },
        (r) => {
          const p = r.int(1, 7), q = r.int(1, 7), g = f.gcd(p, q), n = r.int(2, 9);
          return {
            q: R`A complete $${n}$-manifold has constant curvature $K=${f.frac(p * p, q * q)}$. How far along a unit-speed geodesic is the first point conjugate to the starting point?`, a: pia(q, p), show: "$" + pip(q, p) + "$", v: Math.PI / Math.sqrt((p * p) / (q * q)),
            why: [R`Normal Jacobi fields with $J(0)=0$ are multiples of $\sin(\sqrt K\,t)$ times a parallel field.`, R`$\sqrt K=${f.frac(p, q)}$, and the first positive zero is $\frac\pi{\sqrt K}=${pip(q, p)}$.`, R`The multiplicity is $${n - 1}$: every normal direction works at once.`],
          };
        },
        (r) => {
          const n = r.int(2, 6), p = r.int(1, 5), q = r.int(1, 5), N = (n - 1) * p * p, D = q * q;
          return {
            lv: 2, q: R`$M$ is a complete connected $${n}$-manifold with $\mathrm{Ric}(v,v)\ge${f.frac(N, D)}$ for all unit $v$. What upper bound does Bonnet-Myers give for the diameter?`, a: pia(q, p), show: "$" + pip(q, p) + "$", v: Math.PI * Math.sqrt((n - 1) / (N / D)),
            hint: R`Write the bound as $(n-1)/\rho^2$.`,
            why: [R`$\frac{n-1}{\rho^2}=\frac{${n - 1}}{\rho^2}=${f.frac(N, D)}$, so $\rho^2=${f.frac(q * q, p * p)}$ and $\rho=${f.frac(q, p)}$.`, R`$\operatorname{diam}M\le\pi\rho=${pip(q, p)}$, with equality only for the round sphere of radius $${f.frac(q, p)}$.`],
          };
        },
        (r) => {
          const k = r.nz(-9, 9), d = r.int(1, 6), K = f.fr(3 * k, d);
          return {
            lv: 2, q: R`On a surface, the circle of geodesic radius $r$ about $p$ has length $2\pi r${k > 0 ? "-" : "+"}${Math.abs(k) === d ? "" : f.frac(Math.abs(k), d)}\,\pi r^3+O(r^4)$. What is $K(p)$?`, a: K, v: ((c) => 3 * c)(k / d),
            hint: R`Solve $f''+Kf=0$, $f(0)=0$, $f'(0)=1$ to third order.`,
            why: [R`The length is $\int_0^{2\pi}|J_\theta(r)|\,d\theta$, where $|J|=r-\frac{K(p)}6r^3+O(r^4)$ from $J''=-KJ$.`, R`So the length is $2\pi r-\frac{K(p)}3\pi r^3+O(r^4)$.`, R`Comparing, $\frac{K(p)}3=${f.frac(k, d)}$, so $K(p)=${f.frac(3 * k, d)}$.`],
          };
        },
        {
          lv: 2, q: R`Which closed manifolds admit a metric with $\mathrm{Ric}>0$?`,
          multi: [[R`$S^2\times S^2$`, true], [R`$S^1\times S^2$`, false], [R`$\R P^3$`, true], [R`$T^3$`, false], [R`$S^3\times S^3$`, true]],
          hint: R`On a closed manifold, $\mathrm{Ric}>0$ gives a uniform positive lower bound.`,
          why: [R`By Bonnet-Myers $\pi_1$ must be finite. That rules out $S^1\times S^2$ and $T^3$.`, R`$\R P^3$ has the round metric. Products of round spheres of dimension at least $2$ have $\mathrm{Ric}>0$, since each direction sees positive curvature inside its own factor.`],
        },
        {
          lv: 3, q: R`Which theorem shows $\R P^2\times\R P^2$ has no metric with all sectional curvatures positive?`,
          mc: [R`Synge, applied to its orientation double cover, whose $\pi_1$ is $\Z/2$`, R`Bonnet-Myers, because its $\pi_1$ is infinite`, R`Cartan-Hadamard, because its universal cover is not $\R^4$`, R`Gauss-Bonnet, because $\chi(\R P^2\times\R P^2)\le0$`],
          why: [R`$\pi_1=\Z/2\times\Z/2$ is finite and $\chi=1$, so Bonnet-Myers and Gauss-Bonnet give nothing. Cartan-Hadamard is about $K\le0$.`, R`$\R P^2\times\R P^2$ is nonorientable. Its orientation double cover is a compact orientable $4$-manifold with $\pi_1=\Z/2$.`, R`A positively curved metric would lift to it, and Synge in even dimension would force $\pi_1=0$. Contradiction.`],
        },
        {
          lv: 3, q: R`Order the proof of Cartan-Hadamard: $M$ complete, connected, $K\le0$ implies $\exp_p:T_pM\to M$ is a covering.`,
          order: [R`Let $J$ be a Jacobi field with $J(0)=0$, $J'(0)\neq0$. Then $\frac{d^2}{dt^2}\frac12|J|^2=|J'|^2-\langle R(J,\gamma')\gamma',J\rangle\ge0$`, R`So $\frac12|J|^2$ is convex with zero value and slope at $0$, and is positive for small $t>0$. Hence $J(t)\ne0$ for all $t>0$`, R`There are no conjugate points, so $d\exp_p$ is an isomorphism everywhere and $\tilde g=\exp_p^*g$ is a metric on $T_pM$`, R`Lines through $0$ are $\tilde g$-geodesics defined for all time, so $(T_pM,\tilde g)$ is complete by Hopf-Rinow`, R`A local isometry from a complete manifold to a connected one is a covering map, so $\exp_p$ is a covering`],
          why: [R`The curvature sign is used only in the convexity step.`, R`The pulled-back metric exists only after $\exp_p$ is known to be a local diffeomorphism. Completeness then upgrades it to a covering.`],
        },
        {
          lv: 3, q: R`Prove Bonnet-Myers: $M^n$ complete, connected, $\mathrm{Ric}(v,v)\ge\frac{n-1}{\rho^2}$ for unit $v$ implies $\operatorname{diam}M\le\pi\rho$. (Use that $I(V,V)\ge0$ for a minimizing geodesic.)`,
          proof: {
            model: [R`Let $p,q\in M$, $L=d(p,q)$, and suppose $L>\pi\rho$. By Hopf-Rinow there is a unit-speed minimizing geodesic $\gamma:[0,L]\to M$ from $p$ to $q$.`, R`Choose parallel orthonormal fields $E_1,\dots,E_{n-1}$ along $\gamma$, normal to $\gamma'$, and set $V_i=\sin\left(\frac{\pi t}L\right)E_i$. These vanish at $t=0,L$.`, R`$I(V_i,V_i)=\int_0^L\left(\frac{\pi^2}{L^2}\cos^2\frac{\pi t}L-\sin^2\frac{\pi t}L\,K(E_i,\gamma')\right)dt$.`, R`Sum over $i$, using $\sum_iK(E_i,\gamma')=\mathrm{Ric}(\gamma',\gamma')\ge\frac{n-1}{\rho^2}$ and $\int_0^L\cos^2=\int_0^L\sin^2=\frac L2$: $\sum_iI(V_i,V_i)\le(n-1)\frac L2\left(\frac{\pi^2}{L^2}-\frac1{\rho^2}\right)<0$.`, R`So some $I(V_i,V_i)<0$, which contradicts that $\gamma$ is minimizing. Hence $d(p,q)\le\pi\rho$ for all $p,q$.`],
            rubric: [R`Uses completeness to get a minimizing geodesic`, R`Chooses the test fields $\sin(\pi t/L)E_i$ with $E_i$ parallel`, R`Sums over $i$ so that Ricci curvature appears`, R`Gets a negative value and the contradiction`],
          },
        },
      ],
    },
  });
})();
