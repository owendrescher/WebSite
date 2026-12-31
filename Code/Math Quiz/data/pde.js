/* Partial Differential Equations */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P, PI = Math.PI;
  const c1 = (a) => (a === 1 ? "" : a);
  const D = (g, x) => num.d(g, x, 1e-2), DD = (g, x) => num.d((y) => num.d(g, y, 1e-2), x, 1e-2);
  /* numeric function of (x, second variable) from an answer string */
  const fn = (s, w = "t") => { const n = MQ.parse(s); return (x, t) => MQ.evalAst(n, { x, [w]: t })[0]; };
  const PTS = [[0.7, 0.3], [1.3, 0.8], [0.4, 1.1]];
  /* every condition (a function of x,t) vanishes at the test points */
  const zero = (...cs) => cs.every((c) => PTS.every(([x, t]) => Math.abs(c(x, t)) < 2e-5));

  MQ.add("pde", {
    first: {
      guide: {
        ideas: [
          R`**Characteristics** for $a(x,y,u)u_x+b(x,y,u)u_y=c(x,y,u)$: solve $\dot x=a,\ \dot y=b,\ \dot z=c$ from points of the initial curve. The solution is $u=z$ along these curves.`,
          R`**Transport.** $u_t+b\cdot\nabla u=0$, $u(x,0)=g(x)$ has the unique $C^1$ solution $u=g(x-bt)$, for constant $b$ and $g\in C^1$.`,
          R`The initial curve $\Gamma$ is **noncharacteristic** at a point if $(a,b)$ is not tangent to it there. Then, for $C^1$ coefficients and data, there is a unique $C^1$ solution near that point.`,
          R`**Fully nonlinear** $F(Du,u,x)=0$: with $p=Du$, $\dot x=F_p$, $\dot z=p\cdot F_p$, $\dot p=-F_x-F_zp$. For $|Du|=1$ the characteristics are straight lines and $u$ is a distance.`,
        ],
        approach: [
          R`Parametrise the initial data by $s$: $(x_0(s),y_0(s),g(s))$.`,
          R`Solve the characteristic ODEs in $\tau$, starting from the point labelled $s$.`,
          R`Invert to write $(s,\tau)$ in terms of $(x,y)$. This is possible near $\Gamma$ when it is noncharacteristic.`,
          R`Substitute into $z(s,\tau)$. Then check the PDE and the data, and note where the formula breaks down.`,
        ],
        ex: {
          q: R`Solve $u_t+xu_x=0$ with $u(x,0)=\cos x$.`,
          s: [R`Characteristics: $\dot x=x$, so $x=x_0e^t$, and $u$ is constant along them.`, R`The curve through $(x,t)$ started at $x_0=xe^{-t}$.`, R`So $u(x,t)=\cos(xe^{-t})$. Check: $u_t=xe^{-t}\sin(xe^{-t})=-xu_x$.`],
          a: R`$u=\cos(xe^{-t})$`,
        },
        traps: [
          R`If the data are given along a characteristic, there is either no solution or infinitely many.`,
          R`A solution from characteristics may exist only locally. For $u_t+uu_x=0$ the curves can cross.`,
          R`With a right side $c\ne0$, $u$ is not constant along characteristics. Solve $\dot z=c$.`,
        ],
        fig: fig.plot({ x: [-2.5, 2.5], y: [0, 1.5], h: 190, step: [1, 1], par: [-1.6, -1.1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1.1, 1.6].map((a) => ({ x: (t) => a * Math.exp(t), y: (t) => t, t: [0, 1.5], c: 1 })), labels: [[2.35, 0.14, "x", {}], [0.14, 1.42, "t", {}]], alt: "Characteristics of u_t + x u_x = 0" }),
        figcap: R`Characteristics $x=x_0e^t$ of $u_t+xu_x=0$. The solution carries its initial value along each curve.`,
      },
      qs: [
        (r) => {
          const c = r.nz(-4, 5), k = r.nz(-3, 3), m = r.int(1, 4), [g, gt] = r.pick([[(s) => `sin(${m}*(${s}))`, (s) => R`\sin (${m === 1 ? s : `${m}(${s})`})`], [(s) => `(${s})^2`, (s) => `(${s})^2`], [(s) => `e^(-(${s})^2)`, (s) => `e^{-(${s})^2}`], [(s) => `(${s})^3`, (s) => `(${s})^3`]]);
          const A = `e^(${-k}t)*${g(`x-(${c})*t`)}`, u = fn(A), g0 = fn(g("x"));
          return {
            q: R`Solve $u_t${c < 0 ? "-" : "+"}${c1(Math.abs(c))}u_x=${f.co(-k)}u$ with $u(x,0)=${gt("x").replace(/\(x\)\^/, "x^")}$. Find $u(x,t)$.`.replace("(x)", "x"), a: A, v: zero((x, t) => (num.d((s) => u(x, s), t, 1e-3) + c * num.d((s) => u(s, t), x, 1e-3) + k * u(x, t)) / (100 + 100 * Math.abs(u(x, t))), (x) => u(x, 0) - g0(x)),
            show: `$e^{${f.co(-k)}t}\\,${gt(`x${c < 0 ? "+" : "-"}${c1(Math.abs(c))}t`)}$`,
            hint: R`Characteristics are $x=x_0${f.sg(c)}t$, and $\dot z=${f.co(-k)}z$ along them.`.replace(/([+-]) 1t/, "$1 t"),
            why: [R`Along $\dot x=${c}$ the equation becomes $\dot z=${f.co(-k)}z$, so $z=g(x_0)e^{${f.co(-k)}t}$.`, R`The characteristic through $(x,t)$ starts at $x_0=x${c < 0 ? "+" : "-"}${c1(Math.abs(c))}t$.`, R`So $u=e^{${f.co(-k)}t}g(x_0)$ with $g(x)=${gt("x").replace("(x)", "x")}$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 4), n = r.int(1, 3), b = r.int(1, 6), A = `(x*e^(${-a}t))^${n}+${b}*t`, u = fn(A);
          return {
            q: R`Solve $u_t${a < 0 ? "-" : "+"}${c1(Math.abs(a))}x\,u_x=${b}$ with $u(x,0)=x^{${n}}$.`.replace("x^{1}", "x"), a: A, v: zero((x, t) => (D((s) => u(x, s), t) + a * x * D((s) => u(s, t), x) - b) / Math.max(1, Math.abs(u(x, t)), 20), (x) => u(x, 0) - x ** n),
            show: `$x${n === 1 ? "" : `^{${n}}`}e^{${f.co(-a * n)}t}+${c1(b)}t$`,
            hint: R`Solve $\dot x=${f.co(a)}x$ first, then $\dot z=${b}$.`,
            why: [R`$\dot x=${f.co(a)}x$ gives $x=x_0e^{${f.co(a)}t}$, so $x_0=xe^{${f.co(-a)}t}$.`, R`$\dot z=${b}$ gives $z=x_0^{${n}}+${c1(b)}t$.`.replace("^{1}", ""), R`Substitute $x_0$: $u=x${n === 1 ? "" : `^{${n}}`}e^{${f.co(-a * n)}t}+${c1(b)}t$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(-6, 6), A = `(${a}x+(${b}))/(1+${a}t)`, u = fn(A);
          return {
            lv: 2, q: R`Solve $u_t+uu_x=0$ with $u(x,0)=${f.poly([a, b])}$, for $t\ge0$.`, a: A, dom: "pos", v: zero((x, t) => D((s) => u(x, s), t) + u(x, t) * D((s) => u(s, t), x), (x) => u(x, 0) - a * x - b), show: `$\\dfrac{${f.poly([a, b])}}{1+${c1(a)}t}$`,
            hint: R`$u$ is constant along characteristics, so they are the lines $x=x_0+g(x_0)t$.`,
            why: [R`$x=x_0+(${f.poly([a, b], "x_0")})t$, so $x_0=\frac{x${b === 0 ? "" : f.sg(-b) + "t"}}{1+${c1(a)}t}$.`.replace(/([+-]) 1t/, "$1 t"), R`$u=${f.poly([a, b], "x_0")}=\frac{${f.poly([a, b])}}{1+${c1(a)}t}$.`, R`Increasing data spread the characteristics apart, so the solution exists for all $t\ge0$. Backwards in time it blows up at $t=-${f.frac(1, a)}$.`],
          };
        },
        (r) => {
          const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 6, 10], [8, 15, 17], [12, 9, 15]]), a = r.int(1, 4), c = r.int(1, 5), b = r.int(-3, 6);
          return {
            lv: 2, q: R`Let $u$ solve $|\nabla u|=${c}$ outside the disc $|x|<${a}$ in the plane, with $u=${b}$ on $|x|=${a}$ and $u$ increasing outward. Find $u(${p},${q})$.`, a: b + c * (h - a), v: b + num.int(() => c, a, Math.hypot(p, q)),
            hint: R`The characteristics are straight lines leaving the circle at right angles.`,
            why: [R`$u$ is constant on the circle, so $\nabla u$ is normal to it, with length ${c}. Characteristics are the radial lines, and $\nabla u$ is constant along each.`, R`So $u=${b}+${c1(c)}\cdot\operatorname{dist}(x,\text{circle})=${b}+${c}(|x|-${a})$.`.replace(/\+\\cdot/, "+"), R`$|(${p},${q})|=${h}$ gives $u=${b}+${c}\cdot${h - a}=${b + c * (h - a)}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`u_x+u_y=0,\quad u(x,x)=x^2`, 1, R`The line $y=x$ is a characteristic, so $u$ would have to be constant on it. $x^2$ is not constant.`],
            [R`u_x+u_y=0,\quad u(x,x)=3`, 2, R`The line $y=x$ is a characteristic and the data are constant on it. Every $u=h(x-y)$ with $h(0)=3$ works.`],
            [R`u_x+u_y=1,\quad u(x,x)=x`, 2, R`Along the characteristic $y=x$, $\dot z=1$, which the data satisfy. Every $u=x+h(x-y)$ with $h(0)=0$ works.`],
            [R`u_x+u_y=1,\quad u(x,x)=2x`, 1, R`Along the characteristic $y=x$ we need $\frac{d}{dx}u(x,x)=u_x+u_y=1$, but the data give $2$.`],
            [R`u_x+u_y=0,\quad u(x,0)=x^2`, 0, R`The direction $(1,1)$ is never tangent to the $x$-axis. The solution is $u=(x-y)^2$.`],
            [R`u_x+2u_y=u,\quad u(x,0)=\sin x`, 0, R`The direction $(1,2)$ crosses the $x$-axis. The solution is $u=e^{y/2}\sin(x-\frac y2)$.`],
            [R`u_y=0,\quad u(x,0)=|x|^3`, 0, R`The direction $(0,1)$ crosses the $x$-axis, so $u(x,y)=|x|^3$, which is $C^1$.`],
          ]);
          return { lv: 2, q: R`How many $C^1$ solutions on $\R^2$ does this problem have? $${C[0]}$`, mc: [R`Exactly one`, R`None`, R`Infinitely many`], keep: true, ans: C[1], hint: R`Compare the characteristic direction with the tangent of the curve that carries the data.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`For a first-order quasilinear equation with smooth coefficients and data, which statements are true?`,
          multi: [[R`If the data curve is noncharacteristic at a point, there is a unique local $C^1$ solution there`, true], [R`If two characteristic curves in $(x,t,z)$-space share a point, they coincide`, true], [R`Projected characteristics of a linear equation do not cross`, true], [R`Projected characteristics of a quasilinear equation do not cross`, false], [R`With smooth data the solution is smooth for all time`, false]],
          hint: R`Projected means drawn in the $(x,t)$ plane, forgetting $z$.`,
          why: [R`ODE uniqueness in $(x,t,z)$-space shows that characteristic curves which meet coincide. For linear equations $\dot x,\dot t$ do not involve $z$, so uniqueness also holds after projecting.`, R`For $u_t+uu_x=0$ with $u(x,0)=-x$, all lines $x=x_0(1-t)$ meet at $(0,1)$, and the solution $\frac{-x}{1-t}$ blows up at $t=1$.`],
        },
        {
          lv: 2, q: R`Order the proof that a noncharacteristic curve gives a local solution of $au_x+bu_y=c$.`,
          order: [R`Solve the characteristic ODEs starting from $(x_0(s),y_0(s),g(s))$. Smooth dependence gives $C^1$ maps $x(s,\tau),y(s,\tau),z(s,\tau)$.`, R`The Jacobian of $(s,\tau)\mapsto(x,y)$ at $\tau=0$ is $x_0'b-y_0'a$, which is nonzero because the curve is noncharacteristic.`, R`So by the inverse function theorem $(s,\tau)$ are $C^1$ functions of $(x,y)$ nearby.`, R`Define $u(x,y)=z(s(x,y),\tau(x,y))$ with these functions.`, R`By the chain rule this $u$ satisfies $c=\dot z=u_x\dot x+u_y\dot y=au_x+bu_y$.`],
          hint: R`First build the surface from curves, then show that it is a graph over the $(x,y)$ plane.`,
          why: [R`The noncharacteristic condition appears exactly as the nonvanishing of a Jacobian.`],
        },
        {
          lv: 3, q: R`Let $g\in C^1(\R)$ with $g'(x_0)<0$ for some $x_0$. Prove that $u_t+uu_x=0$, $u(x,0)=g(x)$ has no $C^1$ solution on $\R\times[0,\infty)$.`,
          proof: {
            model: [R`Suppose $u$ is such a solution. For each $y\in\R$ let $x(t)$ solve $\dot x=u(x,t)$, $x(0)=y$. A solution exists for short time since $u$ is $C^1$.`, R`Along it $\frac{d}{dt}u(x(t),t)=u_t+uu_x=0$, so $u=g(y)$ and $x(t)=y+g(y)t$. This is a line, so it continues for all $t\ge0$, and $u(y+g(y)t,t)=g(y)$.`, R`Since $g'(x_0)<0$, there is $y>x_0$ with $g(y)<g(x_0)$.`, R`The lines from $x_0$ and $y$ meet when $x_0+g(x_0)t=y+g(y)t$, that is, at $t^*=\frac{y-x_0}{g(x_0)-g(y)}>0$.`, R`At that point $u$ must equal both $g(x_0)$ and $g(y)$, which are different. This is a contradiction.`],
            rubric: [R`Showed $u$ is constant along characteristics`, R`Deduced that characteristics are lines with slope $g(y)$, valid for all $t\ge0$`, R`Found two starting points with $y>x_0$ and $g(y)<g(x_0)$`, R`Computed a positive crossing time`, R`Derived the contradiction from two values at one point`],
          },
        },
      ],
    },

    laplacee: {
      guide: {
        ideas: [
          R`**Mean value.** $u$ is harmonic iff $u(x)$ equals its average over every sphere $\partial B(x,r)$ (or ball) with $\overline{B(x,r)}\subset\Omega$.`,
          R`**Maximum principle.** Let $\Omega$ be bounded and $u\in C(\overline\Omega)$ harmonic. Then $\max_{\overline\Omega}u=\max_{\partial\Omega}u$. If $\Omega$ is connected and the maximum is attained inside, $u$ is constant.`,
          R`**Fundamental solution.** $-\Delta\Phi=\delta$ with $\Phi=-\frac1{2\pi}\ln|x|$ in $\R^2$ and $\Phi=\frac1{4\pi|x|}$ in $\R^3$.`,
          R`**Green's function.** $G(x,y)=\Phi(x-y)-\phi^x(y)$ with $\phi^x$ harmonic and $G=0$ for $y\in\partial\Omega$. If $-\Delta u=f$ and $u=g$ on $\partial\Omega$: $u(x)=\int_\Omega fG\,dy-\int_{\partial\Omega}g\,\partial_{\nu_y}G\,dS$.`,
          R`**Harnack.** If $V$ is connected with compact closure in $\Omega$, there is $C$ with $\sup_Vu\le C\inf_Vu$ for every harmonic $u\ge0$ in $\Omega$.`,
        ],
        approach: [
          R`Use the symmetry. Radial harmonic functions are $a+b\ln r$ for $n=2$ and $a+br^{2-n}$ for $n\ge3$.`,
          R`On rectangles separate variables: sines in one direction, $\sinh$ in the other.`,
          R`For half-spaces and balls use image points: $(x,-h)$ for the half-plane, $R^2x/|x|^2$ for the ball.`,
          R`For uniqueness and bounds, apply the maximum principle to $u-w$, or multiply by $u-w$ and integrate by parts.`,
          R`For a Neumann problem, first check compatibility by integrating the equation over $\Omega$.`,
        ],
        ex: {
          q: R`Solve $-\Delta u=1$ in the unit ball of $\R^3$ with $u=0$ on the boundary.`,
          s: [R`Try $u=a-b|x|^2$. Since $\Delta|x|^2=2n=6$, $-\Delta u=6b=1$.`, R`The boundary condition gives $a=b=\frac16$. Uniqueness follows from the maximum principle.`],
          a: R`$u=\frac{1-|x|^2}6$`,
        },
        traps: [
          R`On unbounded domains solutions are not unique without a condition at infinity: $u=0$ and $u=x_n$ in a half-space.`,
          R`Signs: $\Phi$ satisfies $-\Delta\Phi=\delta$.`,
          R`The Neumann problem is solvable only for compatible data, and then the solution is unique only up to a constant.`,
        ],
        fig: fig.plot({ x: [-2.6, 2.6], y: [-2, 2.2], equal: true, w: 270, step: [1, 1], nonum: true, pts: [[0.5, 1, "y", { c: 1, dx: 11, dy: -6 }], [0.5, -1, "y*", { c: 2, dx: 14, dy: 6 }], [-1.5, 0.8, "x", { c: 0 }]], segs: [[-1.5, 0.8, 0.5, 1, { c: 1 }], [-1.5, 0.8, 0.5, -1, { c: 2, dash: true }], [-2.6, 0, 2.6, 0, { c: 0, w: 3 }]], labels: [[1.7, 1.7, "half-plane", { size: 12 }], [1.8, -1.5, "image side", { size: 12 }]], alt: "Method of images" }),
        figcap: R`Green's function of the half-plane: $G(x,y)=\frac1{2\pi}\ln\frac{|x-y^*|}{|x-y|}$. It vanishes when $x$ is on the boundary.`,
      },
      qs: [
        (r) => {
          const n = r.pick([2, 3]), q = r.int(1, 6), c = r.int(1, 9);
          return {
            q: R`Let $-\Delta u=${c}$ in the ball $|x|<${q}$ of $\R^${n}$, with $u=0$ on the boundary. Find $u(0)$.`, a: f.fr(c * q * q, 2 * n), v: num.int((s) => (c * s ** n) / n / s ** (n - 1), 0, q),
            hint: R`Look for a solution $a-b|x|^2$, using $\Delta|x|^2=${2 * n}$.`,
            why: [R`$-\Delta(a-b|x|^2)=${2 * n}b$, so $b=${f.frac(c, 2 * n)}$.`, R`Zero on $|x|=${q}$ gives $a=${q * q}b=${f.frac(c * q * q, 2 * n)}$, which is $u(0)$.`],
          };
        },
        (r) => {
          const k = r.int(1, 5), L = r.int(1, 3), c = r.int(1, 6), A = `${c}*sin(${k}x)*sinh(${k}y)/sinh(${k * L})`, u = fn(A, "y");
          return {
            q: R`Solve $\Delta u=0$ in $0<x<\pi$, $0<y<${L}$, with $u=0$ on the sides $x=0$, $x=\pi$, $y=0$ and $u(x,${L})=${c1(c)}\sin ${c1(k)}x$.`, a: A, v: PTS.every(([x, y]) => Math.abs(DD((s) => u(s, y), x) + DD((s) => u(x, s), y)) < 1e-4 * (1 + Math.abs(u(x, y)) * k * k)) && Math.abs(u(0.8, L) - c * Math.sin(k * 0.8)) < 1e-9,
            show: `$\\dfrac{${c1(c)}\\sin(${c1(k)}x)\\sinh(${c1(k)}y)}{\\sinh ${k * L}}$`,
            why: [R`Separate: $u=\sin(${c1(k)}x)Y(y)$ with $Y''=${c1(k * k)}Y$ and $Y(0)=0$, so $Y=B\sinh(${c1(k)}y)$.`, R`At $y=${L}$: $B\sinh(${k * L})=${c}$.`, R`The maximum principle shows that this solution is the only one.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-5, 5), c = r.nz(-5, 5), d = r.int(-4, 4), q = r.int(1, 4), S = a + b + c;
          return {
            q: R`Find the average of $u=${f.lc([a, b, c, d], ["x^2", "y^2", "z^2", ""])}$ over the sphere $x^2+y^2+z^2=${q * q}$.`, a: f.fr(S * q * q + 3 * d, 3), v: num.int((w) => a * q * q * (1 - w * w) * 0.5 + b * q * q * (1 - w * w) * 0.5 + c * q * q * w * w + d, -1, 1, 50) / 2,
            hint: R`By symmetry, $x^2$, $y^2$ and $z^2$ have the same average.`,
            why: [R`The averages of $x^2,y^2,z^2$ are equal and add to ${q * q}, so each is $${f.frac(q * q, 3)}$.`, R`The average is $(${S})\cdot${f.frac(q * q, 3)}${f.sg(d)}=${f.frac(S * q * q + 3 * d, 3)}$.`, S === 0 ? R`Here $\Delta u=2\cdot0=0$, and the average equals $u(0)=${d}$: the mean value property.` : R`It differs from $u(0)=${d}$ because $\Delta u=${2 * S}\ne0$.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = a + r.int(2, 5), s = r.int(a + 1, b - 1), A = r.int(0, 9) * 2, B = r.int(0, 9), N = A * a * (b - s) + B * b * (s - a), M = s * (b - a);
          if (A === B) return { q: R`$u$ is harmonic in $${a}<|x|<${b}$ in $\R^3$ and equals ${A} on both spheres. Find $u$ on $|x|=${s}$.`, a: A, v: A + 0 * s, why: [R`The constant ${A} is a solution.`, R`By the maximum principle it is the only one.`] };
          return {
            q: R`$u$ is harmonic in the shell $${a}<|x|<${b}$ in $\R^3$, with $u=${A}$ on $|x|=${a}$ and $u=${B}$ on $|x|=${b}$. Find $u$ on $|x|=${s}$.`, a: f.fr(N, M), v: A + ((B - A) * num.int((t) => t ** -2, a, s)) / num.int((t) => t ** -2, a, b),
            hint: R`In $\R^3$ the radial harmonic functions are $\alpha+\frac\beta r$.`,
            why: [R`$u=\alpha+\frac\beta r$ with $\beta\big(${f.frac(1, a)}-${f.frac(1, b)}\big)=${A}-${B}=${A - B}$, so $\beta=${f.frac((A - B) * a * b, b - a)}$.`, R`$\alpha=${B}-\frac\beta{${b}}=${f.frac(B * (b - a) - (A - B) * a, b - a)}$.`, R`At $r=${s}$: $u=${f.frac(N, M)}$.`],
          };
        },
        (r) => {
          const n = r.pick([2, 3]), q = r.int(1, 6), g = r.nz(-6, 6);
          return {
            lv: 2, q: R`For which constant $k$ does $\Delta u=k$ in $|x|<${q}$, $\frac{\partial u}{\partial\nu}=${g}$ on $|x|=${q}$ have a solution in $\R^${n}$?`, a: f.fr(n * g, q), v: (g * (n === 2 ? 2 * PI * q : 4 * PI * q * q)) / (n === 2 ? PI * q * q : (4 / 3) * PI * q ** 3),
            hint: R`Integrate the equation over the ball and use the divergence theorem.`,
            why: [R`$k|B|=\int_B\Delta u=\int_{\partial B}\frac{\partial u}{\partial\nu}=${g}\,|\partial B|$.`, R`For a ball of radius ${q} in $\R^${n}$, $\frac{|\partial B|}{|B|}=\frac{${n}}{${q}}$, so $k=${f.frac(n * g, q)}$.`, R`With this value $u=${f.frac(g, 2 * q)}|x|^2$ works, and adding any constant gives another solution.`],
          };
        },
        (r) => {
          const h = r.int(1, 5), x = r.int(0, 5), y = h + r.int(1, 4), N = x * x + (y + h) ** 2, M = x * x + (y - h) ** 2;
          return {
            lv: 2, q: R`Let $G$ be Green's function for $-\Delta$ on the upper half-plane with zero boundary values. Find $G$ between the points $(${x},${y})$ and $(0,${h})$.`, a: `ln(${f.fr(N, M)})/(4pi)`, form: "any", v: (-Math.log(Math.hypot(x, y - h)) + Math.log(Math.hypot(x, y + h))) / (2 * PI),
            hint: R`Subtract the fundamental solution placed at the image point $(0,-${h})$.`,
            why: [R`$G=\frac1{2\pi}\ln\frac{|p-q^*|}{|p-q|}$ with $q=(0,${h})$ and $q^*=(0,-${h})$.`, R`$|p-q^*|^2=${N}$ and $|p-q|^2=${M}$.`, R`$G=\frac1{4\pi}\ln\frac{${N}}{${M}}${f.gcd(N, M) > 1 ? R`=\frac1{4\pi}\ln ` + f.frac(N, M) : ""}$, which is positive, as it must be.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`A bounded harmonic function on $\R^n$ is constant`, true], [R`A harmonic function is real analytic`, true], [R`If $\Delta u\ge0$ in a bounded $\Omega$ and $u\in C(\overline\Omega)$, the maximum of $u$ is on $\partial\Omega$`, true], [R`If $u$ is harmonic in $\{y>0\}$, continuous on the closure, and $u=0$ on $y=0$, then $u=0$`, false], [R`If $\Delta u+u=0$ in a bounded $\Omega$ with $u=0$ on $\partial\Omega$, then $u=0$`, false]],
          hint: R`For $\Delta u+u=0$, try $\sin x$ on an interval or a product of sines on a square.`,
          why: [R`Liouville follows from comparing averages over two large balls. Subharmonic functions lie below their averages, which gives the maximum principle.`, R`In $\{y>0\}$ take $u=y$: no growth condition is assumed.`, R`In $\Delta u+u=0$ the zeroth-order term has the wrong sign for a maximum principle: $\sin x$ on $(0,\pi)$ satisfies $u''+u=0$ with zero boundary values.`],
        },
        {
          lv: 2, q: R`Let $\Omega$ be connected, $u$ harmonic in $\Omega$, and $u(x_0)=M=\sup_\Omega u$ for some $x_0\in\Omega$. Order the proof that $u\equiv M$.`,
          order: [R`Let $S=\{x\in\Omega:u(x)=M\}$. It contains $x_0$, and it is closed in $\Omega$ by continuity.`, R`Take any $x\in S$ and a ball $B(x,r)\subset\Omega$. The mean value property gives $M=u(x)=$ the average of $u$ over the ball.`, R`Since $u\le M$, an average equal to $M$ forces $u=M$ on that whole ball.`, R`So $S$ contains a ball around each of its points: it is open.`, R`$S$ is nonempty, open and closed in the connected set $\Omega$, so $S=\Omega$.`],
          hint: R`Show that the set where the maximum is attained is both open and closed.`,
          why: [R`Continuity of $u$ is used in the third step as well: $u<M$ at one point of the ball would make $u<M$ on a set of positive measure, and the average would drop.`],
        },
        {
          lv: 3, q: R`Let $u\ge0$ be harmonic in $\Omega\subset\R^n$ with $B(x_0,4r)\subset\Omega$. Prove $\displaystyle\sup_{B(x_0,r)}u\le3^n\inf_{B(x_0,r)}u$.`,
          proof: {
            model: [R`Let $x,y\in B(x_0,r)$, so $|x-y|<2r$.`, R`If $|z-x|<r$ then $|z-y|<3r$. Hence $B(x,r)\subset B(y,3r)$.`, R`If $|z-y|<3r$ then $|z-x_0|<4r$. So $B(y,3r)\subset B(x_0,4r)\subset\Omega$, and the mean value property holds on both balls.`, R`Since $u\ge0$: $u(x)=\frac1{|B_r|}\int_{B(x,r)}u\le\frac1{|B_r|}\int_{B(y,3r)}u=\frac{|B_{3r}|}{|B_r|}u(y)=3^nu(y)$.`, R`Take the supremum over $x$ and the infimum over $y$.`],
            rubric: [R`Checked the inclusions $B(x,r)\subset B(y,3r)\subset\Omega$`, R`Used the mean value property over balls at both points`, R`Used $u\ge0$ to enlarge the domain of integration`, R`Got the ratio of volumes $3^n$`],
          },
        },
      ],
    },

    heat: {
      guide: {
        ideas: [
          R`**Heat kernel.** For bounded continuous $g$, $u(x,t)=\displaystyle\int_{\R^n}\frac{e^{-|x-y|^2/4t}}{(4\pi t)^{n/2}}g(y)\,dy$ solves $u_t=\Delta u$, $u(\cdot,0)=g$. It is smooth for $t>0$.`,
          R`**Maximum principle.** On a bounded cylinder $\Omega\times(0,T]$, the maximum of a solution over the closed cylinder is attained on the **parabolic boundary**: $t=0$ or $x\in\partial\Omega$.`,
          R`**Duhamel.** If $S(t)$ solves the homogeneous problem, then $u(t)=S(t)g+\int_0^tS(t-s)f(s)\,ds$ solves $u_t=\Delta u+f$, $u(0)=g$.`,
          R`**Energy.** With zero Dirichlet data $\frac{d}{dt}\int u^2=-2\int|\nabla u|^2\le-2\lambda_1\int u^2$, where $\lambda_1$ is the first Dirichlet eigenvalue of $-\Delta$. So $\|u(t)\|_2\le e^{-\lambda_1t}\|u(0)\|_2$.`,
        ],
        approach: [
          R`On an interval expand in eigenfunctions. Dirichlet on $[0,\pi]$ uses $\sin kx$ with decay $e^{-k^2t}$, and Neumann uses $\cos kx$.`,
          R`On $\R$ use the kernel. Gaussians stay Gaussian and polynomial data give polynomials: $u=\sum_k\frac{t^k}{k!}\partial_x^{2k}g$.`,
          R`With a source, solve the ODE for each mode or use Duhamel.`,
          R`For bounds and comparison, find the maximum over the parabolic boundary only.`,
          R`For inhomogeneous boundary data, subtract a simple function that matches them, often the steady state.`,
        ],
        ex: {
          q: R`Solve $u_t=u_{xx}$ on $\R$ with $u(x,0)=x^2$.`,
          s: [R`Use $u=\sum\frac{t^k}{k!}\partial_x^{2k}(x^2)$, a finite sum.`, R`$k=0$ gives $x^2$ and $k=1$ gives $2t$.`, R`Check: $u_t=2=u_{xx}$.`],
          a: R`$u=x^2+2t$`,
        },
        traps: [
          R`The top $t=T$ is not part of the parabolic boundary.`,
          R`On $\R$ uniqueness needs a growth bound such as $|u|\le Ae^{a|x|^2}$. Tychonoff's example is a nonzero solution with zero data.`,
          R`Running the heat equation backwards is ill posed: small high-frequency errors grow like $e^{k^2t}$.`,
        ],
        fig: fig.plot({ x: [-4, 4], y: [0, 1.05], h: 200, step: [1, 0.5], fns: [0.1, 0.5, 2].map((t, k) => ({ f: (x) => Math.exp((-x * x) / (4 * t)) / Math.sqrt(4 * PI * t), c: k + 1 })), labels: [[0.85, 0.8, "t=0.1", { c: 1 }], [1.6, 0.28, "t=0.5", { c: 2 }], [3.1, 0.16, "t=2", { c: 3 }]], alt: "Heat kernel" }),
        figcap: R`The heat kernel spreads like $\sqrt t$ and keeps total mass $1$.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 3), m = r.int(1, 3), n = m + r.int(1, 3), a = r.nz(-6, 6), b = r.nz(-6, 6), A = `(${a})*e^(-${k * m * m}t)*sin(${m}x)+(${b})*e^(-${k * n * n}t)*sin(${n}x)`, u = fn(A);
          return {
            q: R`Solve $u_t=${c1(k)}u_{xx}$ on $0<x<\pi$ with $u=0$ at both ends and $u(x,0)=${f.lc([a, b], [R`\sin ${c1(m)}x`, R`\sin ${c1(n)}x`])}$.`, a: A, v: Math.abs(u(0, 0.3)) + Math.abs(u(PI, 0.3)) < 1e-9 && PTS.every(([x, t]) => Math.abs(num.d((s) => u(x, s), t, 1e-3) - k * num.d((y) => num.d((s) => u(s, t), y, 1e-3), x, 1e-3)) < 1e-4),
            show: `$${f.lc([a, b], [`e^{-${c1(k * m * m)}t}\\sin ${c1(m)}x`, `e^{-${k * n * n}t}\\sin ${n}x`])}$`,
            why: [R`$\sin jx$ vanishes at both ends and $\partial_x^2\sin jx=-j^2\sin jx$.`, R`So each mode is multiplied by $e^{-${c1(k)}j^2t}$: the rates are ${k * m * m} for $j=${m}$ and ${k * n * n} for $j=${n}$.`, R`Add the two modes. The slower one, $j=${m}$, dominates for large $t$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.int(-5, 5), c = r.int(-5, 5), A = `(${a})*(x^4+12*x^2*t+12*t^2)+(${b})*(x^3+6*x*t)+(${c})*(x^2+2*t)`, u = fn(A);
          return {
            q: R`Solve $u_t=u_{xx}$ on $\R$ with $u(x,0)=${f.lc([a, b, c], ["x^4", "x^3", "x^2"])}$.`, a: A, v: zero((x, t) => D((s) => u(x, s), t) - DD((s) => u(s, t), x), (x) => u(x, 0) - a * x ** 4 - b * x ** 3 - c * x * x), show: `$${f.lc([a, b, 12 * a, c, 6 * b, 12 * a, 2 * c], ["x^4", "x^3", "x^2t", "x^2", "xt", "t^2", "t"])}$`,
            hint: R`For polynomial data, $u=\sum_k\frac{t^k}{k!}\partial_x^{2k}g$ is a finite sum.`,
            why: [R`$g''=${f.lc([12 * a, 6 * b, 2 * c], ["x^2", "x", ""])}$ and $g''''=${24 * a}$.`, R`$u=g+t\,g''+\frac{t^2}2g''''$.`, R`$u=${f.lc([a, b, 12 * a, c, 6 * b, 12 * a, 2 * c], ["x^4", "x^3", "x^2t", "x^2", "xt", "t^2", "t"])}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), A = `sqrt(${a}/(${a}+4t))*e^(-x^2/(${a}+4t))`, u = fn(A);
          return {
            lv: 2, q: R`Solve $u_t=u_{xx}$ on $\R$, $t>0$, with $u(x,0)=e^{-x^2/${a}}$.`.replace("/1}", "}"), a: A, dom: "pos", v: [[0.7, 0.3], [1.3, 0.8]].every(([x, t]) => Math.abs(u(x, t) - num.int((y) => (Math.exp(-((x - y) ** 2) / (4 * t)) / Math.sqrt(4 * PI * t)) * Math.exp((-y * y) / a), -30, 30)) < 1e-7),
            hint: R`The data are a multiple of the heat kernel at time $t_0=\frac{${a}}4$.`,
            why: [R`The kernel at time $t_0$ is $\frac{e^{-x^2/4t_0}}{\sqrt{4\pi t_0}}$. With $4t_0=${a}$ the data equal $\sqrt{${a}\pi}$ times it.`, R`By the semigroup property the kernel moves to time $t_0+t$: $u=\sqrt{${a}\pi}\,\frac{e^{-x^2/(${a}+4t)}}{\sqrt{\pi(${a}+4t)}}$.`, R`So $u=\sqrt{\frac{${a}}{${a}+4t}}\,e^{-x^2/(${a}+4t)}$.`],
          };
        },
        (r) => {
          const m = r.int(1, 4); let al = r.int(1, 6); if (al === m * m) al++;
          const c = r.int(1, 5), g = m * m - al, A = `${c}*(e^(-${al}t)-e^(-${m * m}t))*sin(${m}x)/(${g})`, u = fn(A);
          return {
            lv: 2, q: R`Solve $u_t-u_{xx}=${c1(c)}e^{-${c1(al)}t}\sin ${c1(m)}x$ on $0<x<\pi$, with $u=0$ at both ends and $u(x,0)=0$.`, a: A, v: PTS.every(([x, t]) => Math.abs(num.d((s) => u(x, s), t) - num.d((y) => num.d((s) => u(s, t), y), x) - c * Math.exp(-al * t) * Math.sin(m * x)) < 1e-4) && Math.abs(u(1, 0)) < 1e-12,
            show: `$${g < 0 ? `\\dfrac{${c1(c)}(e^{-${c1(m * m)}t}-e^{-${c1(al)}t})}{${-g}}`.replace("}{1}", "}{1}") : `\\dfrac{${c1(c)}(e^{-${c1(al)}t}-e^{-${c1(m * m)}t})}{${g}}`}\\sin ${c1(m)}x$`,
            hint: R`Write $u=T(t)\sin ${c1(m)}x$ and solve the ODE for $T$.`,
            why: [R`$T'+${c1(m * m)}T=${c1(c)}e^{-${c1(al)}t}$ with $T(0)=0$.`, R`Duhamel: $T=\int_0^te^{-${c1(m * m)}(t-s)}\,${c1(c)}e^{-${c1(al)}s}ds=${c1(c)}e^{-${c1(m * m)}t}\,\frac{e^{${f.co(g)}t}-1}{${g}}$.`, g > 0 ? R`So $T=\frac{${c}}{${g}}\big(e^{-${c1(al)}t}-e^{-${c1(m * m)}t}\big)$.` : R`So $T=\frac{${c}}{${-g}}\big(e^{-${c1(m * m)}t}-e^{-${c1(al)}t}\big)$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9) * 4, b = r.int(1, 6), T = r.int(1, 5), M = Math.max(a / 4, b * T);
          return {
            q: R`$u_t=u_{xx}$ on $0<x<1$, $0<t\le${T}$, with $u(x,0)=${a}x(1-x)$, $u(0,t)=0$ and $u(1,t)=${c1(b)}t$. Find the maximum of $u$ on the closed rectangle.`, a: M, v: Math.max(...Array.from({ length: 1001 }, (_, i) => Math.max((a * i * (1000 - i)) / 1e6, (b * T * i) / 1000))),
            why: [R`The maximum over the rectangle is attained at $t=0$, $x=0$ or $x=1$.`, R`Initial data: $\max${a}x(1-x)=${a / 4}$ at $x=\frac12$. Right side: at most $${b}\cdot${T}=${b * T}$. Left side: $0$.`, R`The largest is ${M}.`],
          };
        },
        (r) => {
          const A = r.int(-5, 5); let B = r.int(-5, 5); if (A === B) B = A + 2;
          if ((A + B) % 2) B++;
          if (A === B) B += 2;
          const m = (A + B) / 2, d = (B - A) / 2, S = `${m}+(${d})*erf(x/(2*sqrt(t)))`, u = fn(S);
          return {
            lv: 2, q: R`Solve $u_t=u_{xx}$ on $\R$, $t>0$, with $u(x,0)=${A}$ for $x<0$ and ${"$" + B + "$"} for $x>0$. Answer with $\operatorname{erf}(z)=\frac2{\sqrt\pi}\int_0^ze^{-s^2}ds$.`, a: S, dom: "pos", v: [[0.7, 0.3], [1.3, 0.8]].every(([x, t]) => { const K = (y) => Math.exp(-((x - y) ** 2) / (4 * t)) / Math.sqrt(4 * PI * t); return Math.abs(u(x, t) - A * num.int(K, -30, 0) - B * num.int(K, 0, 30)) < 1e-7; }),
            show: `$${m ? m : ""}${m ? (d < 0 ? "-" : "+") : d < 0 ? "-" : ""}${c1(Math.abs(d))}\\operatorname{erf}\\left(\\frac x{2\\sqrt t}\\right)$`,
            hint: R`Integrate the kernel over each half-line. $\frac12\big(1+\operatorname{erf}\frac x{2\sqrt t}\big)$ is the weight of $y>0$.`,
            why: [R`$u=${f.par(A)}\,w_-+${f.par(B)}\,w_+$, where $w_\pm$ is the kernel's mass on $y>0$ and $y<0$, and $w_-+w_+=1$.`, R`With $s=\frac{y-x}{2\sqrt t}$, $w_+=\frac12\big(1+\operatorname{erf}\frac x{2\sqrt t}\big)$.`, R`So $u=\frac{${A}${f.sg(B)}}2+\frac{${B}${f.sg(-A)}}2\operatorname{erf}\frac x{2\sqrt t}$. At $x=0$ it is always the average.`],
          };
        },
        {
          lv: 2, q: R`Let $g\ge0$ be continuous with compact support, $g\not\equiv0$, and let $u$ be the bounded solution of $u_t=u_{xx}$ on $\R$ with $u(\cdot,0)=g$. Which are true?`,
          multi: [[R`$u(x,t)>0$ for every $x$ and every $t>0$`, true], [R`$\int u(x,t)\,dx=\int g$ for all $t>0$`, true], [R`$\sup_xu(x,t)\le\frac1{\sqrt{4\pi t}}\int g$`, true], [R`$\int u(x,t)^2dx$ is constant in $t$`, false], [R`There is a speed $c$ with $u(x,t)=0$ for $|x|$ beyond the support of $g$ plus $ct$`, false]],
          hint: R`Look at the kernel: it is positive everywhere, has mass $1$ and peak $\frac1{\sqrt{4\pi t}}$.`,
          why: [R`The kernel is strictly positive, so the solution is too: infinite propagation speed.`, R`Integrate in $x$ first for conservation of mass, and bound the kernel by its peak for the sup estimate.`, R`$\frac{d}{dt}\int u^2=-2\int u_x^2<0$.`],
        },
        {
          lv: 2, q: R`Order the proof of the weak maximum principle: $u_t=u_{xx}$ in $Q=(0,L)\times(0,T]$ implies $\max_{\overline Q}u=\max_\Gamma u$, with $\Gamma$ the parabolic boundary.`,
          order: [R`For $\varepsilon>0$ let $w=u-\varepsilon t$, so that $w_t-w_{xx}=-\varepsilon<0$ in $Q$.`, R`Suppose the maximum of this $w$ over $\overline Q$ is at a point of $Q$. There $w_{xx}\le0$ and $w_t\ge0$.`, R`These give $w_t-w_{xx}\ge0$, contradicting the strict inequality. So $\max_{\overline Q}w=\max_\Gamma w$.`, R`Hence $u\le\varepsilon T+\max_\Gamma w\le\varepsilon T+\max_\Gamma u$ on $\overline Q$.`, R`Let $\varepsilon\to0$ in the last inequality.`],
          hint: R`Make the inequality strict first.`,
          why: [R`At a maximum with $t=T$ only $w_t\ge0$ is known, not $w_t=0$. That is still enough.`, R`Without $\varepsilon$, $u_t-u_{xx}=0$ does not contradict $\ge0$.`],
        },
        {
          lv: 3, q: R`Let $u$ be a smooth solution of $u_t=u_{xx}$ on $[0,\pi]\times[0,\infty)$ with $u(0,t)=u(\pi,t)=0$. Using $\int_0^\pi w^2\le\int_0^\pi w_x^2$ when $w(0)=w(\pi)=0$, prove $\|u(t)\|_2\le e^{-t}\|u(0)\|_2$ and deduce uniqueness.`,
          proof: {
            model: [R`Let $E(t)=\int_0^\pi u^2dx$. Differentiating under the integral (smooth $u$, compact interval): $E'=2\int uu_t=2\int uu_{xx}$.`, R`Integrate by parts. The boundary terms $[uu_x]_0^\pi$ vanish, so $E'=-2\int u_x^2dx$.`, R`The given inequality, applied to $u(\cdot,t)$, yields $E'\le-2E$.`, R`So $\frac{d}{dt}(e^{2t}E)\le0$, hence $E(t)\le e^{-2t}E(0)$. Take square roots.`, R`**Uniqueness:** the difference $w$ of two solutions with the same initial and boundary data solves the same problem with $w(x,0)=0$. So $\|w(t)\|_2\le0$ and $w=0$.`],
            rubric: [R`Differentiated the energy and used the PDE`, R`Integrated by parts and explained why boundary terms vanish`, R`Applied the Poincare inequality`, R`Integrated the differential inequality`, R`Applied the result to a difference of solutions`],
          },
        },
      ],
    },

    wave: {
      guide: {
        ideas: [
          R`**d'Alembert.** $u_{tt}=c^2u_{xx}$ with $u=g,\ u_t=h$ at $t=0$: $u(x,t)=\frac{g(x+ct)+g(x-ct)}2+\frac1{2c}\int_{x-ct}^{x+ct}h$.`,
          R`**Finite speed.** $u(x,t)$ depends only on the data in $|y-x|\le ct$. Disturbances travel at speed at most $c$.`,
          R`**Energy.** $E=\frac12\int(u_t^2+c^2|\nabla u|^2)$ is constant, for compactly supported data or for zero Dirichlet or Neumann boundary conditions.`,
          R`**Kirchhoff ($n=3$).** $u(x,t)=\partial_t\big(t\,M_g\big)+t\,M_h$, where $M_g$ is the average of $g$ over the sphere $|y-x|=ct$. Signals are sharp in $\R^3$ (Huygens) but leave a tail in $\R^2$.`,
          R`**Duhamel.** For $u_{tt}-c^2u_{xx}=F$ with zero data, $u(x,t)=\frac1{2c}\int_0^t\int_{x-c(t-s)}^{x+c(t-s)}F(y,s)\,dy\,ds$.`,
        ],
        approach: [
          R`On the whole line, use d'Alembert. For data made of pieces, find the overlap of $[x-ct,x+ct]$ with each piece.`,
          R`On an interval with fixed ends, use modes $\sin kx$ with $\cos kct$ and $\sin kct$, or extend the data oddly and periodically.`,
          R`On a half-line, reflect: odd extension for $u=0$, even extension for $u_x=0$.`,
          R`For radial solutions in $\R^3$, $w=ru$ solves the one-dimensional wave equation.`,
          R`For uniqueness or propagation speed, differentiate an energy, over the whole domain or over a shrinking cone.`,
        ],
        ex: {
          q: R`Solve $u_{tt}=4u_{xx}$ with $u(x,0)=x^2$ and $u_t(x,0)=x$.`,
          s: [R`$c=2$. First part: $\frac{(x+2t)^2+(x-2t)^2}2=x^2+4t^2$.`, R`Second part: $\frac14\int_{x-2t}^{x+2t}y\,dy=\frac14\cdot\frac{(x+2t)^2-(x-2t)^2}2=xt$.`],
          a: R`$u=x^2+4t^2+xt$`,
        },
        traps: [
          R`In $u_{tt}=9u_{xx}$ the speed is $c=3$, not $9$.`,
          R`There is no maximum principle for the wave equation.`,
          R`There is no smoothing. A corner in the data travels along characteristics for all time.`,
        ],
        fig: fig.plot({ x: [-3.2, 3.2], y: [-0.25, 2.3], h: 220, step: [1, 1], nonum: true, polys: [{ pts: [[-2, 0], [2, 0], [0, 2]], c: 1 }], pts: [[0, 2, "(x,t)", { c: 1, dx: 24, dy: 0 }]], labels: [[-2, -0.14, "x−ct", { size: 12 }], [2, -0.14, "x+ct", { size: 12 }], [0, 0.25, "domain of dependence", { size: 11 }]], alt: "Domain of dependence triangle" }),
        figcap: R`$u(x,t)$ depends only on the data on $[x-ct,x+ct]$.`,
      },
      qs: [
        (r) => {
          const c = r.int(1, 4), a = r.nz(-4, 4), b = r.nz(-5, 5), w = r.int(1, 3), T = r.int(0, 2);
          const A = [`${a}*(x^2+${c * c}*t^2)+(${b})*x*t`, `${a}*sin(${w}x)*cos(${w * c}t)+(${b})*t`, `${a}*(x^2+${c * c}*t^2)+(${b})*sin(${w}x)*sin(${w * c}t)/${w * c}`][T];
          const G = [f.lc([a], ["x^2"]), f.lc([a], [R`\sin ${c1(w)}x`]), f.lc([a], ["x^2"])][T], H = [f.lc([b], ["x"]), String(b), f.lc([b], [R`\sin ${c1(w)}x`])][T], u = fn(A), g = [(x) => a * x * x, (x) => a * Math.sin(w * x), (x) => a * x * x][T], h = [(x) => b * x, () => b, (x) => b * Math.sin(w * x)][T];
          return {
            q: R`Solve $u_{tt}=${c1(c * c)}u_{xx}$ on $\R$ with $u(x,0)=${G}$ and $u_t(x,0)=${H}$.`, a: A, v: PTS.every(([x, t]) => Math.abs(u(x, t) - (g(x + c * t) + g(x - c * t)) / 2 - num.int(h, x - c * t, x + c * t, 200) / (2 * c)) < 1e-8),
            hint: R`Use d'Alembert with $c=${c}$.`,
            why: [R`$c=${c}$. The displacement part is $\frac12\big(g(x+${c1(c)}t)+g(x-${c1(c)}t)\big)$ $=${[f.lc([a, a * c * c], ["x^2", "t^2"]), f.lc([a], [R`\sin ${c1(w)}x\cos ${c1(w * c)}t`]), f.lc([a, a * c * c], ["x^2", "t^2"])][T]}$.`, R`The velocity part is $\frac1{${2 * c}}\int_{x-${c1(c)}t}^{x+${c1(c)}t}h=${[f.lc([b], ["xt"]), f.lc([b], ["t"]), (b < 0 ? "-" : "") + (w * c === 1 ? c1(Math.abs(b)) : f.frac(Math.abs(b), w * c)) + R`\sin ${c1(w)}x\sin ${c1(w * c)}t`][T]}$.`, R`Add them.`],
          };
        },
        (r) => {
          const c = r.int(1, 4), a = r.int(1, 4), h = r.int(1, 6), x = r.int(0, 8), t = r.int(1, 5), lo = Math.max(-a, x - c * t), hi = Math.min(a, x + c * t), L = Math.max(0, hi - lo);
          return {
            q: R`$u_{tt}=${c1(c * c)}u_{xx}$ on $\R$ with $u(x,0)=0$ and $u_t(x,0)=${h}$ for $|x|\le${a}$, $0$ otherwise. Find $u(${x},${t})$.`, a: f.fr(h * L, 2 * c), v: (() => { let s = 0; const n = 4000, w = (2 * c * t) / n; for (let i = 0; i < n; i++) { const y = x - c * t + (i + 0.5) * w; if (Math.abs(y) <= a) s += h * w; } return Math.abs(s / (2 * c) - (h * L) / (2 * c)) < 0.02 ? (h * L) / (2 * c) : NaN; })(),
            hint: R`$u=\frac1{2c}\int_{x-ct}^{x+ct}u_t(y,0)\,dy$. Find the overlap of two intervals.`,
            why: [R`$c=${c}$, so the interval of dependence is $[${x - c * t},${x + c * t}]$.`, L ? R`It overlaps $[-${a},${a}]$ in $[${lo},${hi}]$, of length ${L}.` : R`It does not overlap $[-${a},${a}]$ in a set of positive length: the signal has not arrived.`, R`$u=\frac1{${2 * c}}\cdot${h}\cdot${L}=${f.frac(h * L, 2 * c)}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 4), m = r.int(1, 4), n = r.int(1, 4), a = r.int(1, 5), b = r.int(1, 5), N = b * b + c * c * m * m * a * a, g = f.gcd(N, 4);
          return {
            q: R`$u_{tt}=${c1(c * c)}u_{xx}$ on $[0,\pi]$ with fixed ends, $u(x,0)=${c1(a)}\sin ${c1(m)}x$ and $u_t(x,0)=${c1(b)}\sin ${c1(n)}x$. Find the energy $\frac12\int_0^\pi(u_t^2+${c1(c * c)}u_x^2)\,dx$ at $t=10$.`, a: `${N / g === 1 ? "" : N / g + "*"}pi${4 / g === 1 ? "" : "/" + 4 / g}`, v: num.int((x) => 0.5 * ((b * Math.sin(n * x)) ** 2 + c * c * (a * m * Math.cos(m * x)) ** 2), 0, PI, 200),
            hint: R`The energy does not depend on time.`,
            why: [R`$\frac{dE}{dt}=\int(u_tu_{tt}+${c1(c * c)}u_xu_{xt})=${c1(c * c)}[u_tu_x]_0^\pi=0$, since $u_t=0$ at the fixed ends.`, R`At $t=0$: $\frac12\Big(${b * b}\cdot\frac\pi2+${c * c}\cdot${a * a * m * m}\cdot\frac\pi2\Big)$.`, R`This is $\frac{${N}\pi}4${g > 1 ? "=" + MQ.tex(`${N / g === 1 ? "" : N / g + "*"}pi${4 / g === 1 ? "" : "/" + 4 / g}`) : ""}$.`],
          };
        },
        (r) => {
          const q = r.int(1, 4), d = q + r.int(1, 12), c = r.int(1, 5);
          return {
            lv: 2, q: R`In $\R^3$, $u_{tt}=${c1(c * c)}\Delta u$ with smooth data supported in $|x|\le${q}$. An observer is at distance ${d} from the origin. During which time interval can $u$ be nonzero there?`, a: [f.fr(d - q, c), f.fr(d + q, c)], labels: [R`t_{\text{start}}`, R`t_{\text{end}}`],
            hint: R`By Kirchhoff only the data exactly at distance $ct$ matter.`,
            why: [R`$u(x,t)$ uses the data on the sphere $|y-x|=${c1(c)}t$. The sphere must meet the ball $|y|\le${q}$.`, R`Points of the ball are at distances from ${d - q} to ${d + q} from the observer.`, R`So $t$ runs from $${f.frac(d - q, c)}$ to $${f.frac(d + q, c)}$. Afterwards it is silent (Huygens). In $\R^2$ a tail would remain.`],
          };
        },
        (r) => {
          const c = r.int(1, 3), a = r.int(0, 5), b = r.int(1, 5), k = r.pick([2, 3, 4]), A = `${a}*3*${c * c}*t^2+${b}*${c ** k}*t^${k + 1}`;
          return {
            lv: 2, q: R`Let $u_{tt}=${c1(c * c)}\Delta u$ in $\R^3$ with $u(x,0)=${a === 0 ? "0" : c1(a) + "|x|^2"}$ and $u_t(x,0)=${c1(b)}|x|^${k}$. Find $u(0,t)$ for $t>0$.`, a: A, in: "t", dom: "pos", show: `$${f.lc([3 * a * c * c, b * c ** k], ["t^2", `t^${k + 1}`])}$`,
            v: (t) => { const h = 1e-4, w = (s) => ((s + c * t) * a * (s + c * t) ** 2 + (s - c * t) * a * (s - c * t) ** 2) / 2 + num.int((y) => y * b * Math.abs(y) ** k, s - c * t, s + c * t, 400) / (2 * c); return (w(h) - w(-h)) / (2 * h); },
            hint: R`Average the data over the sphere $|y|=${c1(c)}t$, then use Kirchhoff's formula.`,
            why: [R`On $|y|=${c1(c)}t$ the averages are $M_g=${a * c * c ? c1(a * c * c) + "t^2" : "0"}$ and $M_h=${c1(b * c ** k)}t^${k}$.`, R`$u(0,t)=\partial_t(tM_g)+tM_h$.`, R`$=${f.lc([3 * a * c * c, b * c ** k], ["t^2", `t^${k + 1}`])}$.`],
          };
        },
        {
          lv: 2, q: R`Let $u_{tt}=u_{xx}$ on $\R$ with $C^\infty_c$ data unless stated. Which statements are true?`,
          multi: [[R`For each $t$, $u(\cdot,t)$ has compact support`, true], [R`If $u(x,0)$ has exactly one corner, at $x_0$, and $u_t(x,0)=0$, $u(\cdot,t)$ has corners at $x_0\pm t$ for every $t>0$`, true], [R`If $\int u_t(x,0)\,dx\ne0$ then $u(0,t)\not\to0$ as $t\to\infty$`, true], [R`$\max_x|u(x,t)|\le\max_x|u(x,0)|$ for all $t$`, false], [R`$\int u^2dx$ is constant in time`, false]],
          hint: R`Use d'Alembert for each. For the bound on $\max|u|$, take $u(x,0)=0$.`,
          why: [R`Support spreads at speed $1$. With zero velocity, $u=\frac12[g(x+t)+g(x-t)]$ copies the corner to $x_0\pm t$.`, R`For large $t$, $u(0,t)=\frac12\int_{-t}^th=\frac12\int h\ne0$: in one dimension Huygens fails for velocity data.`, R`With $u(x,0)=0$ and $u_t(x,0)\not\equiv0$ the solution becomes nonzero, so neither $\max|u|\le\max|u(x,0)|$ nor constancy of $\int u^2$ holds.`],
        },
        {
          lv: 3, q: R`Let $u_{tt}=\Delta u$ with $u=u_t=0$ on $B(x_0,t_0)$ at $t=0$. Order the proof that $u=0$ in the cone $|x-x_0|\le t_0-t$.`,
          order: [R`Let $e(t)=\frac12\int_{B(x_0,t_0-t)}(u_t^2+|\nabla u|^2)dx$.`, R`Differentiate: $e'=\int_B(u_tu_{tt}+\nabla u\cdot\nabla u_t)-\frac12\int_{\partial B}(u_t^2+|\nabla u|^2)$, where the last term comes from the shrinking ball.`, R`Integrate by parts in this formula and use the equation: $e'=\int_{\partial B}\big(u_t\,\partial_\nu u-\frac12u_t^2-\frac12|\nabla u|^2\big)$.`, R`The integrand is $\le0$, because $|u_t\,\partial_\nu u|\le\frac12u_t^2+\frac12|\nabla u|^2$. So $e'\le0$.`, R`Since $e(0)=0$ and $e\ge0$, this gives $e\equiv0$. Hence $u$ is constant in the cone, and it is $0$ at $t=0$.`],
          hint: R`Use the energy inside a ball that shrinks at speed $1$.`,
          why: [R`The energy flowing out through the side is at least what could flow in, exactly because the ball shrinks at the wave speed.`],
        },
        {
          lv: 2, q: R`"The problem $u_{tt}=u_{xx}$ on $0<x<\pi$, $0<t<\pi$ with $u=0$ on all four sides has only the zero solution." What is the correct verdict?`,
          mc: [R`False: $\sin x\sin t$ is a nonzero solution`, R`True, by the maximum principle`, R`True, by conservation of energy`, R`True, since the equation is linear and the data are zero`],
          hint: R`Try a product of sines.`,
          why: [R`$\sin x\sin t$ satisfies $u_{tt}=-u=u_{xx}$ and vanishes on all four sides.`, R`The wave equation has no maximum principle. Conservation of energy gives uniqueness when $u$ and $u_t$ are given at $t=0$, but here $u_t(x,0)=\sin x$ was not prescribed.`],
        },
        {
          lv: 3, q: R`Let $\Omega$ be a bounded smooth domain. Prove that $u_{tt}=\Delta u$ in $\Omega\times(0,T)$ with given $u$ on $\partial\Omega$ and given $u,u_t$ at $t=0$ has at most one solution in $C^2(\overline\Omega\times[0,T])$.`,
          proof: {
            model: [R`Let $w$ be the difference of two solutions. Then $w_{tt}=\Delta w$, $w=0$ on $\partial\Omega\times[0,T]$, and $w=w_t=0$ at $t=0$.`, R`Let $E(t)=\frac12\int_\Omega(w_t^2+|\nabla w|^2)dx$. Then $E'=\int_\Omega(w_tw_{tt}+\nabla w\cdot\nabla w_t)dx$.`, R`By Green's identity $\int\nabla w\cdot\nabla w_t=-\int w_t\Delta w+\int_{\partial\Omega}w_t\,\partial_\nu w\,dS$.`, R`$w=0$ on $\partial\Omega$ for all $t$, so $w_t=0$ there and the boundary term vanishes. Hence $E'=\int w_t(w_{tt}-\Delta w)=0$.`, R`$E(0)=0$, since $w_t=0$ and $\nabla w=0$ at $t=0$. So $E\equiv0$, which gives $w_t\equiv0$. As $w=0$ at $t=0$, $w\equiv0$.`],
            rubric: [R`Reduced to zero data by linearity`, R`Differentiated the energy`, R`Integrated by parts and showed $w_t=0$ on the boundary`, R`Showed $E(0)=0$, including the gradient term`, R`Concluded $w\equiv0$`],
          },
        },
      ],
    },

    shocks: {
      guide: {
        ideas: [
          R`$u_t+f(u)_x=0$. Smooth solutions are constant on lines $x=x_0+f'(g(x_0))t$. They break at $t^*=-1/\min_x\frac{d}{dx}f'(g(x))$, if that minimum is negative.`,
          R`**Weak solution.** $\displaystyle\iint_{t>0}(u\varphi_t+f(u)\varphi_x)\,dx\,dt+\int g\,\varphi(x,0)\,dx=0$ for all $\varphi\in C_c^\infty(\R\times[0,\infty))$.`,
          R`**Rankine-Hugoniot.** A jump from $u_l$ to $u_r$ along $x=s(t)$ is allowed in a weak solution iff $\dot s=\dfrac{f(u_l)-f(u_r)}{u_l-u_r}$.`,
          R`**Lax entropy condition** (convex $f$): $f'(u_l)>\dot s>f'(u_r)$. Characteristics run into the shock, so $u_l>u_r$. Entropy solutions are unique.`,
          R`**Riemann problem, $f''>0$.** If $u_l>u_r$: a shock. If $u_l<u_r$: a rarefaction $f'(u)=\frac xt$ for $f'(u_l)\le\frac xt\le f'(u_r)$.`,
        ],
        approach: [
          R`Draw the characteristics. Crossing means a shock, and a gap means a rarefaction fan.`,
          R`Compute shock speeds with Rankine-Hugoniot, using the flux of the equation as given.`,
          R`When a fan meets a shock, the state next to the shock varies. Solve $\dot s=$ Rankine-Hugoniot as an ODE, or use conservation of $\int u\,dx$.`,
          R`Check the entropy condition at each jump.`,
        ],
        ex: {
          q: R`Solve $u_t+uu_x=0$ with $u=2$ for $x<0$ and $u=0$ for $x>0$.`,
          s: [R`$f(u)=\frac{u^2}2$ is convex and $u_l=2>u_r=0$, so a shock forms.`, R`$\dot s=\frac{2-0}{2-0}=1$.`, R`Lax: $2>1>0$ holds.`],
          a: R`$u=2$ for $x<t$ and $u=0$ for $x>t$`,
        },
        traps: [
          R`Multiplying the equation by $u$ is legal for smooth solutions but changes the shock speed. Use the conserved form you are given.`,
          R`Weak solutions are not unique without an entropy condition.`,
          R`For concave flux, such as traffic $\rho(1-\rho)$, the condition reverses: shocks have $\rho_l<\rho_r$.`,
        ],
        fig: fig.draw(340, 160, [P.line(10, 135, 158, 135, {}), P.line(84, 135, 84, 12, { w: 1 }), ...[14, 28, 42, 56].map((a) => P.line(84 - a, 135, 84 + a, 135 - 2 * a, { c: 1, w: 1.5 })), ...[14, 28, 42, 56].map((a) => P.line(84 + a, 135, 84 + a, 135 - 2 * a, { c: 3, w: 1.5 })), P.line(84, 135, 143, 17, { c: 2, w: 3.4 }), P.text(84, 150, "shock", { size: 12 }), P.line(182, 135, 330, 135, {}), ...[-60, -45, -30, -15].map((a) => P.line(246 + a, 135, 246 + a, 16, { c: 1, w: 1.5 })), ...[0, 18, 36, 54, 72].map((b) => P.line(246, 135, 246 + b, 135 - 108, { c: 2, w: 1.5 })), ...[14, 30, 46].map((a) => P.line(246 + a, 135, Math.min(328, 246 + a + 80), 135 - (Math.min(328, 246 + a + 80) - 246 - a) * 1.5, { c: 3, w: 1.5 })), P.text(246, 150, "rarefaction", { size: 12 })], "Characteristics for a shock and a rarefaction"),
        figcap: R`Burgers' equation in the $(x,t)$ plane. Left: characteristics run into the shock. Right: a fan fills the gap.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 5), t = r.int(0, 4), C = [
            [R`${c1(a)}\sin ${c1(b)}x`, [1, a * b], R`$g'=${c1(a * b)}\cos ${c1(b)}x$ has minimum $-${a * b}$.`, (x) => a * Math.sin(b * x)],
            [R`-${c1(a)}\arctan ${c1(b)}x`, [1, a * b], R`$g'=-\frac{${a * b}}{1+${c1(b * b)}x^2}$ has minimum $-${a * b}$, at $x=0$.`, (x) => -a * Math.atan(b * x)],
            [R`${a}-${c1(b)}\tanh x`, [1, b], R`$g'=-${c1(b)}\operatorname{sech}^2x$ has minimum $-${b}$, at $x=0$.`, (x) => a - b * Math.tanh(x)],
            [R`\frac{${a}}{1+e^{${c1(b)}x}}`, [4, a * b], R`$g'=-${a * b}\frac{e^{${c1(b)}x}}{(1+e^{${c1(b)}x})^2}$, and the fraction is largest, $\frac14$, at $x=0$. The minimum is $-${f.frac(a * b, 4)}$.`, (x) => a / (1 + Math.exp(b * x))],
            [R`\cos ${c1(b)}x+${a}`, [1, b], R`$g'=-${c1(b)}\sin ${c1(b)}x$ has minimum $-${b}$. Adding the constant ${a} only moves everything at speed ${a}.`, (x) => Math.cos(b * x) + a],
          ][t];
          let m = 0; for (let i = -4000; i <= 4000; i++) m = Math.min(m, num.d(C[3], (i * PI) / 4000 + 0, 1e-3));
          return {
            q: R`When does the smooth solution of $u_t+uu_x=0$ with $u(x,0)=${C[0]}$ first break down?`, a: f.fr(...C[1]), v: -1 / m,
            hint: R`$t^*=-\frac1{\min g'}$.`,
            why: [R`On $x=x_0+g(x_0)t$, $u_x=\frac{g'(x_0)}{1+g'(x_0)t}$ blows up when $t=-\frac1{g'(x_0)}$.`, C[2], R`The first breaking time is $${f.frac(...C[1])}$.`],
          };
        },
        (r) => {
          const ul = r.int(1, 6), ur = r.int(-4, ul - 1), t = r.int(0, 3), F = [[R`\big(\tfrac{u^2}2\big)_x`, [ul + ur, 2], R`\frac{u_l+u_r}2`, (u) => (u * u) / 2], [R`(u^2)_x`, [ul + ur, 1], R`u_l+u_r`, (u) => u * u], [R`\big(\tfrac{u^3}3\big)_x`, [ul * ul + ul * ur + ur * ur, 3], R`\frac{u_l^2+u_lu_r+u_r^2}3`, (u) => u ** 3 / 3], [R`(u^2+3u)_x`, [ul + ur + 3, 1], R`u_l+u_r+3`, (u) => u * u + 3 * u]][t];
          return {
            q: R`A solution of $u_t+${F[0]}=0$ has a jump with $u=${ul}$ on the left and $u=${ur}$ on the right. Find the speed of the jump.`, a: f.fr(...F[1]), v: (F[3](ul) - F[3](ur)) / (ul - ur),
            why: [R`Rankine-Hugoniot: $\dot s=\frac{f(u_l)-f(u_r)}{u_l-u_r}$, which simplifies to $${F[2]}$.`, R`With $u_l=${ul}$ and $u_r=${ur}$ this is $${f.frac(...F[1])}$.`],
          };
        },
        (r) => {
          const ul = r.int(-3, 2), ur = ul + r.int(2, 5), t = r.int(1, 6), x = r.int(ul * t - 3, ur * t + 3), v = Math.max(ul, Math.min(ur, x / t)), inF = x / t > ul && x / t < ur;
          return {
            q: R`Let $u$ be the entropy solution of $u_t+uu_x=0$ with $u(x,0)=${ul}$ for $x<0$ and ${"$" + ur + "$"} for $x>0$. Find $u(${x},${t})$.`, a: inF ? f.fr(x, t) : v, v: (() => { let b = null, m = 1e9; for (let i = 0; i <= 5000; i++) { const p = ul + ((ur - ul) * i) / 5000, e = Math.abs(p * t - x); if (e < m) { m = e; b = p; } } return Math.abs(b - v) < 1e-3 ? v : NaN; })(),
            hint: R`$u_l<u_r$, so the characteristics separate. What fills the gap?`,
            why: [R`$u_l=${ul}<u_r=${ur}$ gives a rarefaction: $u=\frac xt$ for $${ul}\le\frac xt\le${ur}$, with the constant states outside.`, R`Here $\frac xt=${f.frac(x, t)}$, which is ${inF ? "inside the fan" : x / t <= ul ? "at or to the left of its left edge" : "at or to the right of its right edge"}.`, R`So $u=${inF ? f.frac(x, t) : v}$.`],
          };
        },
        (r) => {
          const A = r.int(1, 5), L = r.int(1, 6), k = r.int(2, 4), T = [2 * L, A], t = [2 * L * k * k, A];
          return {
            lv: 3, q: R`$u_t+uu_x=0$ with $u(x,0)=${A}$ for $0<x<${L}$ and $0$ otherwise. Find the time $T$ when the rarefaction catches the shock, and the shock position at time $t=${f.frac(...t)}$.`, a: [f.fr(...T), 2 * L * k], labels: ["T", R`s(t)`], v: [L / (A - A / 2), Math.sqrt(2 * A * L * ((2 * L * k * k) / A))],
            hint: R`After they meet, $u=\frac xt$ for $0<x<s(t)$. Use conservation of $\int u\,dx$.`,
            why: [R`The shock starts at ${L} with speed $${f.frac(A, 2)}$. The front edge of the fan starts at $0$ with speed ${A}. They meet when $${c1(A)}T=${L}+${f.frac(A, 2)}T$, so $T=${f.frac(...T)}$.`.replace("+1T", "+T"), R`Afterwards $u=\frac xt$ on $(0,s)$, and the mass $\frac{s^2}{2t}$ equals the initial mass $${A}\cdot${L}=${A * L}$.`, R`$s=\sqrt{${2 * A * L}t}$, which at $t=${f.frac(...t)}$ equals ${2 * L * k}.`],
          };
        },
        (r) => {
          const q = r.int(3, 9), a = r.int(1, q - 1); let b = r.int(0, q); if (a === b) b = q; const sh = b > a, w = 2 * (a + b) === q ? a + b + 1 : a + b;
          return {
            lv: 2, q: R`Traffic: $\rho_t+(\rho(1-\rho))_x=0$ with $\rho=${f.frac(a, q)}$ for $x<0$ and $\rho=${f.frac(b, q)}$ for $x>0$. Describe the entropy solution.`, mc: sh ? [R`A shock moving at speed $${f.frac(q - a - b, q)}$`, R`A shock moving at speed $${f.frac(w, q)}$`, R`A rarefaction for $${f.frac(q - 2 * b, q)}<\frac xt<${f.frac(q - 2 * a, q)}$`] : [R`A rarefaction for $${f.frac(q - 2 * a, q)}<\frac xt<${f.frac(q - 2 * b, q)}$`, R`A shock moving at speed $${f.frac(q - a - b, q)}$`, R`A shock moving at speed $${f.frac(w, q)}$`],
            hint: R`The characteristic speed is $1-2\rho$. Compare it on the two sides.`,
            why: [R`$f'(\rho)=1-2\rho$ is $${f.frac(q - 2 * a, q)}$ on the left and $${f.frac(q - 2 * b, q)}$ on the right.`, sh ? R`The left side is faster, so characteristics collide and a shock forms, with speed $\frac{f(\rho_l)-f(\rho_r)}{\rho_l-\rho_r}=1-\rho_l-\rho_r=${f.frac(q - a - b, q)}$.` : R`The left side is slower, so characteristics separate. The fan has $1-2\rho=\frac xt$ between the two speeds.`, R`The flux is concave, so the rule "shock when the left state is larger" is reversed.`],
          };
        },
        {
          lv: 2, q: R`For $u_t+\big(\frac{u^2}2\big)_x=0$, which statements are true?`,
          multi: [[R`With $u(x,0)=1_{x>0}$, the function $1_{x>t/2}$ is a weak solution`, true], [R`The entropy solution with compactly supported bounded data conserves $\int u\,dx$`, true], [R`If $g$ is $C^1$, bounded and nondecreasing, the solution stays $C^1$ for all $t>0$`, true], [R`Weak solutions with given data are unique`, false], [R`The weak solutions of $(u^2)_t+(\frac23u^3)_x=0$ have the same shock speeds`, false]],
          hint: R`Compute the Rankine-Hugoniot speed for the second conserved form.`,
          why: [R`$1_{x>t/2}$ has the correct jump speed $\frac12$, so it is a weak solution. It violates the entropy condition, and the rarefaction is another weak solution.`, R`For the form $(u^2)_t+(\frac23u^3)_x=0$ with $u_l=1,u_r=0$ the speed is $\frac23$, not $\frac12$.`, R`For nondecreasing data $1+g't\ge1$, so characteristics never cross.`],
        },
        {
          lv: 2, q: R`Order the derivation of the Rankine-Hugoniot condition for a weak solution that is $C^1$ on each side of $x=s(t)$.`,
          order: [R`Take $\varphi$ supported in a small open set $V$ around a point of the curve, and split $\iint(u\varphi_t+f(u)\varphi_x)=0$ into the parts $V_l$ and $V_r$.`, R`Integrate by parts in each part. The interior terms contain $u_t+f(u)_x$, which is $0$ where $u$ is $C^1$.`, R`So only the curve contributes: $\int_{s}\varphi\big[(u_l-u_r)\nu_t+(f(u_l)-f(u_r))\nu_x\big]=0$, with $\nu$ the normal.`, R`$\varphi$ is arbitrary, so the bracket vanishes along the curve.`, R`Insert $\nu\propto(1,-\dot s)$ in $(x,t)$ into this bracket to get $f(u_l)-f(u_r)=\dot s(u_l-u_r)$.`],
          hint: R`Start from the integral definition with a localised test function.`,
          why: [R`The condition is conservation across the jump: what flows in minus what flows out equals the rate of accumulation caused by the moving front.`],
        },
        {
          lv: 3, q: R`For $u_t+uu_x=0$ with $g=0$ for $x<0$ and $g=1$ for $x>0$, let $u_1=1_{x>t/2}$ and $u_2=0,\ \frac xt,\ 1$ for $x<0$, $0<x<t$, $x>t$. Prove that both are weak solutions and that only $u_2$ satisfies the Lax condition at all jumps.`,
          proof: {
            model: [R`A bounded function that is piecewise $C^1$, solves the equation classically in each region, takes the initial data, and satisfies Rankine-Hugoniot at each jump is a weak solution (integrate by parts in each region).`, R`**$u_1$:** it is constant on each side of $x=\frac t2$, so the PDE holds there. The jump is from $0$ to $1$ and $\frac{f(0)-f(1)}{0-1}=\frac12=\dot s$. The data are correct at $t=0$. So $u_1$ is a weak solution.`, R`**$u_2$:** in $0<x<t$, $u_t+uu_x=-\frac x{t^2}+\frac xt\cdot\frac1t=0$. The outer states are constants.`, R`$u_2$ is continuous for $t>0$: at $x=0$ both sides are $0$, and at $x=t$ both are $1$. So there are no jumps to check, and $u_2\to g$ as $t\to0$ for $x\ne0$. It is a weak solution.`, R`**Entropy:** Lax requires $u_l>\dot s>u_r$. For $u_1$ this reads $0>\frac12>1$, which is false. $u_2$ has no jumps, so the condition holds trivially.`],
            rubric: [R`Stated the criterion for piecewise smooth weak solutions`, R`Checked Rankine-Hugoniot for $u_1$`, R`Verified the PDE inside the fan for $u_2$`, R`Checked continuity of $u_2$ across $x=0$ and $x=t$`, R`Evaluated the Lax condition for $u_1$`],
          },
        },
      ],
    },

    sobolev: {
      guide: {
        ideas: [
          R`$v$ is the **weak derivative** $\partial_iu$ if $\int u\,\partial_i\varphi=-\int v\varphi$ for all $\varphi\in C_c^\infty(\Omega)$. $W^{1,p}$ consists of $u\in L^p$ with weak gradient in $L^p$. $H^1=W^{1,2}$, and $W_0^{1,p}$ is the closure of $C_c^\infty$.`,
          R`**Gagliardo-Nirenberg-Sobolev.** For $1\le p<n$ and $u\in W^{1,p}(\R^n)$: $\|u\|_{p^*}\le C\|Du\|_p$ with $\frac1{p^*}=\frac1p-\frac1n$.`,
          R`**Morrey.** If $p>n$, $W^{1,p}(\R^n)\subset C^{0,\gamma}$ with $\gamma=1-\frac np$. In general $H^k(\R^n)\subset C^m$ if $k>\frac n2+m$.`,
          R`**Rellich.** For $\Omega$ bounded with Lipschitz boundary and $p<n$, $W^{1,p}(\Omega)\subset L^q(\Omega)$ is compact for $1\le q<p^*$, but not for $q=p^*$.`,
          R`**Poincare.** For bounded $\Omega$ and $u\in W_0^{1,p}$: $\|u\|_p\le C\|Du\|_p$. For connected $\Omega$ with Lipschitz boundary, $\|u-\bar u\|_p\le C\|Du\|_p$ for $u\in W^{1,p}$.`,
        ],
        approach: [
          R`To test $|x|^{-a}\in W^{1,p}$ near $0$ in $\R^n$: compute $|Du|\sim|x|^{-a-1}$ and integrate $r^{-(a+1)p}r^{n-1}$.`,
          R`To find the only possible exponents in an inequality on $\R^n$, replace $u$ by $u(\lambda x)$ and compare powers of $\lambda$.`,
          R`In $H^s$ use the Fourier side: $\|u\|_{H^s}^2=\int(1+|\xi|^2)^s|\hat u|^2$.`,
          R`To prove estimates, start with $C_c^\infty$ and pass to the limit by density.`,
          R`To show that an embedding is not compact, use translations, or concentration $\lambda^{n/q}\varphi(\lambda x)$.`,
        ],
        ex: {
          q: R`For which $q$ can $\|u\|_{L^q(\R^3)}\le C\|\nabla u\|_{L^2(\R^3)}$ hold for all $u\in C_c^\infty$?`,
          s: [R`Let $u_\lambda(x)=u(\lambda x)$. Then $\|u_\lambda\|_q=\lambda^{-3/q}\|u\|_q$ and $\|\nabla u_\lambda\|_2=\lambda^{1-3/2}\|\nabla u\|_2$.`, R`The inequality for all $\lambda>0$ forces $-\frac3q=-\frac12$.`, R`So $q=6$, and Sobolev's theorem says it does hold.`],
          a: R`$q=6$ only`,
        },
        traps: [
          R`In the borderline case $p=n\ge2$, $W^{1,n}$ functions need not be bounded: $\ln\ln\frac1{|x|}$ near $0$.`,
          R`A classical derivative a.e. is not a weak derivative. A step function has derivative $0$ a.e. but is not in $W^{1,1}$.`,
          R`Constants break $\|u\|\le C\|Du\|$. You need zero boundary values or zero mean.`,
        ],
        fig: fig.plot({ x: [0, 1.25], y: [-0.12, 1.25], equal: true, w: 270, noaxes: true, step: [9, 9], segs: [[0, 0, 1.2, 0, { c: 0 }], [0, 0, 0, 1.2, { c: 0 }], [0.333, 0, 1.2, 0.867, { c: 1, w: 2.6 }], [0.5, 0.167, 0.5, 0, { c: 2, dash: true }]], labels: [[0.95, 0.06, "1/p", { size: 13 }], [0.1, 1.15, "1/q", { size: 13 }], [0.333, -0.07, "1/n", { c: 1, size: 12 }], [0.62, 0.8, "1/q = 1/p − 1/n", { c: 1, size: 12 }], [0.14, 0.2, "Hölder", { c: 3, size: 12 }]], pts: [[0.5, 0.167, "", { c: 2 }]], alt: "Sobolev exponents" }),
        figcap: R`Sobolev exponents: one derivative lowers $\frac1p$ by $\frac1n$. To the left of $\frac1n$ (that is, $p>n$) functions are Holder continuous.`,
      },
      qs: [
        (r) => {
          const n = r.int(2, 7), p = r.int(1, n - 1);
          return {
            q: R`For which $a>0$ is $|x|^{-a}$ in $W^{1,${p}}(B_1)$, where $B_1$ is the unit ball of $\R^${n}$? Give an interval.`, iv: `(0,${f.fr(n - p, p)})`,
            why: [R`Away from $0$, $|Du|=a|x|^{-a-1}$, so $\int_{B_1}|Du|^{${p}}\sim\int_0^1r^{-${c1(p)}(a+1)+${n - 1}}dr$.`.replace("{-(a", "{-(a"), R`This is finite iff $${c1(p)}(a+1)<${n}$, that is, $a<${f.frac(n - p, p)}$.`, R`Then $u\in L^{${p}}$ too, and the boundary term on $|x|=\varepsilon$, of size $\varepsilon^{${n - 1}-a}$, tends to $0$. So this is the weak gradient.`],
          };
        },
        (r) => {
          const n = r.int(2, 8), p = r.int(1, n - 1);
          return {
            q: R`Find the only $q$ for which $\|u\|_{L^q}\le C\|Du\|_{L^{${p}}}$ can hold for all $u\in C_c^\infty(\R^${n})$.`, a: f.fr(n * p, n - p), v: -n / (1 - n / p),
            hint: R`Replace $u(x)$ by $u(\lambda x)$.`,
            why: [R`Under $u(\lambda x)$ the left side scales by $\lambda^{-${n}/q}$ and the right by $\lambda^{1-${n}/${p}}$.`, R`Equality of the powers: $\frac1q=\frac1{${p}}-\frac1{${n}}=${f.frac(n - p, n * p)}$.`, R`So $q=${f.frac(n * p, n - p)}$, the Sobolev exponent.`],
          };
        },
        (r) => {
          const n = r.int(1, 9), m = r.int(0, 3);
          return {
            q: R`What is the smallest integer $k$ such that $H^k(\R^${n})\subset C^{${m}}(\R^${n})$?`, a: Math.floor(n / 2) + 1 + m, v: (() => { for (let k = 0; ; k++) if (2 * (m - k) + n - 1 < -1) return k; })(),
            hint: R`$D^mu$ is continuous if $|\xi|^m\hat u\in L^1$. Use Cauchy-Schwarz against $(1+|\xi|^2)^{k/2}$.`,
            why: [R`$\int|\xi|^{${m}}|\hat u|\le\|u\|_{H^k}\Big(\int\frac{|\xi|^{${2 * m}}}{(1+|\xi|^2)^k}d\xi\Big)^{1/2}$, finite iff $2k-${2 * m}>${n}$.`, R`So we need $k>${f.frac(n, 2)}+${m}$, and the least such integer is ${Math.floor(n / 2) + 1 + m}.`, R`For smaller integers $k$ the inclusion fails.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), q = n === 2 ? r.int(3, 9) : n === 3 ? r.pick([3, 4, 5]) : 3, N = n * (q - 2), M = 2 * q;
          return {
            lv: 2, q: R`For which $\theta$ can $\|u\|_{L^{${q}}}\le C\|\nabla u\|_{L^2}^\theta\|u\|_{L^2}^{1-\theta}$ hold for all $u\in C_c^\infty(\R^${n})$?`, a: f.fr(N, M), v: n / 2 - n / q,
            hint: R`Scale: $u(\lambda x)$.`,
            why: [R`The powers of $\lambda$: $-\frac{${n}}{${q}}$ on the left, and $\theta(1-\frac{${n}}2)-(1-\theta)\frac{${n}}2=\theta-\frac{${n}}2$ on the right.`, R`So $\theta=\frac{${n}}2-\frac{${n}}{${q}}=${f.frac(N, M)}$.`, R`It is in $(0,1)$, and interpolating between $L^2$ and the Sobolev estimate gives the inequality.`.replace("the Sobolev estimate", n === 2 ? "a Sobolev-type estimate" : "the Sobolev estimate")],
          };
        },
        (r) => {
          const n = r.int(1, 8), t = r.int(0, 2), C = [[R`\delta_0\in H^s(\R^${n})`, `(-inf,${f.fr(-n, 2)})`, R`$\hat\delta=1$, so $\|\delta\|_{H^s}^2=\int(1+|\xi|^2)^sd\xi$, which is finite iff $2s<-${n}$.`], [R`1_{[0,${n}]}\in H^s(\R)`, "(-inf,1/2)", R`$|\hat u(\xi)|=\big|\frac{\sin(${c1(n)}\pi\xi)}{\pi\xi}\big|\sim\frac1{|\xi|}$, so we need $\int^\infty\xi^{2s-2}d\xi<\infty$, that is, $2s-2<-1$.`], [R`e^{-${c1(n)}|x|}\in H^s(\R)`, "(-inf,3/2)", R`$\hat u(\xi)=\frac{${2 * n}}{${n * n}+4\pi^2\xi^2}\sim\xi^{-2}$, so we need $2s-4<-1$.`]][t];
          return { lv: 2, q: R`For which real $s$ is $${C[0]}$? Give an interval.`, iv: C[1], hint: R`Find how fast the Fourier transform decays and test $\int(1+|\xi|^2)^s|\hat u|^2d\xi$.`, why: [C[2], R`So $s$ ranges over $${MQ.ivTex(C[1])}$.`] };
        },
        (r) => {
          const L = r.int(1, 12), N = r.bool();
          return {
            q: N ? R`Find the best constant $C$ in $\|u\|_{L^2(0,${L})}\le C\|u'\|_{L^2(0,${L})}$ for $u\in H^1(0,${L})$ with $\int_0^{${L}}u=0$.` : R`Find the best constant $C$ in $\|u\|_{L^2(0,${L})}\le C\|u'\|_{L^2(0,${L})}$ for $u\in H^1_0(0,${L})$.`, a: L === 1 ? "1/pi" : `${L}/pi`,
            v: (() => { const w = PI / L; return Math.sqrt(num.int((x) => (N ? Math.cos(w * x) : Math.sin(w * x)) ** 2, 0, L, 100) / num.int((x) => (w * (N ? Math.sin(w * x) : Math.cos(w * x))) ** 2, 0, L, 100)); })(),
            hint: R`$\frac1{C^2}$ is the smallest eigenvalue of $-u''=\lambda u$ with the right boundary conditions.`,
            why: [R`Minimise $\int u'^2/\int u^2$. The eigenfunctions are ${N ? R`$\cos\frac{k\pi x}{${L}}$ (natural boundary condition $u'=0$, and $k\ge1$ because the mean is zero)` : R`$\sin\frac{k\pi x}{${L}}$, $k\ge1$`}.`, R`The eigenvalues are $\big(\frac{k\pi}{${L}}\big)^2$, the smallest being $\frac{\pi^2}{${L * L}}$.`, R`$C=\frac{${L}}\pi$, attained at $k=1$.`],
          };
        },
        {
          lv: 2, q: R`Which functions belong to the given space?`,
          multi: [[R`$|x|$ in $H^1(-1,1)$`, true], [R`$\ln\ln\frac1{|x|}$ in $H^1$ of the disc $|x|<\frac13$ in $\R^2$`, true], [R`$1_{(0,1)}$ in $H^1(-1,1)$`, false], [R`The Cantor function in $W^{1,1}(0,1)$`, false], [R`$\sqrt x$ in $H^1(0,1)$`, false]],
          hint: R`In one dimension $W^{1,1}$ functions are absolutely continuous. For $\ln\ln\frac1{|x|}$, integrate $|\nabla u|^2$ in polar coordinates.`,
          why: [R`$|x|'=\sgn x$ weakly. For $\ln\ln\frac1r$, $|\nabla u|=\frac1{r\ln(1/r)}$ and $\int\frac{r\,dr}{r^2\ln^2(1/r)}<\infty$. So $H^1$ in the plane contains unbounded functions.`, R`$1_{(0,1)}$ has distributional derivative $\delta_0$, not a function. The Cantor function is not absolutely continuous.`, R`$\sqrt x$ has derivative $\frac1{2\sqrt x}$, and $\int_0^1\frac{dx}{4x}=\infty$. It is in $W^{1,p}$ only for $p<2$.`],
        },
        {
          lv: 3, q: R`$\Omega$ is bounded, connected and Lipschitz. Order the proof by contradiction of $\|u-\bar u\|_2\le C\|Du\|_2$ on $H^1(\Omega)$, where $\bar u$ is the mean.`,
          order: [R`If it fails, then after subtracting means and normalising there are $u_k$ with $\bar u_k=0$, $\|u_k\|_2=1$ and $\|Du_k\|_2<\frac1k$.`, R`So $(u_k)$ is bounded in $H^1$, and by Rellich a subsequence converges in $L^2$ to some $u$, with $\bar u=0$ and $\|u\|_2=1$.`, R`Testing this limit with $\varphi\in C_c^\infty$: $\int u\,\partial_i\varphi=\lim\int u_k\partial_i\varphi=-\lim\int\partial_iu_k\varphi=0$, so $Du=0$.`, R`$\Omega$ is connected, so $u$ is constant. Mean zero makes it $0$, contradicting $\|u\|_2=1$.`],
          hint: R`Negate the inequality for $C=k$ and normalise.`,
          why: [R`Compactness keeps $\|u\|_2=1$ in the limit. Weak convergence alone would not.`, R`Connectedness is needed: on two separate balls of equal size, a function equal to $1$ on one and $-1$ on the other has zero mean and zero gradient.`],
        },
        {
          lv: 3, q: R`Prove $\|u\|_\infty^2\le\|u\|_{L^2}\|u'\|_{L^2}$ for $u\in C_c^\infty(\R)$ (real valued), and deduce that every $u\in H^1(\R)$ has a bounded continuous representative.`,
          proof: {
            model: [R`For $u\in C_c^\infty(\R)$, $u(x)^2=2\int_{-\infty}^xuu'$ and also $u(x)^2=-2\int_x^\infty uu'$.`, R`Add them: $2u(x)^2\le2\int_{\R}|uu'|$. By Cauchy-Schwarz $u(x)^2\le\|u\|_2\|u'\|_2$ for every $x$.`, R`Let $u\in H^1(\R)$. By density choose $u_k\in C_c^\infty(\R)$ with $u_k\to u$ in $H^1$.`, R`Apply the inequality to $u_k-u_m$: $\|u_k-u_m\|_\infty^2\le\|u_k-u_m\|_2\|u_k'-u_m'\|_2\to0$. So $(u_k)$ is uniformly Cauchy and converges uniformly to a bounded continuous $\tilde u$.`, R`A subsequence of $u_k$ converges to $u$ a.e., so $\tilde u=u$ a.e. Passing to the limit, $\tilde u$ satisfies the same inequality.`],
            rubric: [R`Wrote $u(x)^2$ as an integral of $2uu'$`, R`Used both sides, or another argument, to get constant $1$`, R`Applied Cauchy-Schwarz`, R`Used density and applied the estimate to differences`, R`Identified the uniform limit with $u$ a.e.`],
          },
        },
      ],
    },

    elliptic: {
      guide: {
        ideas: [
          R`**Weak form** of $-\operatorname{div}(A\nabla u)+cu=f$, $u=0$ on $\partial\Omega$: find $u\in H_0^1(\Omega)$ with $B[u,v]=\int A\nabla u\cdot\nabla v+cuv=\int fv$ for all $v\in H_0^1(\Omega)$.`,
          R`**Uniform ellipticity.** $\xi\cdot A(x)\xi\ge\theta|\xi|^2$ for a.e. $x$ and all $\xi$, with $\theta>0$.`,
          R`**Lax-Milgram.** Let $B$ be bilinear on a real Hilbert space $H$ with $|B[u,v]|\le\alpha\|u\|\|v\|$ and $B[u,u]\ge\beta\|u\|^2$, $\beta>0$. For each $F\in H^*$ there is a unique $u$ with $B[u,v]=F(v)$ for all $v$, and $\|u\|\le\frac1\beta\|F\|$.`,
          R`**Fredholm alternative.** For $L$ uniformly elliptic with bounded coefficients on bounded $\Omega$: either $Lu=f$ has a unique weak solution for every $f\in L^2$, or $Lu=0$ has nonzero solutions. Then $Lu=f$ is solvable iff $f\perp\ker L^*$.`,
          R`**Regularity.** If $f\in L^2$ and $A\in C^1$, then $u\in H^2_{loc}$. Smooth coefficients and $f$ give smooth $u$ inside.`,
        ],
        approach: [
          R`Multiply by a test function and integrate by parts. Conditions on $u$ itself go into the space. Conditions on the flux come out of the boundary terms.`,
          R`Check boundedness, then coercivity. Poincare controls $\|u\|_2$ by $\|\nabla u\|_2$ on $H_0^1$.`,
          R`If coercivity fails, add $\mu u$ and use the Fredholm alternative.`,
          R`To read a boundary value problem from a weak form: test with $C_c^\infty$ to find the PDE, then with general $v$ to find the boundary condition.`,
        ],
        ex: {
          q: R`For which $\lambda$ does Lax-Milgram apply to $-u''-\lambda u=f$ on $H_0^1(0,\pi)$?`,
          s: [R`$B[u,u]=\int u'^2-\lambda\int u^2$. On $H_0^1(0,\pi)$, $\int u^2\le\int u'^2$ with equality for $\sin x$.`, R`For $0\le\lambda<1$: $B[u,u]\ge(1-\lambda)\int u'^2$. For $\lambda<0$: $B[u,u]\ge\int u'^2$.`, R`At $\lambda\ge1$, $B[\sin x,\sin x]=(1-\lambda)\frac\pi2\le0$.`],
          a: R`$\lambda<1$`,
        },
        traps: [
          R`Failure of coercivity does not mean there is no solution. For $\lambda$ between eigenvalues there is a unique solution.`,
          R`Neumann conditions are natural: they are not imposed on the space. For $-\Delta u=f$ with Neumann data you need $\int f+\int_{\partial\Omega}g=0$.`,
          R`Lax-Milgram does not need $B$ to be symmetric. If it is symmetric, the Riesz theorem is enough.`,
        ],
        fig: fig.plot({ x: [0, 1.05], y: [0, 1.1], h: 200, step: [0.5, 0.5], fns: [{ f: (x) => (x <= 1 ? (x < 0.5 ? 1.6 * x : 0.8 + 0.4 * (x - 0.5)) : NaN), c: 1 }], segs: [[0.5, 0, 0.5, 1.05, { c: 2, dash: true }]], labels: [[0.25, 0.95, "a = 1", { size: 13 }], [0.77, 0.6, "a = 4", { size: 13 }], [0.3, 0.28, "u", { c: 1 }]], alt: "Weak solution with discontinuous coefficient" }),
        figcap: R`A weak solution of $(a(x)u')'=0$ with discontinuous $a$: $u$ is continuous, and the flux $au'$ is continuous while $u'$ jumps.`,
      },
      qs: [
        (r) => {
          const L = r.int(1, 9), k = r.int(1, 4);
          return {
            q: R`For which $\lambda$ is $B[u,v]=\displaystyle\int_0^{${L}}(${c1(k)}u'v'-\lambda uv)\,dx$ coercive on $H_0^1(0,${L})$? Give an interval.`, iv: `(-inf,${k === 1 ? "" : k + "*"}pi^2${L === 1 ? "" : "/" + L * L})`,
            hint: R`Use the sharp Poincare inequality on $(0,${L})$.`,
            why: [R`The sharp inequality is $\int u^2\le\frac{${L * L}}{\pi^2}\int u'^2$, with equality for $\sin\frac{\pi x}{${L}}$.`, R`For $\lambda\ge0$: $B[u,u]\ge\big(${k}-\frac{${c1(L * L)}\lambda}{\pi^2}\big)\int u'^2$, which is coercive iff $\lambda<\frac{${c1(k)}\pi^2}{${L * L}}$.`, R`At that value, $B[u,u]=0$ for $u=\sin\frac{\pi x}{${L}}$. Negative $\lambda$ only helps.`],
          };
        },
        (r) => {
          const [a, b, c, l, m] = r.pick([[2, 1, 2, 1, 3], [5, 2, 2, 1, 6], [3, 1, 3, 2, 4], [4, 2, 1, 0, 5], [6, 2, 3, 2, 7], [5, 1, 5, 4, 6], [8, 2, 5, 4, 9], [3, 2, 3, 1, 5], [4, 3, 4, 1, 7], [7, 3, -1, -2, 8]]), s = r.bool() ? 1 : -1;
          return {
            q: R`Find the largest $\theta$ with $\xi\cdot A\xi\ge\theta|\xi|^2$ for all $\xi\in\R^2$, where $A=${f.mat([[a, s * b], [s * b, c]])}$.`, a: l, v: Math.min(...Array.from({ length: 20001 }, (_, i) => { const t = (PI * i) / 20000, x = Math.cos(t), y = Math.sin(t); return a * x * x + 2 * s * b * x * y + c * y * y; })),
            hint: R`It is the smallest eigenvalue of the symmetric matrix.`,
            why: [R`The eigenvalues solve $\lambda^2-${a + c}\lambda${f.sg(a * c - b * b)}=0$, so $\lambda=${l}$ or $${m}$.`, R`The minimum of $\xi\cdot A\xi$ over unit vectors is the smaller one, ${"$" + l + "$"}.`, l > 0 ? R`It is positive, so $-\operatorname{div}(A\nabla u)$ is uniformly elliptic.` : R`It is not positive, so the operator $-\operatorname{div}(A\nabla u)$ is **not** elliptic.`],
          };
        },
        (r) => {
          const q = r.int(2, 5), p = r.int(1, q - 1), a = r.int(1, 6); let b = r.int(1, 6); if (a === b) b++;
          const N = p * b, M = p * b + (q - p) * a;
          return {
            lv: 2, q: R`$u\in H^1(0,1)$ is the weak solution of $(a(x)u')'=0$ with $u(0)=0$, $u(1)=1$, where $a=${a}$ on $(0,${f.frac(p, q)})$ and $a=${b}$ on $(${f.frac(p, q)},1)$. Find $u\big(${f.frac(p, q)}\big)$.`, a: f.fr(N, M), v: num.int(() => 1 / a, 0, p / q, 10) / (num.int(() => 1 / a, 0, p / q, 10) + num.int(() => 1 / b, p / q, 1, 10)),
            hint: R`The weak form makes the flux $a(x)u'$ constant across the interface.`,
            why: [R`$\int au'v'=0$ for all $v\in C_c^\infty(0,1)$ means $au'=K$, a constant.`, R`So $u'=\frac K{${a}}$ and then $\frac K{${b}}$. $u(1)=1$ gives $K\big(${f.frac(p, q * a)}+${f.frac(q - p, q * b)}\big)=1$, so $K=${f.frac(q * a * b, M)}$.`, R`$u\big(${f.frac(p, q)}\big)=${f.frac(p, q * a)}K=${f.frac(N, M)}$.`],
          };
        },
        (r) => {
          const n = r.int(1, 9), k = r.int(1, 4), c = [(n % 2 ? -1 : 1) * 2 * k, n];
          return {
            lv: 2, q: R`For which $c$ does $-u''-${c1(n * n)}u=${c1(k)}x+c\sin ${c1(n)}x$ on $(0,\pi)$, $u(0)=u(\pi)=0$, have a solution?`, a: f.fr(...c), v: -num.int((x) => k * x * Math.sin(n * x), 0, PI) / num.int((x) => Math.sin(n * x) ** 2, 0, PI),
            hint: R`The homogeneous problem has a nonzero solution. Apply the Fredholm alternative.`,
            why: [R`$\sin ${c1(n)}x$ solves the homogeneous problem, and the operator is symmetric. So we need $\int_0^\pi(${c1(k)}x+c\sin ${c1(n)}x)\sin ${c1(n)}x\,dx=0$.`, R`$\int_0^\pi x\sin ${c1(n)}x\,dx=\frac{(-1)^{${n + 1}}\pi}{${n}}$ and $\int_0^\pi\sin^2${c1(n)}x\,dx=\frac\pi2$.`, R`$c=${n % 2 ? "-" : ""}\frac{${2 * k}}{${n}}${f.gcd(2 * k, n) > 1 ? "=" + f.frac(...c) : ""}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`\int_\Omega\nabla u\cdot\nabla v+\int_{\partial\Omega}uv=\int_\Omega fv`, R`-\Delta u=f`, R`\partial_\nu u+u=0`, [R`\partial_\nu u=0`, R`u=0`, R`\partial_\nu u-u=0`], R`$\int_{\partial\Omega}(\partial_\nu u+u)v=0$`],
            [R`\int_\Omega\nabla u\cdot\nabla v+uv=\int_\Omega fv`, R`-\Delta u+u=f`, R`\partial_\nu u=0`, [R`u=0`, R`\partial_\nu u+u=0`, R`\text{no condition}`], R`$\int_{\partial\Omega}(\partial_\nu u)v=0$`],
            [R`\int_\Omega\nabla u\cdot\nabla v+uv=\int_\Omega fv+\int_{\partial\Omega}gv`, R`-\Delta u+u=f`, R`\partial_\nu u=g`, [R`u=g`, R`\partial_\nu u=-g`, R`\partial_\nu u+u=g`], R`$\int_{\partial\Omega}(\partial_\nu u-g)v=0$`],
            [R`\int_\Omega A\nabla u\cdot\nabla v+uv=\int_\Omega fv`, R`-\operatorname{div}(A\nabla u)+u=f`, R`\nu\cdot A\nabla u=0`, [R`\partial_\nu u=0`, R`u=0`, R`A\nabla u=0`], R`$\int_{\partial\Omega}(\nu\cdot A\nabla u)v=0$`],
            [R`\int_\Omega\nabla u\cdot\nabla v+3\int_{\partial\Omega}uv=\int_\Omega fv+\int_{\partial\Omega}gv`, R`-\Delta u=f`, R`\partial_\nu u+3u=g`, [R`\partial_\nu u=g-u`, R`3u=g`, R`\partial_\nu u-3u=g`], R`$\int_{\partial\Omega}(\partial_\nu u+3u-g)v=0$`],
          ]);
          return { lv: 2, q: R`A smooth $u$ satisfies $$${C[0]}$$ for all $v\in H^1(\Omega)$. The PDE is $${C[1]}$. What holds on $\partial\Omega$?`, mc: [`$${C[2]}$`, ...C[3].map((x) => `$${x}$`)], hint: R`Integrate by parts and look at what multiplies $v$ on the boundary.`, why: [R`Green's identity moves the derivative off $v$ and produces a boundary integral. Testing with $v\in C_c^\infty$ gives the PDE, so the interior terms cancel.`, R`What is left is ${C[4]} for all $v$, and $v$ is arbitrary on the boundary.`, R`So $${C[2]}$ on $\partial\Omega$. Because $v$ ranges over all of $H^1$, the condition on $u$ is natural and not built into the space.`] };
        },
        {
          lv: 2, q: R`$\Omega$ is bounded and smooth. Which statements are true?`,
          multi: [[R`$-\Delta u=f$ has a unique weak solution in $H_0^1(\Omega)$ for every $f\in L^2(\Omega)$`, true], [R`If $\lambda$ is not a Dirichlet eigenvalue of $-\Delta$, then $-\Delta u-\lambda u=f$ has a unique solution in $H_0^1$ for every $f\in L^2$`, true], [R`A weak solution of $\Delta u=0$ in $\Omega$ is $C^\infty$ inside $\Omega$`, true], [R`Lax-Milgram requires $B$ to be symmetric`, false], [R`$-\Delta u=1$ in $\Omega$, $\partial_\nu u=0$ on $\partial\Omega$ has a weak solution`, false]],
          hint: R`Test the Neumann problem with $v=1$.`,
          why: [R`Poincare makes $\int\nabla u\cdot\nabla v$ coercive on $H_0^1$. For $-\Delta u-\lambda u=f$ use the Fredholm alternative, which covers $\lambda$ where coercivity fails.`, R`Interior smoothness is Weyl's lemma.`, R`With $v=1$ the weak Neumann form gives $0=\int_\Omega1=|\Omega|$, which is false.`],
        },
        {
          lv: 3, q: R`Order the proof of Lax-Milgram, with constants $\alpha$ (boundedness) and $\beta$ (coercivity).`,
          order: [R`For fixed $u$, $v\mapsto B[u,v]$ is bounded. By Riesz there is $Au\in H$ with $B[u,v]=(Au,v)$, and $A$ is linear and bounded.`, R`Coercivity gives $\beta\|u\|^2\le B[u,u]=(Au,u)\le\|Au\|\|u\|$, so $\|Au\|\ge\beta\|u\|$.`, R`From this lower bound, $A$ is injective and its range is closed.`, R`If $w\perp$ this closed range, then $\beta\|w\|^2\le B[w,w]=(Aw,w)=0$, so $w=0$ and $A$ is onto.`, R`Given $F\in H^*$, write $F(v)=(z,v)$ by Riesz and solve $Au=z$ with the bijection $A$.`],
          hint: R`Turn the bilinear form into an operator first.`,
          why: [R`Coercivity is used twice: for the lower bound on $\|Au\|$ and for the density of the range.`, R`Uniqueness and $\|u\|\le\frac1\beta\|F\|$ both come from the lower bound.`],
        },
        {
          lv: 3, q: R`Let $\Omega$ be bounded, $A\in L^\infty$ uniformly elliptic with constant $\theta$ (not necessarily symmetric), $c\in L^\infty$ with $c\ge0$, and $f\in L^2$. Prove $-\operatorname{div}(A\nabla u)+cu=f$ has a unique weak solution in $H_0^1(\Omega)$.`,
          proof: {
            model: [R`Use $\|u\|_{H_0^1}=\|\nabla u\|_2$, which is equivalent to the $H^1$ norm by Poincare: $\|u\|_2\le C_P\|\nabla u\|_2$. Let $B[u,v]=\int A\nabla u\cdot\nabla v+cuv$.`, R`**Bounded:** $|B[u,v]|\le\|A\|_\infty\|\nabla u\|_2\|\nabla v\|_2+\|c\|_\infty\|u\|_2\|v\|_2\le(\|A\|_\infty+\|c\|_\infty C_P^2)\|\nabla u\|_2\|\nabla v\|_2$.`, R`**Coercive:** $B[u,u]\ge\theta\int|\nabla u|^2+\int cu^2\ge\theta\|\nabla u\|_2^2$, using $c\ge0$.`, R`**Right side:** $F(v)=\int fv$ is a bounded functional, as $|F(v)|\le\|f\|_2\|v\|_2\le C_P\|f\|_2\|\nabla v\|_2$.`, R`Lax-Milgram gives exactly one $u\in H_0^1$ with $B[u,v]=F(v)$ for all $v\in H_0^1$. That is the definition of a weak solution. Also $\|\nabla u\|_2\le\frac{C_P}\theta\|f\|_2$.`],
            rubric: [R`Wrote the weak formulation on the right space`, R`Proved boundedness of $B$`, R`Proved coercivity using ellipticity and $c\ge0$`, R`Showed $v\mapsto\int fv$ is bounded, using Poincare`, R`Cited Lax-Milgram (symmetry not assumed)`],
          },
        },
      ],
    },

    calcvar: {
      guide: {
        ideas: [
          R`**Euler-Lagrange.** If $u\in C^2$ minimises $I[u]=\int_a^bL(x,u,u')dx$ with fixed ends, then $\frac{d}{dx}L_p(x,u,u')=L_z(x,u,u')$. In $\R^n$: $-\operatorname{div}L_p(x,u,Du)+L_z(x,u,Du)=0$.`,
          R`**First integral.** If $L$ does not depend on $x$, then $u'L_p-L$ is constant along solutions.`,
          R`**Direct method.** If $L$ is continuous, convex in $p$, and coercive ($L\ge\alpha|p|^q-\beta$, $q>1$), then $I$ is weakly lower semicontinuous on $W^{1,q}$ and attains its minimum over $W^{1,q}$ functions with given boundary values (if $I$ is finite somewhere).`,
          R`**Constraints.** Minimisers of $I$ subject to $J[u]=c$ satisfy the Euler-Lagrange equation of $I-\lambda J$ for some $\lambda$, unless $J$ is critical at $u$.`,
          R`**Second variation.** A minimiser has $L_{pp}(x,u,u')\ge0$ (Legendre). Beyond a conjugate point an extremal is no longer a minimiser.`,
        ],
        approach: [
          R`Write $L(x,z,p)$ and compute $L_p$ and $L_z$. If $L$ has no $z$, then $L_p$ is constant. If it has no $x$, use the first integral.`,
          R`Solve the ODE with the boundary conditions.`,
          R`If $L$ is jointly convex in $(z,p)$, every solution of Euler-Lagrange is a global minimiser. Otherwise compare with competitors.`,
          R`To disprove existence, find a sequence whose energy tends to the infimum, and show that the infimum is not attained.`,
        ],
        ex: {
          q: R`Minimise $\int_0^1u'^2dx$ subject to $u(0)=u(1)=0$ and $\int_0^1u\,dx=1$.`,
          s: [R`Euler-Lagrange with multiplier: $-2u''=\lambda$, so $u=kx(1-x)$.`, R`$\int_0^1kx(1-x)dx=\frac k6=1$, so $k=6$.`, R`$\int u'^2=36\int_0^1(1-2x)^2dx=12$. The functional is convex and the constraint linear, so this is the minimum.`],
          a: R`$u=6x(1-x)$ with minimum $12$`,
        },
        traps: [
          R`Solutions of Euler-Lagrange are only critical points. Convexity or a direct comparison is needed to call them minimisers.`,
          R`Without convexity in $p$, minimising sequences can oscillate and the infimum may not be attained.`,
          R`Weak convergence does not give $\int|Du_k|^2\to\int|Du|^2$, only $\liminf\ge$.`,
        ],
        fig: fig.plot({ x: [0, 1.02], y: [-0.06, 0.62], h: 190, step: [0.5, 0.25], fns: [[1, 1], [4, 2], [16, 3]].map(([n, c]) => ({ f: (x) => { const s = (x * n) % 1; return x > 1 ? NaN : Math.min(s, 1 - s) / n; }, c })), labels: [[0.28, 0.42, "n=1", { c: 1 }], [0.38, 0.19, "n=4", { c: 2 }], [0.5, 0.11, "n=16", { c: 3 }]], alt: "Minimising sequence of zigzags" }),
        figcap: R`Zigzags with slopes $\pm1$ make $\int(u'^2-1)^2+u^2$ tend to $0$, but their limit $u=0$ has energy $1$.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 4), b = r.int(1, 6), L = r.int(1, 2), A = `${b}*sinh(${k}x)/sinh(${k * L})`;
          const u = fn(A);
          return {
            q: R`Find the minimiser of $\displaystyle\int_0^{${L}}(u'^2+${c1(k * k)}u^2)\,dx$ with $u(0)=0$, $u(${L})=${b}$.`, a: A, v: Math.abs(u(L) - b) < 1e-9 && [0.3, 0.7].every((x) => Math.abs(num.d((y) => num.d((s) => u(s), y), x) - k * k * u(x)) < 1e-4 * (1 + k * k * Math.abs(u(x)))),
            show: `$\\dfrac{${c1(b)}\\sinh(${c1(k)}x)}{\\sinh ${k * L}}$`,
            why: [R`$L_p=2u'$ and $L_z=${2 * k * k}u$, so the Euler-Lagrange equation is $u''=${c1(k * k)}u$.`, R`$u(0)=0$ gives $u=B\sinh(${c1(k)}x)$, and $u(${L})=${b}$ gives $B=\frac{${b}}{\sinh ${k * L}}$.`, R`The integrand is strictly convex in $(u,u')$, so this is the unique minimiser.`],
          };
        },
        (r) => {
          const c = r.int(1, 6), L = r.int(1, 4);
          return {
            q: R`Find the minimum of $\displaystyle\int_0^{${L}}\Big(\tfrac12u'^2-${c1(c)}u\Big)dx$ over $u$ with $u(0)=u(${L})=0$.`, a: f.fr(-c * c * L ** 3, 24), v: num.int((x) => 0.5 * ((c * (L - 2 * x)) / 2) ** 2 - (c * c * x * (L - x)) / 2, 0, L, 50),
            hint: R`The Euler-Lagrange equation is $-u''=${c}$.`,
            why: [R`$-u''=${c}$ with zero ends gives $u=${c === 2 ? "" : f.frac(c, 2)}x(${L}-x)$.`, R`Multiplying the equation by $u$ and integrating: $\int u'^2=${c1(c)}\int u$. So the minimum is $-\frac{${c}}2\int_0^{${L}}u$.`, R`$\int_0^{${L}}u=${f.frac(c, 2)}\cdot\frac{${L ** 3}}6$, and the minimum is $${f.frac(-c * c * L ** 3, 24)}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), b = r.int(2, 4), B = r.int(1, 5), m = k - 1, d = b ** m - 1, A = `${B * b ** m}/${d}*(1-x^(-${m}))`;
          const u = fn(A);
          return {
            lv: 2, q: R`Find the minimiser of $\displaystyle\int_1^{${b}}x^{${k}}u'^2dx$ with $u(1)=0$ and $u(${b})=${B}$.`, a: A, dom: "pos", v: Math.abs(u(1)) < 1e-9 && Math.abs(u(b) - B) < 1e-9 && Math.abs(num.d((y) => y ** k * num.d((s) => u(s), y), 1.4)) < 1e-4, show: `$${f.frac(B * b ** m, d)}\\left(1-\\dfrac1{x${m === 1 ? "" : `^{${m}}`}}\\right)$`.replace("$1\\left", "$\\left"),
            hint: R`The integrand does not contain $u$, so $L_p$ is constant.`,
            why: [R`$2x^{${k}}u'=$ constant, so $u'=Cx^{-${k}}$ and $u=a+bx^{-${m}}$ for constants $a,b$.`.replace("x^{-1}$ for", "x^{-1}$ for"), R`$u(1)=0$ gives $u=K(1-x^{-${m}})$.`, R`$u(${b})=${B}$: $K\cdot\frac{${d}}{${b ** m}}=${B}$, so $K=${f.frac(B * b ** m, d)}$.`],
          };
        },
        (r) => {
          const L = r.int(1, 5), A = r.int(1, 6);
          return {
            lv: 2, q: R`Minimise $\displaystyle\int_0^{${L}}u'^2dx$ subject to $u(0)=u(${L})=0$ and $\displaystyle\int_0^{${L}}u\,dx=${A}$. What is the minimum value?`, a: f.fr(12 * A * A, L ** 3), v: num.int((x) => (((6 * A) / L ** 3) * (L - 2 * x)) ** 2, 0, L, 50),
            hint: R`Use a Lagrange multiplier: $-2u''=\lambda$.`,
            why: [R`$u''$ is constant, so $u=kx(${L}-x)$.`, R`$\int_0^{${L}}u=\frac{${L ** 3}k}6=${A}$ gives $k=${f.frac(6 * A, L ** 3)}$.`, R`$\int_0^{${L}}k^2(${L}-2x)^2dx=k^2\cdot\frac{${L ** 3}}3=${f.frac(12 * A * A, L ** 3)}$. Convexity makes it the minimum.`],
          };
        },
        (r) => {
          const w = r.int(1, 12);
          return {
            lv: 3, q: R`For which $T>0$ is $\displaystyle\int_0^T(u'^2-${c1(w * w)}u^2)\,dx\ge0$ for every $u\in H_0^1(0,T)$? Give an interval for $T$.`, iv: `(0,pi${w === 1 ? "" : "/" + w}]`,
            hint: R`Expand $u$ in $\sin\frac{k\pi x}T$, or find the first conjugate point of $u''+${c1(w * w)}u=0$.`,
            why: [R`With $u=\sum b_k\sin\frac{k\pi x}T$ the integral is $\frac T2\sum b_k^2\big(\frac{k^2\pi^2}{T^2}-${w * w}\big)$.`, R`All coefficients are $\ge0$ iff $\frac{\pi^2}{T^2}\ge${w * w}$, that is, $T\le\frac\pi{${w}}$.`.replace(R`\frac\pi{1}`, R`\pi`), R`$T=\frac\pi{${w}}$ is the first zero of $\sin ${c1(w)}x$, the conjugate point. Beyond it $u=0$ is no longer a minimiser.`.replace(R`\frac\pi{1}`, R`\pi`)],
          };
        },
        {
          lv: 2, q: R`Let $I[u]=\int_0^1\big((u'^2-1)^2+u^2\big)dx$ on $W^{1,4}_0(0,1)$. "$I$ attains its infimum." Which step fails?`,
          mc: [R`$I\ge0$, so there is a minimising sequence $(u_k)$`, R`$I[u_k]$ bounded makes $(u_k)$ bounded in $W^{1,4}_0$`, R`By reflexivity a subsequence converges weakly to some $u\in W_0^{1,4}$`, R`$I[u]\le\liminf I[u_k]$ by weak lower semicontinuity`, R`So $I[u]=\inf I$`], keep: true, ans: 3,
          hint: R`Is $(p^2-1)^2$ convex in $p$?`,
          why: [R`$(p^2-1)^2$ is not convex, so $I$ is not weakly lower semicontinuous.`, R`Zigzags with slopes $\pm1$ and height tending to $0$ give $I[u_k]\to0$ with $u_k\rightharpoonup0$, but $I[0]=1$.`, R`$I[u]=0$ would need $u=0$ and $|u'|=1$ a.e. at once, so the infimum $0$ is not attained.`],
        },
        {
          lv: 2, q: R`Which statements are true for $I[u]=\int_\Omega L(Du)\,dx$ with $L$ smooth and $\Omega$ bounded and smooth?`,
          multi: [[R`If $L$ is convex with $L(p)\ge\alpha|p|^2-\beta$, $\alpha>0$, then $I$ attains its minimum over $H_0^1(\Omega)$`, true], [R`If $L$ is strictly convex, $I$ has at most one minimiser in $H_0^1(\Omega)$ with finite energy`, true], [R`If $L$ is convex, every $C^2(\overline\Omega)$ solution of $\operatorname{div}L_p(Du)=0$ minimises $I$ among $C^1(\overline\Omega)$ functions with its boundary values`, true], [R`If $u$ solves the Euler-Lagrange equation, $u$ is a minimiser, for any $L$`, false], [R`If $u_k\rightharpoonup u$ in $H^1$, then $\int|Du_k|^2\to\int|Du|^2$`, false]],
          hint: R`For $C^2$ solutions with convex $L$, use $L(q)\ge L(p)+L_p(p)\cdot(q-p)$.`,
          why: [R`Existence is the direct method. For uniqueness, the average of two minimisers would have smaller energy unless their gradients agree.`, R`Solutions with convex $L$: $I[w]\ge I[u]+\int L_p(Du)\cdot D(w-u)$, and the last integral is $0$ by parts.`, R`Without convexity: $L(p)=-|p|^2$ has the solution $u=0$, which is a maximiser. Weak limits: oscillations $\frac1k\sin kx$ tend weakly to $0$ with gradients of fixed size.`],
        },
        {
          lv: 2, q: R`Order the direct method for $I[u]=\int_\Omega\frac12|Du|^2-fu$ on $H_0^1(\Omega)$, with $\Omega$ bounded and $f\in L^2$.`,
          order: [R`By Poincare and Cauchy-Schwarz $I[u]\ge\frac14\|Du\|_2^2-C\|f\|_2^2$, so $m=\inf I>-\infty$.`, R`Take $u_k$ with $I[u_k]\to m$. The same bound shows $(u_k)$ is bounded in $H_0^1$.`, R`So a subsequence has $u_k\rightharpoonup u$ weakly in $H_0^1$.`, R`For this limit, $\|Du\|_2\le\liminf\|Du_k\|_2$ and $\int fu_k\to\int fu$. So $I[u]\le\liminf I[u_k]=m$.`, R`Since $m\le I[u]$ as well, $u$ is a minimiser.`],
          hint: R`Bound below, take a minimising sequence, extract a limit, pass to the limit.`,
          why: [R`Coercivity gives the bound, reflexivity gives the weak limit, and convexity gives lower semicontinuity.`, R`The minimiser is the weak solution of $-\Delta u=f$.`],
        },
        {
          lv: 3, q: R`Let $L\in C^2$ and let $u\in C^2[a,b]$ minimise $I[w]=\int_a^bL(x,w,w')dx$ among $C^2$ functions with $w(a)=A$, $w(b)=B$. Prove $\frac{d}{dx}L_p(x,u,u')=L_z(x,u,u')$ on $(a,b)$.`,
          proof: {
            model: [R`Let $\varphi\in C_c^\infty(a,b)$. For every real $s$, $u+s\varphi$ is admissible, so $i(s)=I[u+s\varphi]$ has a minimum at $s=0$.`, R`$L$ is $C^2$ and all arguments stay in a compact set for $|s|\le1$. So we may differentiate inside: $0=i'(0)=\int_a^b\big(L_z(x,u,u')\varphi+L_p(x,u,u')\varphi'\big)dx$.`, R`$L_p(x,u,u')$ is $C^1$ in $x$, so integrate by parts. The boundary terms vanish: $\int_a^b\Big(L_z-\frac{d}{dx}L_p\Big)\varphi\,dx=0$ for every $\varphi\in C_c^\infty(a,b)$.`, R`Let $h=L_z-\frac{d}{dx}L_p$, which is continuous. If $h(x_0)>0$ then $h>0$ on a neighbourhood $J$ of $x_0$.`, R`Choose $\varphi\ge0$ supported in $J$ with $\varphi(x_0)>0$. Then $\int h\varphi>0$, a contradiction. The case $h(x_0)<0$ is the same. So $h=0$ on $(a,b)$.`],
            rubric: [R`Used variations $u+s\varphi$ that keep the boundary values`, R`Differentiated under the integral with a justification`, R`Integrated by parts with vanishing boundary terms`, R`Proved the fundamental lemma, using continuity and a bump function`],
          },
        },
      ],
    },
  });
})();
