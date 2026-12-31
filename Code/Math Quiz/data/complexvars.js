/* Complex Variables */
(function () {
  const { f, fig, num } = MQ, R = String.raw, PI = Math.PI;
  /* complex arithmetic on [re, im] for independent checks */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const ab = (a) => Math.hypot(a[0], a[1]), exp = (a) => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])], pw = (a, n) => { let o = [1, 0]; for (let i = 0; i < n; i++) o = mul(o, a); return o; };
  const sc = (k, a) => [k * a[0], k * a[1]];
  /* integral of g along z(t), t in [0,1] (closed smooth curves converge very fast) */
  const along = (g, z, n = 4000) => { let s = [0, 0]; for (let i = 0; i < n; i++) { const a = z(i / n), b = z((i + 1) / n), m = z((i + 0.5) / n); s = add(s, mul(g(m), sub(b, a))); } return s; };
  const circ = (g, c, r, n = 3000) => { let s = [0, 0]; for (let i = 0; i < n; i++) { const e = exp([0, (2 * PI * i) / n]), z = add(c, sc(r, e)); s = add(s, mul(g(z), mul([0, (2 * PI * r) / n], e))); } return s; };
  const wind = (g, c, r, n = 6000) => { let t = 0, p = g(add(c, [r, 0])); for (let i = 1; i <= n; i++) { const q = g(add(c, sc(r, exp([0, (2 * PI * i) / n])))), k = div(q, p); t += Math.atan2(k[1], k[0]); p = q; } return Math.round(t / (2 * PI)); };
  const same = (s, z, tol = 1e-6) => ab(sub(MQ.evalAst(MQ.parse(String(s))), z)) <= tol * Math.max(1, ab(z));
  /* a+bi with integers: works both as LaTeX and as a typed answer */
  const ct = (a, b) => (b === 0 ? String(a) : (a === 0 ? (b < 0 ? "-" : "") : a + (b < 0 ? " - " : " + ")) + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "i");
  const zm = (a, b) => (a === 0 && b === 0 ? "z" : b === 0 ? "z" + f.sg(-a) : a === 0 ? "z" + (b > 0 ? " - " : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "i" : "z - (" + ct(a, b) + ")");
  const cq = (a, b, d) => (b === 0 ? f.fr(a, d) : f.fr(a, d) + "+(" + f.fr(b, d) + ")*i");
  const cT = (a, b, d) => MQ.tex(cq(a, b, d));
  /* (2 n/d) pi i */
  const pii = (n, d = 1) => { const c = f.fr(2 * n, d); return n === 0 ? "0" : c === "1" ? "pi*i" : c === "-1" ? "-pi*i" : c + "*pi*i"; };
  const pic = (n, d) => { const c = f.frac(n, d); return c === "1" ? "" : c === "-1" ? "-" : c; };
  const piT = (n, d = 1) => MQ.tex(pii(n, d));
  const ring = (cx, cy, r, c = 1, o = {}) => ({ x: (t) => cx + r * Math.cos(t), y: (t) => cy + r * Math.sin(t), t: [0, 2 * PI], c, ...o });
  const plane = (L, par, pts = [], o = {}) => fig.plot({ x: [-L, L], y: [-L, L], equal: true, w: 250, par, pts, step: [L > 5 ? 2 : 1, L > 5 ? 2 : 1], nonum: L > 8, ...o });

  MQ.add("complexvars", {
    /* ------------------------------------------------------------------ */
    plane: {
      guide: {
        ideas: [
          R`$z=x+iy=re^{i\theta}$ with $r=|z|$ and $\theta=\arg z$ (defined up to $2\pi$). $|z|^2=z\bar z$ and $\frac1z=\frac{\bar z}{|z|^2}$.`,
          R`Multiplying multiplies moduli and adds arguments, so $z^n=r^ne^{in\theta}$ (De Moivre).`,
          R`$z^n=w=\rho e^{i\phi}\ne0$ has exactly $n$ solutions $\rho^{1/n}e^{i(\phi+2\pi k)/n}$, $k=0,\dots,n-1$: a regular $n$-gon centred at $0$.`,
          R`$|z-a|$ is distance. $|z-a|=r$ is a circle, $|z-a|=|z-b|$ a perpendicular bisector, $|z-a|=k|z-b|$ with $k\ne1$ a circle (Apollonius).`,
          R`$\big||z|-|w|\big|\le|z\pm w|\le|z|+|w|$. These two bounds drive almost every estimate in the subject.`,
        ],
        approach: [
          R`Adding or dividing: use $x+iy$, and multiply by the conjugate of the denominator.`,
          R`Powers and roots: convert to $re^{i\theta}$ first, after checking the quadrant.`,
          R`Loci: square the moduli and expand with $|z|^2=z\bar z$, or read as distances.`,
          R`Products over roots of unity: plug into $z^n-1=\prod(z-\omega^k)$.`,
        ],
        ex: {
          q: R`Solve $z^3=-8$.`,
          s: [R`$-8=8e^{i\pi}$, so $|z|=2$ and $\arg z=\frac{\pi+2\pi k}3$.`, R`$k=0$: $2e^{i\pi/3}=1+\sqrt3\,i$. $k=1$: $2e^{i\pi}=-2$. $k=2$: $2e^{5\pi i/3}=1-\sqrt3\,i$.`],
          a: R`$-2,\ 1\pm\sqrt3\,i$`,
          fig: plane(3, [ring(0, 0, 2, 0, { dash: true })], [[-2, 0, "−2", {}], [1, 1.732, "1+√3 i", { dx: 26 }], [1, -1.732, "1−√3 i", { dx: 26, dy: 12 }]], { alt: "Three cube roots on a circle" }),
        },
        traps: [
          R`$\arctan\frac yx$ gives the wrong angle in the left half-plane.`,
          R`$\sqrt z\sqrt w=\sqrt{zw}$ fails for complex numbers: try $z=w=-1$.`,
          R`Principal arguments don't always add: $\operatorname{Arg}(zw)$ may differ from the sum by $2\pi$.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(-7, 7), b = r.nz(-7, 7), c = r.nz(-4, 4), d = r.nz(-4, 4), n = c * c + d * d, x = a * c + b * d, y = b * c - a * d;
          return {
            q: R`Write $\dfrac{${ct(a, b)}}{${ct(c, d)}}$ as $x+iy$.`, a: [f.fr(x, n), f.fr(y, n)], labels: ["x", "y"], v: ab(sub(mul([x / n, y / n], [c, d]), [a, b])) < 1e-9,
            why: [R`Multiply top and bottom by the conjugate $${ct(c, -d)}$.`, R`Denominator: $${f.par(c)}^2+${f.par(d)}^2=${n}$. Numerator: $(${ct(a, b)})(${ct(c, -d)})=${ct(x, y)}$.`, R`So $x=${f.frac(x, n)}$ and $y=${f.frac(y, n)}$.`],
          };
        },
        (r) => {
          const [l, z, t, re, sq] = r.pick([["1+i", [1, 1], [1, 4], "\\sqrt2", 2], ["1-i", [1, -1], [-1, 4], "\\sqrt2", 2], ["-1+i", [-1, 1], [3, 4], "\\sqrt2", 2], ["\\sqrt3+i", [Math.sqrt(3), 1], [1, 6], "2", 4], ["1-\\sqrt3\\,i", [1, -Math.sqrt(3)], [-1, 3], "2", 4], ["-1+\\sqrt3\\,i", [-1, Math.sqrt(3)], [2, 3], "2", 4]]);
          const D = t[1], n = D === 4 ? 2 * r.int(3, 7) : 3 * r.int(2, 4), m = Math.pow(sq, n / 2), T = f.mod(n * t[0], 2 * D), w = pw(z, n), val = [Math.round(w[0]), Math.round(w[1])];
          return {
            q: R`Compute $(${l})^{${n}}$ in the form $x+iy$.`, a: ct(val[0], val[1]), v: ab(sub([m * Math.cos((T * PI) / D), m * Math.sin((T * PI) / D)], val)) < 1e-6 * m,
            hint: R`Write the base as $re^{i\theta}$, minding the quadrant.`,
            why: [R`$${l}=${re}\,e^{${t[0] === 1 ? "" : t[0] === -1 ? "-" : t[0]}\pi i/${D}}$.`, R`The power has modulus $(${re})^{${n}}=${m}$ and argument $${n}\cdot${f.par(t[0])}\cdot\frac{\pi}{${D}}=${pic(n * t[0], D)}\pi$, which is $${T === 0 ? "0" : pic(T, D) + R`\pi`}$ after removing full turns.`, R`So the value is $${m}\,e^{${T === 0 ? "0" : pic(T, D) + R`\pi i`}}=${ct(val[0], val[1])}$.`],
          };
        },
        (r) => {
          const n = r.pick([2, 2, 4]), a = r.nz(-4, 4), b = r.nz(-4, 4), w = pw([a, b], n), S = [[a, b], [-a, -b]];
          if (n === 4) S.push([-b, a], [b, -a]);
          let hits = []; for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) if (ab(sub(pw([x, y], n), w)) < 1e-9) hits.push(x + "," + y);
          return {
            lv: 2, q: R`Find all solutions of $z^{${n}}=${ct(w[0], w[1])}$.`, set: S.map((s) => ct(s[0], s[1])), v: hits.length === n && S.every((s) => hits.includes(s[0] + "," + s[1])),
            hint: n === 2 ? R`Put $z=x+iy$: match real parts, imaginary parts, and $|z|^2$.` : R`Take a square root twice. Or find one root and multiply by $i$ repeatedly.`,
            why: n === 2 ? [R`With $z=x+iy$: $x^2-y^2=${w[0]}$, $2xy=${w[1]}$ and $x^2+y^2=|${ct(w[0], w[1])}|=${a * a + b * b}$.`, R`Adding: $2x^2=${2 * a * a}$, so $x=\pm${Math.abs(a)}$ and $y=\frac{${w[1]}}{2x}$.`, R`The product $2xy$ fixes how the signs pair up: $z=\pm(${ct(a, b)})$.`]
              : [R`Square roots of $${ct(w[0], w[1])}$ are $\pm(${ct(a * a - b * b, 2 * a * b)})$ (match $x^2-y^2$, $2xy$ and $x^2+y^2$).`, R`A square root of $${ct(a * a - b * b, 2 * a * b)}$ is $${ct(a, b)}$.`, R`The four fourth roots differ by factors $1,i,-1,-i$: $${S.map((s) => ct(s[0], s[1])).join(",\\ ")}$.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4); let b; do b = r.int(-5, 5); while (b === a);
          const k = r.int(2, 4), n = 1 - k * k, cn = a - k * k * b, x1 = (a + k * b) / (1 + k), x2 = (a - k * b) / (1 - k);
          return {
            lv: 2, q: R`The set $|${zm(a, 0)}|=${k}\,|${zm(b, 0)}|$ is a circle. Find its centre $c$ and radius $\rho$.`, a: [f.fr(cn, n), f.fr(k * Math.abs(a - b), Math.abs(n))], labels: ["c", "\\rho"], v: [(x1 + x2) / 2, Math.abs(x1 - x2) / 2],
            hint: R`Square both sides with $z=x+iy$ and complete the square. Or find the two real points.`,
            why: [R`Square: $(x${a === 0 ? "" : f.sg(-a)})^2+y^2=${k * k}\left((x${b === 0 ? "" : f.sg(-b)})^2+y^2\right)$. By symmetry the centre is real, so it is enough to find where the circle meets the real axis.`, R`$x-${f.par(a)}=\pm${k}(x-${f.par(b)})$ gives $x=${f.frac(a - k * b, 1 - k)}$ and $x=${f.frac(a + k * b, 1 + k)}$.`, R`These are ends of a diameter: $c=${f.frac(cn, n)}$ and $\rho=${f.frac(k * Math.abs(a - b), Math.abs(n))}$. The points $${a},${b}$ themselves are not the centre.`],
          };
        },
        (r) => {
          const n = r.int(3, 8), p = r.int(1, 3); let x; do x = r.int(0, 4); while (x === p);
          let P = 1; for (let k = 0; k < n; k++) P *= ab(sub([x, 0], sc(p, exp([0, (2 * PI * k) / n]))));
          const pts = Array.from({ length: n }, (_, k) => [p * Math.cos((2 * PI * k) / n), p * Math.sin((2 * PI * k) / n)]), L = Math.max(p, x) + 0.6;
          return {
            lv: 2, q: R`A regular $${n}$-gon has vertices $${p === 1 ? "" : p}e^{2\pi ik/${n}}$, $k=0,\dots,${n - 1}$. Find the product of the distances from the point $${x}$ to all the vertices.`, a: Math.abs(x ** n - p ** n), v: P,
            fig: plane(L, [ring(0, 0, p, 0, { dash: true })], pts.map((q) => [q[0], q[1], "", {}]).concat([[x, 0, String(x), { c: 3, dy: 13 }]]), { segs: pts.map((q) => [x, 0, q[0], q[1], { c: 1, w: 1.2 }]), nonum: true, alt: "Regular polygon with segments from a point" }),
            hint: R`The vertices are the roots of a simple polynomial.`,
            why: [R`The vertices are all the roots of $z^{${n}}-${p ** n}$, so $z^{${n}}-${p ** n}=\prod_k(z-v_k)$.`, R`Put $z=${x}$ and take absolute values: $\prod|${x}-v_k|=|${x}^{${n}}-${p ** n}|=${Math.abs(x ** n - p ** n)}$.`],
          };
        },
        {
          lv: 2, q: R`Select every statement that is true for all nonzero $z,w\in\C$.`, hint: R`Try $z=w=-1$ and $z=i$.`,
          multi: [[R`If $|z|=1$ then $\frac1z=\bar z$`, true], [R`$|z+w|=|z|+|w|$ exactly when $\frac zw$ is a positive real`, true], [R`$\operatorname{Arg}(zw)=\operatorname{Arg}z+\operatorname{Arg}w$ for principal arguments in $(-\pi,\pi]$`, false], [R`$z^2+w^2\ne0$`, false], [R`If $p$ is a polynomial with real coefficients and $p(z)=0$, then $p(\bar z)=0$`, true]],
          why: [R`$z\bar z=|z|^2=1$ gives the first. For the second, square: equality needs $\operatorname{Re}(z\bar w)=|z||w|$, i.e. $z\bar w>0$, i.e. $\frac zw>0$.`, R`$\operatorname{Arg}(-1)+\operatorname{Arg}(-1)=2\pi$ but $\operatorname{Arg}(1)=0$. Arguments add only modulo $2\pi$.`, R`$1^2+i^2=0$. Sums of squares can vanish in $\C$. The safe version is $|z|^2+|w|^2\ne0$.`, R`Conjugating $p(z)=0$ gives $p(\bar z)=0$ when the coefficients equal their conjugates.`],
        },
        {
          q: R`Which step in "$1=-1$" is wrong?`, keep: true, ans: 1, hint: R`$\sqrt{\ }$ here is a single-valued function. Which law does it not obey?`,
          mc: [R`$1=\sqrt{1}=\sqrt{(-1)(-1)}$`, R`$\sqrt{(-1)(-1)}=\sqrt{-1}\,\sqrt{-1}$`, R`$\sqrt{-1}\,\sqrt{-1}=i\cdot i$`, R`$i\cdot i=-1$`],
          why: [R`With the principal root, $\sqrt z=|z|^{1/2}e^{i\operatorname{Arg}(z)/2}$, so $\sqrt{-1}=i$ and $i\cdot i=-1$ are fine.`, R`$\sqrt{zw}=\sqrt z\sqrt w$ requires $\operatorname{Arg}z+\operatorname{Arg}w\in(-\pi,\pi]$. Here the sum is $2\pi$, so the product of roots has the wrong sign.`],
        },
        {
          lv: 2, q: R`Let $|a|<1$ and $\phi(z)=\dfrac{z-a}{1-\bar az}$. Prove that $|\phi(z)|=1$ when $|z|=1$ and $|\phi(z)|<1$ when $|z|<1$.`, hint: R`Compute $|1-\bar az|^2-|z-a|^2$.`,
          proof: {
            model: [R`If $|z|\le1$ then $|\bar az|<1$, so the denominator is not $0$.`, R`$|1-\bar az|^2=1-\bar az-a\bar z+|a|^2|z|^2$ and $|z-a|^2=|z|^2-\bar az-a\bar z+|a|^2$.`, R`Subtract: $|1-\bar az|^2-|z-a|^2=1-|z|^2-|a|^2+|a|^2|z|^2=(1-|a|^2)(1-|z|^2)$.`, R`Since $1-|a|^2>0$, the difference is $0$ when $|z|=1$ and positive when $|z|<1$. Dividing by $|1-\bar az|^2$ gives $|\phi|=1$ and $|\phi|<1$ respectively.`],
            rubric: [R`Checks the denominator is nonzero`, R`Expands both squared moduli using $|w|^2=w\bar w$`, R`Factors the difference as $(1-|a|^2)(1-|z|^2)$`, R`Reads off both cases`],
          },
        },
        {
          lv: 3, q: R`Let $p(z)=a_0+a_1z+\dots+a_nz^n$ with $n\ge1$ and $a_0>a_1>\dots>a_n>0$. Prove $p$ has no zero in $|z|\le1$.`, hint: R`Multiply by $1-z$ and use the triangle inequality, then treat the equality case.`,
          proof: {
            model: [R`$(1-z)p(z)=a_0-\left[\sum_{k=1}^n(a_{k-1}-a_k)z^k+a_nz^{n+1}\right]=a_0-S(z)$, where all the coefficients in $S$ are positive.`, R`For $|z|\le1$: $|S(z)|\le\sum_{k=1}^n(a_{k-1}-a_k)+a_n=a_0$, by telescoping.`, R`Suppose $p(z)=0$ with $|z|\le1$. Then $S(z)=a_0$, so equality holds and $\operatorname{Re}S(z)=a_0$. Since each $\operatorname{Re}z^k\le1$ and the coefficients are positive, $\operatorname{Re}z^k=1$ for every $k$ present. In particular $\operatorname{Re}z=1$, so $z=1$.`, R`But $p(1)=a_0+\dots+a_n>0$. This contradiction shows $p$ has no zero in $|z|\le1$.`],
            rubric: [R`Multiplies by $1-z$ and gets positive coefficients`, R`Telescopes the bound $|S(z)|\le a_0$`, R`Analyses equality to force $z=1$ (not just strict inequality)`, R`Excludes $z=1$ since $p(1)>0$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    analytic: {
      guide: {
        ideas: [
          R`$g$ is complex differentiable at $z$ if $\frac{g(z+h)-g(z)}h$ has a limit as $h\to0$ **from every direction** in $\C$. Analytic at $z$ means differentiable on a neighbourhood of $z$.`,
          R`**Cauchy-Riemann** for $g=u+iv$: $u_x=v_y$, $u_y=-v_x$. Then $g'=u_x+iv_x=u_x-iu_y$.`,
          R`If $u,v$ are $C^1$ near $z$ (or just real-differentiable at $z$) and CR holds at $z$, then $g$ is complex differentiable at $z$.`,
          R`$u$ and $v$ are then **harmonic**: $u_{xx}+u_{yy}=0$. On a simply connected domain every harmonic $u$ has a harmonic conjugate $v$, unique up to a constant.`,
          R`In terms of $\bar z$: $\frac{\partial g}{\partial\bar z}=\frac12(g_x+ig_y)$, and CR says $\frac{\partial g}{\partial\bar z}=0$.`,
        ],
        approach: [
          R`Split $g=u+iv$ and compute four partials. Solve CR for the set where it holds.`,
          R`Differentiable on a set with no interior, such as a point or a line, means analytic **nowhere**.`,
          R`Harmonic conjugate: integrate $v_y=u_x$ in $y$, then use $v_x=-u_y$ to fix the function of $x$.`,
          R`To show a function is constant, combine the given relation between $u$ and $v$ with CR until $u_x=u_y=0$.`,
        ],
        ex: {
          q: R`Where is $g(z)=|z|^2$ differentiable? Where is it analytic?`,
          s: [R`$u=x^2+y^2$, $v=0$. CR: $2x=0$ and $2y=0$, so only $z=0$.`, R`The partials are continuous, so $g'(0)=0$ exists.`, R`No neighbourhood of $0$ works, so $g$ is analytic nowhere.`],
          a: R`Differentiable only at $0$, analytic nowhere`,
        },
        traps: [
          R`CR at a point is necessary but not sufficient without some regularity. $\bar z^2/z$ (with value $0$ at $0$) satisfies CR at $0$ but isn't differentiable there.`,
          R`The harmonic conjugate of $v$ is $-u$, not $u$.`,
          R`$g'=0$ gives constant only on a **connected** open set.`,
        ],
        fig: fig.plot({ x: [-2.2, 2.2], y: [-2.2, 2.2], equal: true, w: 250, nonum: true, par: [0.6, 1.8, 3.2].flatMap((c) => { const q = Math.sqrt(c), h = (x, y, k) => ({ x, y, t: [-3, 3], c: k }); return [1, -1].flatMap((e) => [h((t) => e * q * Math.cosh(t), (t) => q * Math.sinh(t), 1), h((t) => q * Math.sinh(t), (t) => e * q * Math.cosh(t), 1), h((t) => e * Math.exp(t), (t) => (e * c) / 2 / Math.exp(t), 2), h((t) => e * Math.exp(t), (t) => (-e * c) / 2 / Math.exp(t), 2)]); }), alt: "Two families of hyperbolas crossing at right angles" }),
        figcap: R`Level curves of $u=x^2-y^2$ and $v=2xy$ cross at right angles wherever $g'\ne0$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-4, 4), b = 2 * r.nz(-3, 3), c = r.int(-5, 5), d = r.int(-5, 5), p = r.int(-2, 2);
          const us = f.lc([p, -3 * p, a, -a, b, c, d], ["x^3", "xy^2", "x^2", "y^2", "xy", "x", "y"]), vs = f.lc([3 * p, -p, 2 * a, b / 2, -b / 2, c, -d], ["x^2*y", "y^3", "x*y", "y^2", "x^2", "y", "x"]);
          const u = (x, y) => p * (x ** 3 - 3 * x * y * y) + a * (x * x - y * y) + b * x * y + c * x + d * y, V = (x, y) => MQ.val(vs, { x, y });
          const ok = [[0.4, 0.9], [-1.1, 0.3], [2, -1.2]].every(([x, y]) => Math.abs(num.d((t) => u(t, y), x) - num.d((t) => V(x, t), y)) < 1e-6 && Math.abs(num.d((t) => u(x, t), y) + num.d((t) => V(t, y), x)) < 1e-6) && Math.abs(V(0, 0)) < 1e-12;
          return {
            q: R`$u=${us}$ is harmonic. Find the harmonic conjugate $v(x,y)$ with $v(0,0)=0$.`, a: vs, v: ok,
            hint: R`Integrate $v_y=u_x$ with respect to $y$.`,
            why: [R`$v_y=u_x=${f.lc([3 * p, -3 * p, 2 * a, b, c], ["x^2", "y^2", "x", "y", ""])}$. Integrate in $y$: $v=${f.lc([3 * p, -p, 2 * a, b / 2, c], ["x^2y", "y^3", "xy", "y^2", "y"])}+h(x)$.`, R`$v_x=-u_y=${f.lc([6 * p, 2 * a, -b, -d], ["xy", "y", "x", ""])}$. Comparing, $h'(x)=${f.lc([-b, -d], ["x", ""])}$.`, R`So $h(x)=${f.lc([-b / 2, -d], ["x^2", "x"])}$, with constant $0$ because $v(0,0)=0$. This gives $v=${MQ.tex(vs)}$.`],
          };
        },
        (r) => {
          const k = r.nz(-6, 6), c = r.nz(-6, 6), m = r.nz(-5, 5), u = (x, y) => k * x ** 3 - 3 * k * x * y * y + c * x * x - c * y * y + m * x * y;
          const L = (x, y, h = 1e-2) => (u(x + h, y) + u(x - h, y) + u(x, y + h) + u(x, y - h) - 4 * u(x, y)) / (h * h);
          return {
            q: R`Find $\alpha,\beta$ so that $u=${f.co(k)}x^3+\alpha xy^2${f.lc([1, c], ["", "x^2"]).slice(1)}+\beta y^2${m < 0 ? "-" : "+"}${f.co(Math.abs(m))}xy$ is the real part of an entire function.`, a: [-3 * k, -c], labels: ["\\alpha", "\\beta"], v: Math.abs(L(1, 2)) < 1e-4 && Math.abs(L(-0.7, 0.4)) < 1e-4,
            hint: R`Real parts of entire functions are exactly the harmonic functions on $\R^2$.`,
            why: [R`$u_{xx}=${6 * k}x${f.sg(2 * c)}$ and $u_{yy}=2\alpha x+2\beta$. The $xy$ term contributes nothing.`, R`The sum must vanish for all $x$: $${6 * k}+2\alpha=0$ and $${2 * c}+2\beta=0$.`, R`So $\alpha=${-3 * k}$ and $\beta=${-c}$. Harmonic on all of $\R^2$ is also sufficient, because the plane is simply connected.`],
          };
        },
        (r) => {
          const p = r.nz(-6, 6), q = r.nz(-6, 6);
          return {
            q: R`$g=u+iv$ is analytic near $z_0$, with $u_x(z_0)=${p}$ and $u_y(z_0)=${q}$. Find $g'(z_0)$ and the factor $J$ by which $g$ scales small areas at $z_0$.`, a: [ct(p, -q), String(p * p + q * q)], labels: ["g'(z_0)", "J"], v: same(ct(p, -q), [p, -q]) && p * p + q * q === f.det([[p, q], [-q, p]]),
            hint: R`Use $v_x=-u_y$. The area factor is the real Jacobian determinant.`,
            why: [R`$g'=u_x+iv_x$, and Cauchy-Riemann gives $v_x=-u_y=${-q}$. So $g'(z_0)=${ct(p, -q)}$, not $${ct(p, q)}$.`, R`$J=u_xv_y-u_yv_x=u_x^2+u_y^2=${p * p}+${q * q}=${p * p + q * q}=|g'(z_0)|^2$.`],
          };
        },
        (r) => {
          const O = ["Everywhere (entire)", "At exactly one point, so analytic nowhere", "Exactly on a line, so analytic nowhere", "Nowhere"];
          const c = r.pick([
            [R`\bar z`, 3, R`$u=x$, $v=-y$: $u_x=1$ but $v_y=-1$ at every point.`], [R`|z|^2`, 1, R`$u=x^2+y^2$, $v=0$: CR needs $2x=0$ and $2y=0$, so only $z=0$, where the partials are continuous.`],
            [R`x^2+iy^2`, 2, R`$u_x=2x$, $v_y=2y$, $u_y=v_x=0$: CR holds exactly when $x=y$.`], [R`z\operatorname{Re}z`, 1, R`$u=x^2$, $v=xy$: CR needs $2x=x$ and $0=-y$, so only $z=0$.`],
            [R`e^{-y}(\cos x+i\sin x)`, 0, R`$u_x=-e^{-y}\sin x=v_y$ and $u_y=-e^{-y}\cos x=-v_x$ everywhere. In fact this is $e^{iz}$.`], [R`x^3+i(1-y)^3`, 1, R`CR: $3x^2=-3(1-y)^2$, and the cross partials are $0$. Both squares must vanish: only $z=i$.`],
            [R`\operatorname{Im}z`, 3, R`$u=y$, $v=0$: $u_y=1$ but $-v_x=0$ at every point.`], [R`(x^3-3xy^2+x)+i(3x^2y-y^3+y)`, 0, R`$u_x=3x^2-3y^2+1=v_y$ and $u_y=-6xy=-v_x$ everywhere. In fact this is $z^3+z$.`],
            [R`e^{\bar z}`, 3, R`$\frac{\partial}{\partial\bar z}e^{\bar z}=e^{\bar z}$, which is never $0$, so CR fails at every point.`], [R`2xy+i(x^2+2xy)`, 1, R`$u_x=2y$, $v_y=2x$, $u_y=2x$, $-v_x=-2x-2y$. The first gives $x=y$, the second $4x+2y=0$, so only $z=0$.`],
            [R`x+i(y^2-y)`, 2, R`$u_x=1$, $v_y=2y-1$, cross partials $0$: CR holds exactly when $y=1$.`],
          ]);
          return { q: R`Where is $g(z)=${c[0]}$ complex differentiable? ($z=x+iy$)`, mc: O, keep: true, ans: c[1], hint: R`Solve $u_x=v_y$, $u_y=-v_x$ for $(x,y)$.`, why: [c[2], R`The partials are continuous, so CR decides differentiability at each point. Analytic means differentiable on an open set, which a point or a line does not contain.`] };
        },
        {
          lv: 2, q: R`$g$ is analytic on a connected open set $D$. Select every condition that forces $g$ to be constant.`, hint: R`Analytic nonconstant functions are open maps. One condition only speaks about a single point.`,
          multi: [[R`$|g|$ is constant on $D$`, true], [R`$g$ takes only real values`, true], [R`$\bar g$ is analytic on $D$`, true], [R`$g'(z_0)=0$ for some $z_0\in D$`, false], [R`$\arg g$ is constant and $g$ is never $0$`, true], [R`$g^{(n)}(z_0)=0$ for all $n\ge1$ at one point $z_0\in D$`, true]],
          why: [R`In the modulus, real, and argument cases the image lies in a circle, a line or a ray, which contains no open set. (Or use CR directly.)`, R`If $g$ and $\bar g$ are both analytic then so is $2\operatorname{Re}g=g+\bar g$, which is real, hence constant. Likewise $\operatorname{Im} g$.`, R`$z^2$ has derivative $0$ at $0$ and is not constant. One vanishing derivative isn't enough.`, R`If all derivatives vanish at $z_0$, the Taylor series makes $g$ constant near $z_0$, and the identity theorem spreads that over connected $D$.`],
        },
        {
          lv: 2, q: R`Let $g(z)=\bar z^2/z$ for $z\ne0$, $g(0)=0$. "So $g$ is differentiable at $0$." Which step fails?`, keep: true, ans: 2, hint: R`Compute $\frac{g(h)}h$ along $h=te^{i\pi/4}$.`,
          mc: [R`On the axes $g(x)=x$ and $g(iy)=iy$ for real $x,y$`, R`So at $0$: $u_x=1$, $v_x=0$, $u_y=0$, $v_y=1$, and the Cauchy-Riemann equations hold`, R`CR holds at $0$, therefore $g'(0)=u_x+iv_x=1$ exists`],
          why: [R`$g(iy)=\frac{(-iy)^2}{iy}=\frac{-y^2}{iy}=iy$, so the partials and CR at $0$ are right.`, R`CR gives differentiability only if $u,v$ are real-differentiable at the point, for instance $C^1$ nearby. That was never checked.`, R`$\frac{g(h)}h=\frac{\bar h^2}{h^2}=e^{-4i\theta}$, which is $1$ on the axes but $-1$ along $\theta=\frac\pi4$. The limit doesn't exist.`],
        },
        {
          lv: 2, q: R`$g$ is analytic on a connected open $D$ with $|g|=c$ constant. Order the proof that $g$ is constant.`, hint: R`Show that $\bar g$ is analytic too.`,
          order: [R`If $c=0$ then $g=0$ and we are done, so assume $c>0$. Then $g$ has no zeros`, R`From $g\bar g=c^2$ we get $\bar g=\frac{c^2}g$, which is analytic on $D$`, R`Hence $U=g+\bar g=2\operatorname{Re}g$ is analytic and real-valued`, R`CR for $U+i\cdot0$ gives $U_x=0$ and $U_y=0$, so $\operatorname{Re}g$ is constant on the connected set $D$`, R`Then $g'=u_x-iu_y=0$ on $D$, so $g$ is constant`],
          why: [R`Division by $g$ needs $g\ne0$, so the case $c=0$ must be dealt with first.`, R`$\bar g$ analytic is the key step: everything after it uses a real-valued analytic function.`, R`$g'$ is built from the partials of $u=\operatorname{Re}g$, which were just shown to vanish.`],
        },
        {
          lv: 2, q: R`$g=u+iv$ is analytic on a connected open $D$ and $v=u^2$ at every point of $D$. Prove $g$ is constant.`, hint: R`Differentiate $v=u^2$ and substitute Cauchy-Riemann twice.`,
          proof: {
            model: [R`Differentiate: $v_x=2uu_x$ and $v_y=2uu_y$.`, R`By Cauchy-Riemann, $u_x=v_y=2uu_y$ and $u_y=-v_x=-2uu_x$.`, R`Substitute the second in the first: $u_x=-4u^2u_x$, so $(1+4u^2)u_x=0$. Since $u$ is real, $1+4u^2>0$, so $u_x=0$, and then $u_y=-2uu_x=0$.`, R`So $g'=u_x-iu_y=0$ on $D$. As $D$ is connected, $g$ is constant.`],
            rubric: [R`Differentiates the relation in both variables`, R`Uses both Cauchy-Riemann equations`, R`Uses that $u$ is real so $1+4u^2\ne0$`, R`Uses connectedness of $D$ at the end`],
          },
        },
        {
          lv: 3, q: R`Let $u$ be a real harmonic function ($C^2$) on an open disc $D$. Prove that $u$ is the real part of an analytic function on $D$. Show $u=\ln|z|$ on $\C\setminus\{0\}$ is harmonic but not such a real part.`, hint: R`$h=u_x-iu_y$ is analytic. Integrate it.`,
          proof: {
            model: [R`Let $h=u_x-iu_y$, with real part $p=u_x$ and imaginary part $q=-u_y$, both $C^1$. $p_x=u_{xx}=-u_{yy}=q_y$ and $p_y=u_{xy}=-q_x$, so $h$ is analytic on $D$.`, R`$D$ is a disc, so $h$ has a primitive $G$ on $D$ by Cauchy's theorem. Write $G=U+iV$. Then $G'=U_x-iU_y=u_x-iu_y$, so $U-u$ has zero gradient and is a constant $c$ on $D$. Thus $u=\operatorname{Re}(G-c)$.`, R`On $\C\setminus\{0\}$: with $u=\frac12\ln(x^2+y^2)$, $u_x=\frac x{x^2+y^2}$, $u_y=\frac y{x^2+y^2}$ and $u_{xx}+u_{yy}=0$. Here $h=\frac{x-iy}{x^2+y^2}=\frac1z$.`, R`If $u=\operatorname{Re}G$ with $G$ analytic on $\C\setminus\{0\}$, then $G'=u_x-iu_y=\frac1z$, so $\oint_{|z|=1}\frac{dz}z=0$. But this integral is $2\pi i$. Contradiction.`],
            rubric: [R`Shows $u_x-iu_y$ satisfies CR using harmonicity`, R`Uses the disc (simple connectivity) to get a primitive`, R`Matches real parts up to a constant`, R`Uses $\oint\frac{dz}z=2\pi i$ for the counterexample`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    elementary: {
      guide: {
        ideas: [
          R`$e^{x+iy}=e^x(\cos y+i\sin y)$. It has period $2\pi i$, is never $0$, and $|e^z|=e^{\operatorname{Re}z}$.`,
          R`$\cos z=\frac{e^{iz}+e^{-iz}}2$ and $\sin z=\frac{e^{iz}-e^{-iz}}{2i}$. Also $|\sin z|^2=\sin^2x+\sinh^2y$. They are unbounded, and their zeros are all real.`,
          R`$\log z=\ln|z|+i\arg z$ has infinitely many values, differing by multiples of $2\pi i$. The **principal branch** $\operatorname{Log}$ uses $\operatorname{Arg}z\in(-\pi,\pi]$ and is analytic off $(-\infty,0]$.`,
          R`$z^c=e^{c\log z}$, usually multivalued. For $c=\frac1n$ there are $n$ values, for irrational $c$ infinitely many.`,
          R`A branch of $\log$ (or of a root) exists on a simply connected domain where the function is analytic and nonzero. A loop around a **branch point** changes the value.`,
        ],
        approach: [
          R`To solve $e^z=w$: $z=\ln|w|+i(\operatorname{Arg}w+2\pi k)$. List all $k$, then impose any restriction.`,
          R`To solve $\cos z=w$: set $t=e^{iz}$, solve the quadratic $t^2-2wt+1=0$, then take logs.`,
          R`For powers, always go back to $e^{c\log z}$.`,
          R`To decide if a branch exists on $D$, follow the function around each loop in $D$ and add up the changes of argument.`,
        ],
        ex: {
          q: R`Find all values of $i^i$.`,
          s: [R`$\log i=i\left(\frac\pi2+2\pi k\right)$, since $|i|=1$.`, R`$i^i=e^{i\log i}=e^{-\pi/2-2\pi k}$, $k\in\Z$.`, R`All values are real. The principal one ($k=0$) is $e^{-\pi/2}$.`],
          a: R`$e^{-\pi/2-2\pi k}$, $k\in\Z$`,
        },
        traps: [
          R`$\operatorname{Log}(zw)$ can differ from $\operatorname{Log}z+\operatorname{Log}w$ by $\pm2\pi i$.`,
          R`$|\sin z|\le1$ is false off the real axis: $\sin(iy)=i\sinh y$.`,
          R`$(e^a)^b=e^{ab}$ is not a valid rule for complex exponents.`,
        ],
        fig: fig.draw(320, 170, [fig.P.line(10, 90, 310, 90, { c: 0, w: 1.2 }), fig.P.line(160, 10, 160, 165, { c: 0, w: 1.2 }), fig.P.line(160, 90, 12, 90, { c: 2, w: 5 }), fig.P.circle(160, 90, 3, { c: 2 }), fig.P.arc(160, 90, 58, 4, 174, { c: 1 }), fig.P.arc(160, 90, 58, -4, -174, { c: 1 }), fig.P.text(62, 70, "Im Log → π", { size: 13 }), fig.P.text(62, 112, "Im Log → −π", { size: 13 }), fig.P.text(250, 78, "Arg = 0", { size: 13 })], "Branch cut along the negative real axis"),
        figcap: R`$\operatorname{Log}$ jumps by $2\pi i$ across its cut. The cut can be moved, but $0$ can't be unwound.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 9), [l, z, sq, th, T] = r.pick([["1+i", [1, 1], 2, "pi/4", R`\frac\pi4`], ["-1+i", [-1, 1], 2, "3pi/4", R`\frac{3\pi}4`], ["-1-i", [-1, -1], 2, "-3pi/4", R`-\frac{3\pi}4`], ["1-\\sqrt3\\,i", [1, -Math.sqrt(3)], 4, "-pi/3", R`-\frac\pi3`], ["-\\sqrt3-i", [-Math.sqrt(3), -1], 4, "-5pi/6", R`-\frac{5\pi}6`], ["-\\sqrt3+i", [-Math.sqrt(3), 1], 4, "5pi/6", R`\frac{5\pi}6`]]), M = k * k * sq, sr = f.sq(M);
          return {
            q: R`Find the principal value $\operatorname{Log}\big(${k === 1 ? l : k + "(" + l + ")"}\big)=x+iy$.`, a: [sr[1] === 1 ? (sr[0] === 1 ? "0" : "ln(" + sr[0] + ")") : "ln(" + M + ")/2", th], labels: ["x", "y"], v: [Math.log(k * ab(z)), Math.atan2(z[1], z[0])],
            why: [R`$x=\ln|z|$, and $|z|=${f.root(M)}$, so $x=${sr[1] === 1 ? R`\ln${sr[0]}` : R`\frac12\ln${M}`}$.`, R`$y=\operatorname{Arg}z\in(-\pi,\pi]$. The point is in the ${["first", "second", "third", "fourth"][z[1] > 0 ? (z[0] > 0 ? 0 : 1) : z[0] > 0 ? 3 : 2]} quadrant, so $y=${T}$. A plain $\arctan$ would miss the quadrant.`],
          };
        },
        (r) => {
          const c = r.int(2, 9), neg = r.bool(), m = r.int(1, 5), y = neg ? 2 * m + 1 : 2 * m, w = neg ? -c : c;
          return {
            q: R`Find the solution of $e^z=${w}$ with $${2 * m}\pi-\frac\pi2<\operatorname{Im}z<${2 * m}\pi+\frac{3\pi}2$.`, a: ["ln(" + c + ")", y + "pi"], labels: ["\\operatorname{Re}z", "\\operatorname{Im}z"], v: ab(sub(exp([Math.log(c), y * PI]), [w, 0])) < 1e-9 && y > 2 * m - 0.5 && y < 2 * m + 1.5,
            hint: R`$|e^z|=e^{\operatorname{Re}z}$ and $\arg e^z=\operatorname{Im}z$.`,
            why: [R`$e^{\operatorname{Re}z}=|${w}|=${c}$, so $\operatorname{Re}z=\ln${c}$.`, R`$\operatorname{Im}z$ is an argument of $${w}$: ${neg ? R`$\pi+2\pi k$` : R`$2\pi k$`} with $k\in\Z$. All of these are solutions.`, R`The one in the required window is $${y}\pi$.`],
          };
        },
        (r) => {
          const [b, A, T] = r.pick([["i", 0.5, R`\frac{\pi}2`], ["(-i)", -0.5, R`-\frac{\pi}2`], ["(-1)", 1, R`\pi`], [R`\left(e^{i\pi/4}\right)`, 0.25, R`\frac\pi4`]]), k = r.nz(-6, 6), q = -k * A;
          const s = f.fr(Math.round(q * 4), 4), P = s.split("/");
          return {
            q: R`Find the principal value of $${b}^{${f.co(k)}i}$. Give an exact real number.`, a: "e^(" + (P[0] === "1" ? "" : P[0] === "-1" ? "-" : P[0] + "*") + "pi" + (P[1] ? "/" + P[1] : "") + ")", v: exp(mul([0, k], [0, A * PI]))[0],
            hint: R`$z^c=e^{c\operatorname{Log}z}$ and $|z|=1$ here.`,
            why: [R`$\operatorname{Log}${b}=i\cdot${T.startsWith("-") ? R`\left(${T}\right)` : T}$, because the modulus is $1$.`, R`The exponent is $${f.co(k)}i\cdot i\cdot${T.startsWith("-") ? R`\left(${T}\right)` : T}=${f.frac(Math.round(q * 4), 4) === "1" ? "" : f.frac(Math.round(q * 4), 4) === "-1" ? "-" : f.frac(Math.round(q * 4), 4)}\pi$, since $i^2=-1$.`, R`So the value is real. A modulus-$1$ answer would be wrong: an imaginary power turns argument into size.`],
          };
        },
        (r) => {
          const c = r.int(2, 12), s = r.bool(), D = c * c - 1; let y = 1; for (let i = 0; i < 60; i++) y -= (Math.cosh(y) - c) / Math.sinh(y);
          return {
            lv: 2, q: s ? R`Solve $\sin z=${c}$: find the solution with $\operatorname{Re}z=\frac\pi2$ and $\operatorname{Im}z>0$. Give its imaginary part.` : R`Solve $\cos z=${c}$: find the solution with $\operatorname{Re}z=0$ and $\operatorname{Im}z>0$. Give its imaginary part.`, a: "ln(" + c + "+" + f.rootA(D) + ")", v: y,
            hint: s ? R`$\sin\left(\frac\pi2+iy\right)=\cos(iy)=\cosh y$.` : R`$\cos(iy)=\cosh y$.`,
            why: [s ? R`$\sin\left(\frac\pi2+iy\right)=\cos(iy)=\cosh y$, so we need $\cosh y=${c}$.` : R`$\cos(iy)=\frac{e^{-y}+e^y}2=\cosh y$, so we need $\cosh y=${c}$.`, R`With $t=e^y$: $t^2-${2 * c}t+1=0$, so $t=${c}\pm${f.root(D)}$.`, R`$y>0$ needs $t>1$, so $y=\ln\left(${c}+${f.root(D)}\right)$. Values above $1$ are no obstacle for complex $${s ? "\\sin" : "\\cos"}$.`],
          };
        },
        (r) => {
          const n = r.pick([2, 3, 4, 5, 6]), b = r.int(2, 3), m = r.nz(-4, 4); if (f.mod(m, n) === 0) return { q: R`The branch of $z^{1/${n}}$ with value $${b}$ at $z=${b ** n}$ is continued along a path circling $0$ exactly $${Math.abs(m)}$ times ${m > 0 ? "counterclockwise" : "clockwise"}, back to $${b ** n}$. What is its final value?`, a: b, why: [R`Each turn changes $\arg z$ by $\pm2\pi$ and multiplies $z^{1/${n}}$ by $e^{\pm2\pi i/${n}}$.`, R`After $${Math.abs(m)}$ turns the factor is $e^{${m < 0 ? "-" : ""}2\pi i\cdot${Math.abs(m)}/${n}}=1$, because $${n}$ divides $${Math.abs(m)}$. The value returns to $${b}$.`] };
          let w = [b, 0]; for (let i = 1; i <= 4000; i++) { const z = sc(b ** n, exp([0, (2 * PI * m * i) / 4000])); for (let j = 0; j < 4; j++) w = sub(w, div(sub(pw(w, n), z), sc(n, pw(w, n - 1)))); }
          const a = f.fr(2 * m, n).split("/"), E = (a[0] === "1" ? "" : a[0] === "-1" ? "-" : a[0] + "*") + "pi*i" + (a[1] ? "/" + a[1] : "");
          return {
            lv: 2, q: R`The branch of $z^{1/${n}}$ with value $${b}$ at $z=${b ** n}$ is continued along a path circling $0$ exactly ${Math.abs(m) === 1 ? "once" : R`$${Math.abs(m)}$ times`} ${m > 0 ? "counterclockwise" : "clockwise"}, back to $${b ** n}$. What is its final value?`, a: b + "*e^(" + E + ")", v: same(b + "*e^(" + E + ")", w), show: R`$${b}e^{${MQ.tex(E)}}$`,
            hint: R`How much does $\arg z$ change along the path, and what does that do to $\frac1{${n}}\arg z$?`,
            why: [R`$\arg z$ changes by $${2 * m}\pi$ along the path, continuously.`, R`$z^{1/${n}}=|z|^{1/${n}}e^{i\arg(z)/${n}}$, so its argument changes by $\frac{${2 * m}\pi}{${n}}$ while its modulus ends where it began.`, R`The final value is $${b}e^{${MQ.tex(E)}}$, a different ${["", "", "square", "cube", "fourth", "fifth", "sixth"][n]} root of $${b ** n}$. That is what makes $0$ a branch point.`],
          };
        },
        {
          lv: 2, q: R`On which domain is there an analytic branch of $\sqrt{z^2-1}$?`, hint: R`A loop around one of $\pm1$ flips the sign. What about a loop around both?`,
          fig: plane(2.4, [ring(1, 0, 0.6, 1), ring(0, 0, 1.95, 3)], [[-1, 0, "−1", { dy: 13, dx: 0 }], [1, 0, "1", { dy: 13, dx: 0 }]], { segs: [[-1, 0, 1, 0, { c: 2, w: 4 }]], nonum: true, alt: "Branch points at plus and minus one, with loops" }),
          mc: [R`$\C\setminus[-1,1]$`, R`$\C\setminus\{-1,1\}$`, R`$\C\setminus[1,\infty)$`, R`$\C\setminus(-\infty,0]$`],
          why: [R`Going once around $+1$ alone changes $\arg(z^2-1)$ by $2\pi$, so the root changes sign. The same holds for $-1$. Around both the change is $4\pi$, and the root returns.`, R`In $\C\setminus[-1,1]$ every loop circles both points or neither, so a branch exists: $z\sqrt{1-z^{-2}}$ with the principal root.`, R`$\C\setminus\{\pm1\}$ contains a small loop around $1$. $\C\setminus[1,\infty)$ contains a loop around $-1$ alone, and $\C\setminus(-\infty,0]$ one around $1$ alone. Each forces a sign change.`],
        },
        {
          lv: 2, q: R`Select every identity or statement that holds for all $z,w\in\C$ where it is defined ($\operatorname{Log}$ is principal).`, hint: R`Test with large imaginary parts and with $z=w=-1$.`,
          multi: [[R`$\sin^2z+\cos^2z=1$`, true], [R`$|\sin z|\le1$`, false], [R`$e^{\operatorname{Log}z}=z$`, true], [R`$\operatorname{Log}(e^z)=z$`, false], [R`$\operatorname{Log}(zw)=\operatorname{Log}z+\operatorname{Log}w$`, false], [R`If $\sin z=0$ then $z$ is real`, true]],
          why: [R`$\sin^2z+\cos^2z-1$ is entire and vanishes on $\R$, so it vanishes everywhere. The bound $|\sin z|\le1$ is not an identity between analytic functions, and $\sin(10i)=i\sinh10$ is huge.`, R`$e^{\ln|z|+i\operatorname{Arg}z}=z$ always. But $\operatorname{Log}(e^{2\pi i})=0\ne2\pi i$.`, R`$\operatorname{Log}((-1)(-1))=0$ while $\operatorname{Log}(-1)+\operatorname{Log}(-1)=2\pi i$.`, R`$|\sin z|^2=\sin^2x+\sinh^2y=0$ forces $y=0$.`],
        },
        {
          lv: 3, q: R`"$e^{-4\pi^2}=1$." Which step fails?`, keep: true, ans: 2, hint: R`What does $w^{1+2\pi i}$ mean when $w=e$, and which logarithm of $e$ is being used?`,
          mc: [R`$e^{1+2\pi i}=e\cdot e^{2\pi i}=e$`, R`Raise both sides to the power $1+2\pi i$: $\left(e^{1+2\pi i}\right)^{1+2\pi i}=e^{1+2\pi i}=e$`, R`$\left(e^{1+2\pi i}\right)^{1+2\pi i}=e^{(1+2\pi i)^2}=e^{1+4\pi i-4\pi^2}$`, R`$e^{1+4\pi i-4\pi^2}=e\cdot e^{-4\pi^2}$, so $e\cdot e^{-4\pi^2}=e$`],
          why: [R`The first line is periodicity. In the second, both sides are the principal power of the same number $e$, so it is consistent.`, R`$(e^a)^b$ means $e^{b\operatorname{Log}(e^a)}$, and $\operatorname{Log}(e^{1+2\pi i})=1$, not $1+2\pi i$. So $(e^a)^b=e^{ab}$ fails here.`, R`The last line only uses $e^{4\pi i}=1$, which is fine.`],
        },
        {
          lv: 2, q: R`Prove there is no continuous $L:\C\setminus\{0\}\to\C$ with $e^{L(z)}=z$ for all $z\ne0$.`, hint: R`Restrict $L$ to the unit circle and compare with $it$.`,
          proof: {
            model: [R`Suppose $L$ exists and define $k(t)=\frac{L(e^{it})-it}{2\pi i}$ for $t\in[0,2\pi]$. This is continuous.`, R`$e^{2\pi ik(t)}=e^{L(e^{it})}e^{-it}=e^{it}e^{-it}=1$, so $k(t)\in\Z$ for every $t$.`, R`A continuous integer-valued function on an interval is constant, so $k(0)=k(2\pi)$.`, R`But $k(0)=\frac{L(1)}{2\pi i}$ and $k(2\pi)=\frac{L(1)-2\pi i}{2\pi i}=k(0)-1$. Contradiction.`],
            rubric: [R`Restricts to the unit circle with a parametrization`, R`Shows the difference from $it$ is an integer multiple of $2\pi i$`, R`Uses continuity (connectedness) to make the integer constant`, R`Gets the contradiction from $e^{0i}=e^{2\pi i}$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    contour: {
      guide: {
        ideas: [
          R`$\int_\gamma g\,dz=\int_a^bg(z(t))z'(t)\,dt$. **ML bound:** $\left|\int_\gamma g\right|\le\max_\gamma|g|\cdot\text{length}(\gamma)$.`,
          R`If $g=G'$ on an open set containing $\gamma$, then $\int_\gamma g=G(\text{end})-G(\text{start})$. So integrals around closed curves vanish.`,
          R`**Cauchy's theorem:** if $g$ is analytic on a simply connected domain, $\oint_\gamma g=0$ for every closed $\gamma$ in it. Contours can be deformed across any region where $g$ is analytic.`,
          R`$\displaystyle\oint_{|z-a|=r}(z-a)^n\,dz=2\pi i$ if $n=-1$ and $0$ for every other integer $n$.`,
          R`**Winding number:** $n(\gamma,a)=\frac1{2\pi i}\oint_\gamma\frac{dz}{z-a}$, an integer counting signed turns around $a$.`,
        ],
        approach: [
          R`Mark the singularities. Which are inside, and how many times does $\gamma$ wind around each?`,
          R`If $g$ is analytic nearby, use an antiderivative for open paths and $0$ for closed ones.`,
          R`If $g$ involves $\bar z$, $|z|$ or $\operatorname{Re}z$, it isn't analytic: parametrize. The answer depends on the path.`,
          R`For limits over growing arcs, bound $|g|$ using $|a+b|\ge\big||a|-|b|\big|$ in denominators.`,
        ],
        ex: {
          q: R`Evaluate $\displaystyle\oint_{|z|=2}\frac{dz}{z^2-1}$.`,
          s: [R`$\frac1{z^2-1}=\frac12\left(\frac1{z-1}-\frac1{z+1}\right)$, and both $\pm1$ are inside.`, R`Each simple fraction contributes $2\pi i$: total $\frac12(2\pi i-2\pi i)=0$.`],
          a: R`$0$ (though $\frac1{z^2-1}$ is not analytic inside)`,
          fig: plane(2.6, [ring(0, 0, 2)], [[1, 0, "1", { dy: 13, dx: 0 }], [-1, 0, "−1", { dy: 13, dx: 0 }]], { nonum: true, alt: "Circle of radius 2 around two poles" }),
        },
        traps: [
          R`$\oint g=0$ does not imply $g$ is analytic inside: $\oint\frac{dz}{z^2}=0$.`,
          R`$\frac1z$ has no antiderivative on the whole circle, because $\operatorname{Log}$ jumps at its cut.`,
          R`Orientation matters: clockwise flips the sign.`,
        ],
        fig: fig.draw(320, 180, [fig.P.ellipse(160, 92, 146, 78, { c: 1 }), fig.P.circle(105, 92, 26, { c: 2 }), fig.P.circle(215, 92, 26, { c: 2 }), fig.P.dot(105, 92, "a", { c: 3, dx: 8, dy: -9 }), fig.P.dot(215, 92, "b", { c: 3, dx: 8, dy: -9 }), fig.P.head(172, 14, 156, 14, { c: 1 }), fig.P.head(110, 66, 100, 66.5, { c: 2 }), fig.P.head(220, 66, 210, 66.5, { c: 2 }), fig.P.text(160, 150, "g analytic here", { size: 13 })], "Large contour deformed to small circles"),
        figcap: R`The big contour equals the sum of small circles around the singularities it encloses.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), bar = r.bool(), L = r.bool(), g = bar ? (z) => [z[0], -z[1]] : (z) => [z[0], 0];
          const Z = L ? (t) => (t < 0.5 ? [2 * a * t, 0] : [a, b * (2 * t - 1)]) : (t) => [a * t, b * t];
          const A = bar ? (L ? [a * a + b * b, 2 * a * b] : [a * a + b * b, 0]) : L ? [a * a, 2 * a * b] : [a * a, a * b];
          return {
            q: R`Evaluate $\displaystyle\int_\gamma${bar ? R`\bar z` : R`\operatorname{Re}(z)`}\,dz$, where $\gamma$ goes from $0$ to $${ct(a, b)}$ ${L ? R`via $${a}$, along two segments parallel to the axes` : "along the straight segment"}.`, a: cq(A[0], A[1], 2), v: same(cq(A[0], A[1], 2), along(g, Z)),
            hint: R`The integrand is not analytic, so parametrize.`,
            why: L ? [R`Horizontal piece $z=t$, $0\le t\le${a}$: ${R`$\int_0^{${a}}t\,dt=${f.frac(a * a, 2)}$`}.`, bar ? R`Vertical piece $z=${a}+it$, $dz=i\,dt$: $\int_0^{${b}}(${a}-it)\,i\,dt=${f.co(a * b)}i+${f.frac(b * b, 2)}$.` : R`Vertical piece $z=${a}+it$, $dz=i\,dt$: $\int_0^{${b}}${a}\,i\,dt=${f.co(a * b)}i$.`, R`Total: $${cT(A[0], A[1], 2)}$. The straight segment would give a different value, because the integrand isn't analytic.`]
              : [R`Use $z=(${ct(a, b)})t$, $0\le t\le1$, $dz=(${ct(a, b)})dt$.`, bar ? R`$\int_0^1(${ct(a, -b)})t\,(${ct(a, b)})\,dt=\frac{|${ct(a, b)}|^2}2=${cT(A[0], A[1], 2)}$.` : R`$\int_0^1${f.co(a)}t\,(${ct(a, b)})\,dt=\frac{${a}(${ct(a, b)})}2=${cT(A[0], A[1], 2)}$.`],
          };
        },
        (r) => {
          const p = r.nz(-4, 4), q = r.nz(-6, 6), s = [r.int(-2, 2), 0], e = [0, r.nz(-3, 3)], G = (z) => add(sc(p, mul(z, z)), sc(q, z)), A = sub(G(e), G(s));
          return {
            q: R`$\gamma$ is any smooth path from $${s[0]}$ to $${ct(0, e[1])}$. Evaluate $\displaystyle\int_\gamma(${f.lc([2 * p, q], ["z", ""])})\,dz$.`, a: ct(A[0], A[1]), v: same(ct(A[0], A[1]), along((z) => add(sc(2 * p, z), [q, 0]), (t) => [s[0] * (1 - t), e[1] * Math.sin((t * PI) / 2)])),
            why: [R`The integrand is the derivative of $G(z)=${f.lc([p, q], ["z^2", "z"])}$ on all of $\C$, so only the endpoints matter.`, R`$G(${ct(0, e[1])})=${ct(...G(e))}$ and $G(${s[0]})=${G(s)[0]}$.`, R`The difference is $${ct(A[0], A[1])}$.`],
          };
        },
        (r) => {
          const a = r.nz(-2, 2), b = r.pick([-5, -4, 4, 5]), k = r.nz(-5, 5), c = r.nz(-5, 5), m = r.nz(-5, 5), o = r.pick([1, 1, -1]), g = (z) => add(add(div([k, 0], sub(z, [a, 0])), div([c, 0], pw(sub(z, [a, 0]), 2))), div([m, 0], sub(z, [b, 0])));
          return {
            q: R`Evaluate $\displaystyle\oint\left(\frac{${k}}{${zm(a, 0)}}+\frac{${c}}{(${zm(a, 0)})^2}+\frac{${m}}{${zm(b, 0)}}\right)dz$ over $|z|=3$, traversed ${o > 0 ? "counterclockwise" : "**clockwise**"}.`, a: pii(o * k), v: same(pii(o * k), sc(o, circ(g, [0, 0], 3))),
            fig: plane(5.6, [ring(0, 0, 3)], [[a, 0, String(a), { dy: 13, dx: 0 }], [b, 0, String(b), { dy: 13, dx: 0 }]], { nonum: true, alt: "Circle of radius 3 with two marked singularities" }),
            hint: R`$\oint(z-a)^n\,dz$ is nonzero for only one integer $n$.`,
            why: [R`$z=${a}$ is inside, so $\frac{${k}}{${zm(a, 0)}}$ contributes $2\pi i\cdot${f.par(k)}$ counterclockwise.`, R`$\frac{${c}}{(${zm(a, 0)})^2}$ has the antiderivative $\frac{${-c}}{${zm(a, 0)}}$ on the circle, so it contributes $0$.`, R`$z=${b}$ is outside, so the last term is analytic inside and contributes $0$.`, o > 0 ? R`Total: $${piT(k)}$.` : R`That gives $${piT(k)}$ counterclockwise, and clockwise reverses the sign: $${piT(-k)}$.`],
          };
        },
        (r) => {
          const eight = r.bool(), a = r.nz(-5, 5); let b; do b = r.nz(-5, 5); while (eight ? a === b : 2 * a + b === 0);
          const Z = eight ? (t) => [2 * Math.sin(2 * PI * t), 1.3 * Math.sin(4 * PI * t)] : (t) => { const h = 2 * PI * t, q = 1 + 2 * Math.cos(h); return [q * Math.cos(h), q * Math.sin(h)]; };
          const P = eight ? [1.2, 0] : [0.6, 0], Q = eight ? [-1.2, 0] : [2, 0], w = eight ? [-1, 1] : [2, 1];
          const tot = a * w[0] + b * w[1], T = (t) => Z(t / (2 * PI)), s0 = T(eight ? 0.5 : 1), s1 = T(eight ? 0.55 : 1.05);
          const s2 = T(eight ? PI + 0.5 : 2 * PI - 1), s3 = T(eight ? PI + 0.55 : 2 * PI - 0.95);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\oint_\gamma\left(\frac{${a}}{z-p}+\frac{${b}}{z-q}\right)dz$ for the closed curve $\gamma$ shown, with the marked direction.`, a: pii(tot), v: same(pii(tot), along((z) => add(div([a, 0], sub(z, P)), div([b, 0], sub(z, Q))), Z, 20000), 1e-5),
            fig: fig.plot({ x: eight ? [-2.4, 2.4] : [-0.8, 3.4], y: [-2.1, 2.1], equal: true, w: 260, nonum: true, noaxes: true, par: [{ x: (t) => T(t)[0], y: (t) => T(t)[1], t: [0, 2 * PI], c: 1 }], pts: [[P[0], P[1], "p", {}], [Q[0], Q[1], "q", {}]], segs: [[s0[0], s0[1], s1[0], s1[1], { c: 1, arrow: true }], [s2[0], s2[1], s3[0], s3[1], { c: 1, arrow: true }]], alt: eight ? "Figure-eight curve around p and q" : "Curve with an inner loop around p and an outer loop around p and q" }),
            hint: R`Draw a ray from each point and count signed crossings to get the winding numbers.`,
            why: [eight ? R`The curve goes once clockwise around $p$ and once counterclockwise around $q$: winding numbers $-1$ and $+1$.` : R`The curve goes twice counterclockwise around $p$ (inner and outer loops) and once around $q$: winding numbers $2$ and $1$.`, R`$\oint_\gamma\frac{dz}{z-a}=2\pi i\,n(\gamma,a)$.`, R`Total: $2\pi i\left(${f.par(a)}\cdot${f.par(w[0])}+${f.par(b)}\cdot${w[1]}\right)=${piT(tot)}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 2), n = r.int(k + 1, 4), a = r.int(1, 7), R0 = r.int(a < 3 ? 2 : 3, 5); if (R0 ** n <= a) return { q: R`Give the ML upper bound for $\left|\displaystyle\int_{\gamma}\frac{dz}{z^2+${a}}\right|$, where $\gamma$ is the semicircle $|z|=5$, $\operatorname{Im}z\ge0$, using $|z^2+${a}|\ge25-${a}$.`, a: f.fr(5, 25 - a) + "*pi", why: [R`Length: $5\pi$.`, R`$\frac1{|z^2+${a}|}\le\frac1{${25 - a}}$, so the bound is $${f.frac(5, 25 - a)}\pi$.`] };
          return {
            q: R`Use the ML bound with $|z^{${n}}+${a}|\ge|z|^{${n}}-${a}$ to bound $\left|\displaystyle\int_\gamma\frac{${k === 0 ? "1" : k === 1 ? "z" : "z^{" + k + "}"}}{z^{${n}}+${a}}\,dz\right|$, where $\gamma$ is the semicircle $|z|=${R0}$, $\operatorname{Im}z\ge0$.`.replace(/\^\{1\}/g, ""), a: f.fr(R0 ** (k + 1), R0 ** n - a) + "*pi", v: (R0 ** k / (R0 ** n - a)) * PI * R0,
            why: [R`The semicircle has length $${R0}\pi$, not $2\cdot${R0}\pi$.`, R`On it the numerator has size $${R0 ** k}$ and the denominator is at least $${R0 ** n}-${a}=${R0 ** n - a}$. (Using $${R0 ** n}+${a}$ would bound in the wrong direction.)`, R`The bound is $\frac{${R0 ** k}}{${R0 ** n - a}}\cdot${R0}\pi=${f.frac(R0 ** (k + 1), R0 ** n - a) === "1" ? "" : f.frac(R0 ** (k + 1), R0 ** n - a)}\pi$.`],
          };
        },
        {
          lv: 2, q: R`Select every function whose integral over the circle $|z|=1$ (counterclockwise) equals $0$.`, hint: R`Cauchy's theorem covers some. One vanishes for a different reason.`,
          multi: [[R`$e^{z^2}$`, true], [R`$\bar z$`, false], [R`$\frac1{z^2}$`, true], [R`$\tan z$`, true], [R`$\frac1{z^2+4}$`, true], [R`$\frac{\cos z}z$`, false]],
          why: [R`$e^{z^2}$ is entire. $\tan z$ has its nearest poles at $\pm\frac\pi2$ and $\frac1{z^2+4}$ at $\pm2i$, all outside. Cauchy's theorem gives $0$.`, R`$\frac1{z^2}$ is not analytic at $0$, but it has the antiderivative $-\frac1z$ on the circle, so its integral is $0$ too.`, R`On $|z|=1$, $\bar z=\frac1z$, so $\oint\bar z\,dz=2\pi i$.`, R`$\frac{\cos z}z=\frac1z-\frac z2+\cdots$, so the integral is $2\pi i$.`],
        },
        {
          lv: 2, q: R`"$\displaystyle\oint_{|z|=1}\frac{dz}z=0$." Which step fails?`, keep: true, ans: 1, hint: R`The theorem needs an antiderivative defined at **every** point of the curve.`,
          mc: [R`$\operatorname{Log}'(z)=\frac1z$ wherever $\operatorname{Log}$ is analytic`, R`So $\operatorname{Log}$ is an antiderivative of $\frac1z$ on the circle $|z|=1$`, R`If $G'=g$ along a curve $\gamma$, then $\int_\gamma g\,dz=G(\text{end})-G(\text{start})$`, R`The circle starts and ends at $1$, so the difference is $0$`],
          why: [R`$\operatorname{Log}$ is analytic only off $(-\infty,0]$, and the circle passes through $-1$, where $\operatorname{Log}$ jumps by $2\pi i$.`, R`The other lines are correct statements. Remove a small arc at $-1$ and the same method gives $\operatorname{Log}(-1^{\text{above}})-\operatorname{Log}(-1^{\text{below}})=i\pi-(-i\pi)=2\pi i$.`, R`The true value is $2\pi i$.`],
        },
        {
          lv: 2, q: R`$g$ is continuous on a connected open $D$ and $\oint_\gamma g=0$ for every closed polygonal $\gamma$ in $D$. Order the proof that $g$ has an antiderivative.`, hint: R`Define $G$ by integration and differentiate it from the definition.`,
          order: [R`Fix $z_0\in D$ and let $G(z)=\int_{z_0}^zg$ along any polygonal path in $D$. This is well defined because closed integrals vanish`, R`For $z\in D$ and small $h\neq0$, the segment $[z,z+h]$ lies in $D$, so $G(z+h)-G(z)=\int_{[z,z+h]}g(\zeta)\,d\zeta$`, R`Hence $\frac{G(z+h)-G(z)}h-g(z)=\frac1h\int_{[z,z+h]}\left(g(\zeta)-g(z)\right)d\zeta$`, R`By the ML bound its modulus is at most $\displaystyle\max_{\zeta\in[z,z+h]}|g(\zeta)-g(z)|$`, R`This tends to $0$ as $h\to0$ by continuity of $g$, so $G'(z)=g(z)$`],
          why: [R`$G$ needs path independence before it means anything.`, R`The difference formula uses path independence again: go to $z$, then along the segment.`, R`Subtracting $g(z)=\frac1h\int_{[z,z+h]}g(z)d\zeta$ prepares the ML bound, and continuity finishes. Once $G$ is analytic, so is $g=G'$: that is Morera's theorem.`],
        },
        {
          lv: 3, q: R`Using $\int_0^\infty e^{-x^2}dx=\frac{\sqrt\pi}2$ and a sector of angle $\frac\pi4$, prove $\displaystyle\int_0^\infty\cos(x^2)\,dx=\int_0^\infty\sin(x^2)\,dx=\frac{\sqrt{2\pi}}4$.`, hint: R`Integrate $e^{-z^2}$ along $0\to R$, the arc, and back along $\arg z=\frac\pi4$. Use $\cos2\theta\ge1-\frac{4\theta}\pi$ on $[0,\frac\pi4]$.`,
          proof: {
            model: [R`$e^{-z^2}$ is entire, so by Cauchy $\int_0^Re^{-x^2}dx+\int_{\text{arc}}e^{-z^2}dz-\int_0^Re^{-(te^{i\pi/4})^2}e^{i\pi/4}dt=0$, and $(te^{i\pi/4})^2=it^2$.`, R`Arc: $z=Re^{i\theta}$, $|e^{-z^2}|=e^{-R^2\cos2\theta}$. Cosine is concave on $[0,\frac\pi2]$, so $\cos2\theta\ge1-\frac{4\theta}\pi$ on $[0,\frac\pi4]$.`, R`So the arc integral is at most $\int_0^{\pi/4}Re^{-R^2(1-4\theta/\pi)}d\theta=\frac{\pi}{4R}\left(1-e^{-R^2}\right)\to0$.`, R`Let $R\to\infty$: $\int_0^\infty e^{-it^2}dt=e^{-i\pi/4}\frac{\sqrt\pi}2=\frac{\sqrt\pi}2\cdot\frac{1-i}{\sqrt2}$, and in particular the integral converges.`, R`Compare real and imaginary parts: $\int\cos t^2=\int\sin t^2=\frac{\sqrt\pi}{2\sqrt2}=\frac{\sqrt{2\pi}}4$.`],
            rubric: [R`Sets up the closed sector contour and Cauchy's theorem with correct signs`, R`Bounds the arc with an estimate that really tends to $0$ (plain ML does not)`, R`Computes $z^2=it^2$ and $dz=e^{i\pi/4}dt$ on the slanted ray`, R`Separates real and imaginary parts`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    cauchyf: {
      guide: {
        ideas: [
          R`**Cauchy's integral formula:** if $g$ is analytic on and inside a simple closed $\gamma$ (counterclockwise) and $a$ is inside, $g(a)=\frac1{2\pi i}\oint_\gamma\frac{g(z)}{z-a}dz$ and $g^{(n)}(a)=\frac{n!}{2\pi i}\oint_\gamma\frac{g(z)}{(z-a)^{n+1}}dz$.`,
          R`**Cauchy estimates:** if $|g|\le M$ on $|z-a|=R$ then $|g^{(n)}(a)|\le\frac{n!\,M}{R^n}$.`,
          R`**Liouville:** bounded entire functions are constant. Growth $|g(z)|\le C(1+|z|^k)$ forces a polynomial of degree at most $k$.`,
          R`**Mean value:** $g(a)=\frac1{2\pi}\int_0^{2\pi}g(a+Re^{it})dt$. **Maximum modulus:** a nonconstant analytic $|g|$ has no interior maximum.`,
          R`**Schwarz lemma:** $g:\mathbb D\to\mathbb D$ analytic, $g(0)=0$ gives $|g(z)|\le|z|$ and $|g'(0)|\le1$, with equality only for rotations.`,
        ],
        approach: [
          R`For $\oint\frac{\cdots}{(z-a)^{n+1}}$, put everything analytic inside $\gamma$ in the numerator, then differentiate $n$ times.`,
          R`Several singular points inside: partial fractions, or one small circle for each.`,
          R`Entire function with a constraint? Build a bounded entire function from it: $e^{g}$, $\frac1{g-c}$, $\frac{g(z)-g(0)}{z^k}$.`,
          R`For a minimum of $|g|$ with no zeros inside, apply the maximum principle to $\frac1g$.`,
        ],
        ex: {
          q: R`$g$ is entire and $\operatorname{Re}g(z)\le5$ for all $z$. Show $g$ is constant.`,
          s: [R`Let $h=e^{g}$, which is entire, and $|h|=e^{\operatorname{Re}g}\le e^5$.`, R`Liouville: $h$ is constant, so $h'=g'e^g=0$ and $g'=0$.`],
          a: R`$g$ is constant`,
        },
        traps: [
          R`The formula needs $a$ **inside** $\gamma$. If $a$ is outside, the integral is $0$.`,
          R`Don't forget $n!$ in the derivative formula, or that the power is $n+1$.`,
          R`Liouville needs analytic on all of $\C$ and bounded on all of $\C$. Bounded on $\R$, like $\sin z$, isn't enough.`,
        ],
      },
      qs: [
        (r) => {
          const k = r.pick([-3, -2, -1, 1, 2, 3]), a = r.int(-1, 1), n = r.int(0, 3), p = k ** n, ea = k * a, E = ea === 0 ? "" : "*e^(" + ea + ")", base = pii(p, f.fact(n)), g = (z) => div(exp(sc(k, z)), pw(sub(z, [a, 0]), n + 1));
          return {
            q: R`Evaluate $\displaystyle\oint_{|z|=2}\frac{e^{${f.co(k)}z}}{${n === 0 ? zm(a, 0) : (a === 0 ? "z" : "(" + zm(a, 0) + ")") + "^{" + (n + 1) + "}"}}\,dz$ (counterclockwise).`, a: base + E, v: same(base + E, circ(g, [0, 0], 2)),
            hint: R`Cauchy's formula for the derivative of order $${n}$.`,
            why: [R`$z=${a}$ is inside $|z|=2$ and $g(z)=e^{${f.co(k)}z}$ is entire, so the integral is $\frac{2\pi i}{${n}!}g^{(${n})}(${a})$. The exponent $${n + 1}$ means derivative number $${n}$.`, R`$g^{(${n})}(z)=${p === 1 ? "" : p === -1 ? "-" : p}e^{${f.co(k)}z}$, so $g^{(${n})}(${a})=${ea === 0 ? p : (p === 1 ? "" : p === -1 ? "-" : p) + "e^{" + ea + "}"}$.`, R`The value is $${MQ.tex(base + E)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-1, 1), b = r.pick([-4, -3, 3, 4]), m = r.int(1, 4), d = a - b, N = m * a ** (m - 1) * d - a ** m, D = d * d, g = (z) => div(pw(z, m), mul(pw(sub(z, [a, 0]), 2), sub(z, [b, 0]))), zp = m === 1 ? "z" : "z^{" + m + "}";
          return {
            lv: 2, q: R`Evaluate $\displaystyle\oint_{|z|=2}\frac{${zp}}{(${zm(a, 0)})^2(${zm(b, 0)})}\,dz$ (counterclockwise).`, a: pii(N, D), v: same(pii(N, D), circ(g, [0, 0], 2)),
            fig: plane(4.6, [ring(0, 0, 2)], [[a, 0, String(a), { dy: 13, dx: 0 }], [b, 0, String(b), { dy: 13, dx: 0 }]], { nonum: true, alt: "Circle of radius 2 with one singularity inside" }),
            hint: R`Only $z=${a}$ is inside. Put the other factor in the numerator.`,
            why: [R`$z=${b}$ is outside, so $h(z)=\frac{${zp}}{${zm(b, 0)}}$ is analytic on and inside the circle.`, R`The integral is $2\pi i\,h'(${a})$, and $h'(z)=\frac{${m === 1 ? "" : m === 2 ? "2z" : m + "z^{" + (m - 1) + "}"}(${zm(b, 0)})-${zp}}{(${zm(b, 0)})^2}$.`, R`$h'(${a})=${f.frac(N, D)}$, so the value is $${piT(N, D)}$.`],
          };
        },
        (r) => {
          const M = r.int(2, 12), R0 = r.int(2, 5), n = r.int(1, 4);
          return {
            q: R`$g$ is analytic on $|z|\le${R0}$ and $|g|\le${M}$ on $|z|=${R0}$. What is the largest possible value of $|g^{(${n})}(0)|$?`, a: f.fr(f.fact(n) * M, R0 ** n), v: ab(circ((z) => div(sc(M, pw(sc(1 / R0, z), n)), pw(z, n + 1)), [0, 0], R0)) * f.fact(n) / (2 * PI),
            why: [R`The Cauchy estimate gives $|g^{(${n})}(0)|\le\frac{${n}!\cdot${M}}{${R0}^{${n}}}=${f.frac(f.fact(n) * M, R0 ** n)}$.`, R`It is attained by $g(z)=${M}\left(\frac z{${R0}}\right)^{${n}}$, so this is the exact maximum.`],
          };
        },
        (r) => {
          const c = r.int(2, 9), d = r.int(1, c - 1), k = r.int(1, 5);
          const K = r.pick([
            { q: R`\int_0^{2\pi}\ln\left|${c}+${f.co(d)}e^{it}\right|dt`, a: "2pi*ln(" + c + ")", g: (t) => Math.log(Math.hypot(c + d * Math.cos(t), d * Math.sin(t))), w: [R`$\ln|${c}+z|$ is the real part of $\operatorname{Log}(${c}+z)$, which is analytic for $|z|<${c}$, and $${d}<${c}$.`, R`The mean value property on $|z|=${d}$ says the average is the value at the centre, $\ln${c}$. Multiply by $2\pi$.`] },
            { q: R`\int_0^{2\pi}e^{${f.co(k)}\cos t}\cos(${f.co(k)}\sin t)\,dt`, a: "2pi", g: (t) => Math.exp(k * Math.cos(t)) * Math.cos(k * Math.sin(t)), w: [R`The integrand is $\operatorname{Re}e^{z}$ with $z=${f.co(k)}e^{it}$.`, R`By the mean value property the average over the circle $|z|=${k}$ is $\operatorname{Re}e^0=1$, so the integral is $2\pi$ whatever the radius.`] },
            { q: R`\int_0^{2\pi}\operatorname{Re}\left((${c}+${f.co(d)}e^{it})^{${k + 1}}\right)dt`, a: 2 * c ** (k + 1) + "pi", g: (t) => pw([c + d * Math.cos(t), d * Math.sin(t)], k + 1)[0], w: [R`$z\mapsto z^{${k + 1}}$ is entire, and $${c}+${f.co(d)}e^{it}$ runs around the circle of radius $${d}$ centred at $${c}$.`, R`The average is the value at the centre, $${c}^{${k + 1}}=${c ** (k + 1)}$, so the integral is $2\pi\cdot${c ** (k + 1)}$.`] },
          ]);
          return { lv: 2, q: R`Evaluate $\displaystyle${K.q}$.`, a: K.a, v: num.int(K.g, 0, 2 * PI), hint: R`Recognize the integrand as a real part sampled around a circle.`, why: K.w };
        },
        (r) => {
          const R0 = r.int(1, 3), [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 6, 10], [-9, 12, 15], [8, -15, 17], [-12, 5, 13]].filter((t) => t[2] > R0 * R0)); let mx = 0, mn = 1e9; for (let i = 0; i < 20000; i++) { const z = sc(R0, exp([0, (2 * PI * i) / 20000])), t = ab(sub(mul(z, z), [p, q])); mx = Math.max(mx, t); mn = Math.min(mn, t); }
          return {
            lv: 2, q: R`Find the maximum and minimum of $|z^2-(${ct(p, q)})|$ over the closed disc $|z|\le${R0}$.`, a: [h + R0 * R0, h - R0 * R0], labels: ["\\max", "\\min"], v: [mx, mn],
            hint: R`Where do the zeros of $z^2-(${ct(p, q)})$ lie? That decides whether the minimum is also on the boundary.`,
            why: [R`The maximum modulus principle puts the max on $|z|=${R0}$. The zeros have $|z|^2=${h}>${R0 * R0}$, so they are outside, and the principle applied to $\frac1g$ puts the min on the boundary too.`, R`There $z^2$ runs over the whole circle of radius $${R0 * R0}$, and $|${ct(p, q)}|=${h}$.`, R`So the extremes are $${h}+${R0 * R0}=${h + R0 * R0}$ and $${h}-${R0 * R0}=${h - R0 * R0}$. Evaluating only at $z=0$ would give $${h}$, which is neither.`],
          };
        },
        {
          lv: 3, q: R`$g$ is entire. Select every condition that forces $g$ to be constant.`, hint: R`For each, try to build a bounded entire function. For the false ones, try $\sin$, $e^z$ and products.`,
          multi: [[R`$|g(z)|\ge1$ for all $z$`, true], [R`$|g(z)|\le1+\sqrt{|z|}$ for all $z$`, true], [R`$g$ is bounded on both coordinate axes`, false], [R`$g(z+1)=g(z)$ and $g(z+i)=g(z)$ for all $z$`, true], [R`$g(z+1)=g(z)$ for all $z$`, false], [R`The image $g(\C)$ misses some open disc`, true]],
          why: [R`$|g|\ge1$: $\frac1g$ is entire and bounded. Missing a disc $|w-c|<\rho$: $\frac1{g-c}$ is entire with modulus at most $\frac1\rho$.`, R`Growth like $\sqrt{|z|}$: the Cauchy estimate gives $|g'(a)|\le\frac{1+\sqrt{|a|+R}}R\to0$ as $R\to\infty$.`, R`$e^{iz^2}$ has modulus $e^{-2xy}$, which is $1$ on both axes, yet it is not constant.`, R`Two periods: $g$ is determined by its values on the closed unit square, a compact set, so it is bounded. One period is not enough: $e^{2\pi iz}$.`],
        },
        {
          lv: 2, q: R`Order the proof that a nonconstant polynomial $p$ has a zero in $\C$.`, hint: R`Assume no zero and consider $\frac1p$.`,
          order: [R`Suppose $p$ has no zero. Then $h=\frac1p$ is entire`, R`Since $p$ is nonconstant, $|p(z)|\to\infty$ as $|z|\to\infty$, so there is $R$ with $|h(z)|\le1$ for $|z|>R$`, R`On the compact disc $|z|\le R$ (this same $R$) the continuous function $|h|$ is bounded too`, R`So $h$ is a bounded entire function, and Liouville's theorem makes it constant`, R`Then $p=\frac1h$ is constant, a contradiction`],
          why: [R`$h$ makes sense only under the assumption that $p$ is never $0$.`, R`The disc used for compactness is the one left over from the growth estimate, so that comes first.`, R`Liouville needs the bound on all of $\C$, which is the combination of the two regions.`],
        },
        {
          lv: 2, q: R`"Since $\sin z$ is entire and $|\sin x|\le1$, Liouville makes $\sin$ constant." Where is the error?`, keep: true, ans: 2, hint: R`Compute $\sin(iy)$.`,
          mc: [R`$\sin z$ is not differentiable at every point of $\C$`, R`Liouville's theorem applies only to polynomials`, R`$|\sin z|\le1$ holds for real $z$ only, and $\sin z$ is unbounded on $\C$`, R`Liouville requires $|g|<1$, not $|g|\le1$`],
          why: [R`$\sin(iy)=i\sinh y$, so $|\sin z|$ is unbounded along the imaginary axis. The bound on $\R$ says nothing about $\C$.`, R`$\sin z$ is entire: it is a combination of $e^{\pm iz}$. Liouville covers every entire function with any finite bound.`, R`In fact Liouville shows the reverse: because $\sin$ is nonconstant, it must be unbounded.`],
        },
        {
          lv: 2, q: R`$g$ is entire and $|g(z)|\le A+B|z|^k$ for all $z$, with constants $A,B$ and an integer $k\ge0$. Prove $g$ is a polynomial of degree at most $k$.`, hint: R`Estimate the Taylor coefficient $c_n$ on a circle of radius $R$ and let $R\to\infty$.`,
          proof: {
            model: [R`$g$ is entire, so $g(z)=\sum_{n\ge0}c_nz^n$ for all $z$, with $c_n=\frac1{2\pi i}\oint_{|z|=R}\frac{g(z)}{z^{n+1}}dz$ for every $R>0$.`, R`The ML bound gives $|c_n|\le\frac1{2\pi}\cdot\frac{A+BR^k}{R^{n+1}}\cdot2\pi R=\frac{A+BR^k}{R^n}$.`, R`For $n>k$ the right side tends to $0$ as $R\to\infty$, while $c_n$ doesn't depend on $R$. So $c_n=0$ for all $n>k$.`, R`Hence $g(z)=c_0+c_1z+\dots+c_kz^k$.`],
            rubric: [R`Uses the integral formula for coefficients (or derivatives at $0$)`, R`Bounds it correctly, including the length $2\pi R$`, R`Lets $R\to\infty$ with $n>k$ fixed`, R`Concludes from the Taylor series converging on all of $\C$`],
          },
        },
        {
          lv: 3, q: R`Prove the Schwarz lemma: if $g:\mathbb D\to\mathbb D$ is analytic and $g(0)=0$, then $|g(z)|\le|z|$ on $\mathbb D$ and $|g'(0)|\le1$. If $|g(z_0)|=|z_0|$ for some $z_0\ne0$, then $g(z)=cz$ with $|c|=1$.`, hint: R`Apply the maximum principle to $\frac{g(z)}z$ on $|z|\le\rho$ and let $\rho\to1$.`,
          proof: {
            model: [R`Since $g(0)=0$, $h(z)=\frac{g(z)}z$ for $z\ne0$, $h(0)=g'(0)$, is analytic on $\mathbb D$ (divide the Taylor series by $z$).`, R`Let $z\in\mathbb D$ and $|z|<\rho<1$. By the maximum modulus principle $|h(z)|\le\max_{|w|=\rho}\frac{|g(w)|}{\rho}\le\frac1\rho$.`, R`Let $\rho\to1^-$: $|h(z)|\le1$. So $|g(z)|\le|z|$, and at $z=0$, $|g'(0)|\le1$.`, R`If $|g(z_0)|=|z_0|$ with $z_0\ne0$, then $|h(z_0)|=1$, so $|h|$ attains its maximum at an interior point. By the maximum principle $h$ is a constant $c$ with $|c|=1$, and $g(z)=cz$.`],
            rubric: [R`Shows $g(z)/z$ is analytic at $0$`, R`Applies the maximum principle on a smaller disc and lets $\rho\to1$`, R`Obtains both inequalities`, R`Handles the equality case via an interior maximum`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    laurent: {
      guide: {
        ideas: [
          R`$g$ analytic on $|z-a|<R$ equals its Taylor series there. The radius of convergence is the distance from $a$ to the nearest point where $g$ can't be extended analytically.`,
          R`On an annulus $r<|z-a|<R$, $g=\sum_{n=-\infty}^\infty c_n(z-a)^n$ with $c_n=\frac1{2\pi i}\oint\frac{g}{(z-a)^{n+1}}dz$. Different annuli give different series.`,
          R`**Isolated singularities:** removable (no negative powers; equivalently bounded nearby), pole of order $m$ (finitely many; $|g|\to\infty$), essential (infinitely many).`,
          R`**Casorati-Weierstrass:** near an essential singularity, $g$ comes arbitrarily close to every complex number.`,
          R`**Identity theorem:** if two analytic functions on a connected $D$ agree on a set with a limit point **in** $D$, they are equal. Zeros of a nonzero analytic function are isolated.`,
        ],
        approach: [
          R`Use partial fractions, then geometric series: $\frac1{z-a}=-\frac1a\sum\left(\frac za\right)^n$ for $|z|<|a|$, and $\frac1z\sum\left(\frac az\right)^n$ for $|z|>|a|$.`,
          R`Classify a singularity by expanding top and bottom: pole order = order of zero of the bottom minus that of the top.`,
          R`For a radius of convergence, list the singularities, discard the removable ones, and measure distances in $\C$.`,
          R`For "does such $g$ exist?", compare with a known function on a convergent sequence and apply the identity theorem.`,
        ],
        ex: {
          q: R`Expand $\dfrac1{(z-1)(z-2)}$ in $1<|z|<2$.`,
          s: [R`$\frac1{(z-1)(z-2)}=\frac1{z-2}-\frac1{z-1}$.`, R`$|z|<2$: $\frac1{z-2}=-\sum_{n\ge0}\frac{z^n}{2^{n+1}}$. $|z|>1$: $\frac1{z-1}=\sum_{n\ge1}z^{-n}$.`],
          a: R`$-\sum_{n\ge0}\frac{z^n}{2^{n+1}}-\sum_{n\ge1}z^{-n}$`,
          fig: fig.draw(220, 190, [fig.P.circle(110, 95, 82, { c: 1, fill: true }), `<circle cx="110" cy="95" r="41" class="hole k1"/>`, fig.P.dot(110, 95, "0", { r: 2.5, c: 0 }), fig.P.dot(151, 95, "1", { c: 2, dx: -9 }), fig.P.dot(192, 95, "2", { c: 2, dx: 11 })], "Annulus between radius 1 and 2"),
        },
        traps: [
          R`The Laurent series valid near $z=a$ and the one valid for large $|z|$ are different. The residue comes from the one near $a$.`,
          R`A denominator that vanishes need not give a pole: $\frac{\sin z}z$ at $0$.`,
          R`Agreement on a sequence whose limit lies on the **boundary** of $D$ proves nothing.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.nz(-3, 3); let b; do b = r.nz(-4, 4); while (b === a); const n = r.int(2, 4), A = a ** (n + 1), B = b ** (n + 1), N = A - B, D = (a - b) * A * B, g = (z) => div([1, 0], mul(mul(sub(z, [a, 0]), sub(z, [b, 0])), pw(z, n + 1))), w = circ(g, [0, 0], 0.5);
          return {
            q: R`Find the coefficient of $z^{${n}}$ in the Taylor series of $\dfrac1{(${zm(a, 0)})(${zm(b, 0)})}$ about $0$.`, a: f.fr(N, D), v: w[1] / (2 * PI),
            hint: R`Partial fractions, then $\frac1{z-a}=-\frac1a\sum\left(\frac za\right)^n$.`,
            why: [R`$\frac1{(${zm(a, 0)})(${zm(b, 0)})}=\frac1{${a - b}}\left(\frac1{${zm(a, 0)}}-\frac1{${zm(b, 0)}}\right)$.`, R`The $z^{${n}}$ coefficient of $\frac1{z-c}$ is $-\frac1{c^{${n + 1}}}$.`, R`So we get $\frac1{${a - b}}\left(-\frac1{${A}}+\frac1{${B}}\right)=${f.frac(N, D)}$`.replace(/\+\\frac1\{-(\d+)\}/, "-\\frac1{$1}").replace(/-\\frac1\{-(\d+)\}/, "\\frac1{$1}") + "."],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(a + 1, 6), m = r.int(2, 4), n = r.int(1, 3);
          const coef = (k) => { const q = (a + b) / 2; let s = 0; for (let i = 0; i < 4000; i++) { const t = (2 * PI * i) / 4000, z = sc(q, exp([0, t])), v = div(mul(div([1, 0], mul(sub(z, [a, 0]), sub(z, [b, 0]))), exp([0, -k * t])), [q ** k, 0]); s += v[0] / 4000; } return s; };
          return {
            lv: 2, q: R`Let $g(z)=\dfrac1{(z-${a})(z-${b})}=\displaystyle\sum_{n=-\infty}^\infty c_nz^n$ in the annulus $${a}<|z|<${b}$. Find $c_{-${m}}$ and $c_{${n}}$.`, a: [f.fr(a ** (m - 1), a - b), f.fr(1, (a - b) * b ** (n + 1))], labels: [`c_{-${m}}`, `c_{${n}}`], v: [coef(-m), coef(n)],
            hint: R`The factor $\frac1{z-${a}}$ must be expanded in powers of $\frac{1}z$, the other in powers of $z$.`,
            why: [R`$g=\frac1{${a - b}}\left(\frac1{z-${a}}-\frac1{z-${b}}\right)$.`, R`$|z|>${a}$: $\frac1{z-${a}}=\sum_{j\ge0}\frac{${a}^j}{z^{j+1}}$. The power $z^{-${m}}$ has $j=${m - 1}$, so $c_{-${m}}=\frac{${a ** (m - 1)}}{${a - b}}$.`, R`$|z|<${b}$: $-\frac1{z-${b}}=\sum_{j\ge0}\frac{z^j}{${b}^{j+1}}$, so $c_{${n}}=\frac1{${a - b}}\cdot\frac1{${b ** (n + 1)}}=${f.frac(1, (a - b) * b ** (n + 1))}$.`],
          };
        },
        (r) => {
          const p = r.int(-4, 4), q = r.int(1, 4), c = r.int(-4, 4), s = r.int(-4, 4), trap = r.bool() && s !== c && s !== p, D = (c - p) ** 2 + q * q, Q = f.poly([1, -2 * p, p * p + q * q], "z");
          return {
            lv: 2, q: R`What is the radius of convergence of the Taylor series about $z=${c}$ of $${trap ? R`\dfrac{\sin(${zm(s, 0)})}{(${zm(s, 0)})(${Q})}` : R`\dfrac{e^z}{${Q}}`}$?`, a: f.rootA(D), v: ab(sub([p, Math.sqrt((4 * (p * p + q * q) - 4 * p * p) / 4)], [c, 0])),
            hint: R`Find every singularity in $\C$ and discard any that are removable.`,
            why: [R`$${Q}=0$ at $z=${ct(p, q)}$ and $z=${ct(p, -q)}$. The numerator is not $0$ there, so these are poles.`, ...(trap ? [R`At $z=${s}$ the quotient $\frac{\sin(${zm(s, 0)})}{${zm(s, 0)}}\to1$, so that singularity is removable and doesn't limit the series.`] : []), R`The radius is the distance from $${c}$ to the nearest pole: $\sqrt{(${c}-${f.par(p)})^2+${q}^2}=${f.root(D)}$. On the real line nothing goes wrong there, yet the series stops.`],
          };
        },
        (r) => {
          const O = ["Removable", "Pole", "Essential", "Not an isolated singularity"];
          const c = r.pick([
            [R`\frac{\sin z}z`, "0", 0, R`$\frac{\sin z}z=1-\frac{z^2}6+\cdots$ has no negative powers.`], [R`\frac{1-\cos z}{z^4}`, "0", 1, R`$1-\cos z=\frac{z^2}2-\cdots$ has a zero of order $2$, so the quotient has a pole of order $4-2=2$.`],
            [R`e^{1/z}`, "0", 2, R`$e^{1/z}=\sum\frac1{n!\,z^n}$ has infinitely many negative powers.`], [R`\frac z{e^z-1}`, "0", 0, R`$e^z-1=z+\frac{z^2}2+\cdots$ has a simple zero, cancelled by the numerator.`],
            [R`\frac1{e^z-1}-\frac1z`, "0", 0, R`$\frac1{e^z-1}=\frac1z-\frac12+\cdots$, so the $\frac1z$ terms cancel and nothing negative is left.`], [R`z^3\sin\frac1z`, "0", 2, R`$z^3\sin\frac1z=z^2-\frac16+\frac1{120z^2}-\cdots$. Multiplying by $z^3$ can't remove infinitely many negative powers.`],
            [R`\frac{\sin z}{(z-\pi)^3}`, R`\pi`, 1, R`$\sin z$ has a simple zero at $\pi$, so the pole has order $3-1=2$.`], [R`\frac1{\sin(1/z)}`, "0", 3, R`There are poles at $z=\frac1{n\pi}$, which accumulate at $0$. No punctured disc around $0$ is free of singularities.`],
            [R`\frac{z^2-1}{(z-1)^2}`, "1", 1, R`One factor cancels: $\frac{z+1}{z-1}$, a simple pole.`], [R`\cos\frac1{z-2}`, "2", 2, R`The expansion $\sum\frac{(-1)^n}{(2n)!(z-2)^{2n}}$ has infinitely many negative powers.`],
          ]);
          return { q: R`What kind of singularity does $\displaystyle ${c[0]}$ have at $z=${c[1]}$?`, mc: O, keep: true, ans: c[2], hint: R`Write the first few terms of the Laurent series at the point.`, why: [c[3], ["So the singularity is removable: the function extends analytically.", "Finitely many negative powers means a pole.", "So the singularity is essential, and the function has no limit there, finite or infinite.", "The three-way classification only applies to isolated singularities."][c[2]]] };
        },
        (r) => {
          const a = r.int(1, 4), c = r.int(1, 2), b = r.int(Math.max(1, a - 2 * c + 1), 6), m = b + 2 * c - a, sin = (z) => div(sub(exp([-z[1], z[0]]), exp([z[1], -z[0]])), [0, 2]), cos = (z) => sc(0.5, add(exp([-z[1], z[0]]), exp([z[1], -z[0]])));
          return {
            lv: 2, q: R`What is the order of the pole of $\dfrac{\sin(${a === 1 ? "z" : "z^{" + a + "}"})}{${b === 1 ? "z" : "z^{" + b + "}"}\,(1-\cos z)${c === 1 ? "" : "^{" + c + "}"}}$ at $z=0$?`, a: m, v: -wind((z) => div(sin(pw(z, a)), mul(pw(z, b), pw(sub([1, 0], cos(z)), c))), [0, 0], 0.5),
            hint: R`Find the order of the zero at $0$ of each factor.`,
            why: [R`$\sin(z^{${a}})=z^{${a}}-\cdots$ has a zero of order $${a}$.`, R`$1-\cos z=\frac{z^2}2-\cdots$ has a zero of order $2$, so the denominator has a zero of order $${b}+2\cdot${c}=${b + 2 * c}$.`, R`The pole has order $${b + 2 * c}-${a}=${m}$.`],
          };
        },
        {
          lv: 3, q: R`For which conditions does there exist a function $g$ analytic on the open unit disc, satisfying the condition for **all** $n\ge2$?`, hint: R`The points $\frac1n$ accumulate at $0$, inside the disc. The points $1-\frac1n$ accumulate only on the boundary.`,
          multi: [[R`$g\left(\frac1n\right)=\frac1{n+1}$`, true], [R`$g\left(\frac1n\right)=\frac{(-1)^n}n$`, false], [R`$g\left(\frac1n\right)=g\left(-\frac1n\right)=\frac1{n^3}$`, false], [R`$g\left(1-\frac1n\right)=0$ and $g\not\equiv0$`, true], [R`$g\left(\frac1n\right)=2^{-n}$`, false]],
          why: [R`$\frac1{n+1}=\frac{1/n}{1+1/n}$, so $g(z)=\frac z{1+z}$ works.`, R`Even $n$ force $g(z)=z$ and odd $n$ force $g(z)=-z$ by the identity theorem. Impossible.`, R`$g(\frac1n)=\frac1{n^3}$ forces $g(z)=z^3$, but then $g(-\frac1n)=-\frac1{n^3}$.`, R`$\sin\frac\pi{1-z}$ is analytic in the disc and vanishes at $1-\frac1n$. The zeros pile up at $1$, outside the disc.`, R`$2^{-n}$ tends to $0$ faster than any power of $\frac1n$, so $g$ would have a zero of infinite order at $0$, forcing $g\equiv0$.`],
        },
        {
          lv: 2, q: R`"$\displaystyle\sum_{n=-\infty}^\infty z^n=0$." Which step fails?`, keep: true, ans: 2, hint: R`For which $z$ does each series converge?`,
          mc: [R`$\displaystyle\sum_{n=0}^\infty z^n=\frac1{1-z}$ for $|z|<1$`, R`$\displaystyle\sum_{n=1}^\infty z^{-n}=\frac{1/z}{1-1/z}=\frac1{z-1}$ for $|z|>1$`, R`Add the two identities to get $\displaystyle\sum_{n=-\infty}^\infty z^n=\frac1{1-z}+\frac1{z-1}$`, R`$\frac1{1-z}+\frac1{z-1}=0$ for $z\neq1$`],
          why: [R`Each geometric series is summed correctly on its own region, and the algebra at the end is right.`, R`The regions $|z|<1$ and $|z|>1$ don't overlap, so there is no $z$ at which both identities hold and can be added.`, R`This is why a Laurent series must always come with its annulus.`],
        },
        {
          lv: 2, q: R`$g$ is analytic and bounded on $0<|z|<r$. Order the proof that $0$ is a removable singularity.`, hint: R`Multiply by $z^2$ to create a function that is differentiable at $0$.`,
          order: [R`Define $h(z)=z^2g(z)$ for $z\ne0$ and $h(0)=0$`, R`$\frac{h(z)-h(0)}z=zg(z)\to0$ because $g$ is bounded, so $h'(0)=0$ exists`, R`So $h$ is analytic on the whole disc $|z|<r$, and $h(0)=h'(0)=0$ gives $h(z)=\sum_{n\ge2}a_nz^n$`, R`For $z\ne0$, $g(z)=\frac{h(z)}{z^2}=\sum_{n\ge0}a_{n+2}z^n$`, R`This power series converges on $|z|<r$ and defines an analytic extension of $g$ with value $a_2$ at $0$`],
          why: [R`Boundedness is used exactly once, to get $zg(z)\to0$.`, R`The Taylor series exists only after $h$ is known to be analytic at $0$, and it starts at $n=2$ because $h(0)=h'(0)=0$.`, R`Dividing by $z^2$ then leaves no negative powers. Using $zg(z)$ instead would fail: differentiability at $0$ would already need the limit of $g$.`],
        },
        {
          lv: 2, q: R`Prove Casorati-Weierstrass: if $g$ is analytic on $0<|z-a|<r$ with an essential singularity at $a$, then $g$ takes values arbitrarily close to every $w\in\C$ in every punctured disc around $a$.`, hint: R`If $w$ is not approached, look at $\frac1{g(z)-w}$.`,
          proof: {
            model: [R`Suppose not: there are $w\in\C$, $\varepsilon>0$ and $0<\delta\le r$ with $|g(z)-w|\ge\varepsilon$ for $0<|z-a|<\delta$.`, R`Then $h(z)=\frac1{g(z)-w}$ is analytic there with $|h|\le\frac1\varepsilon$, so $a$ is a removable singularity of $h$. Extend $h$ analytically to $a$. $h$ is not identically $0$.`, R`So $g=w+\frac1h$ near $a$. If $h(a)\ne0$, then $g$ is bounded near $a$ and the singularity is removable.`, R`If $h$ has a zero of order $m\geq1$ at $a$, then $\frac1h$ has a pole of order $m$, and so does $g$. In both cases the singularity is not essential, a contradiction.`],
            rubric: [R`Negates the statement correctly`, R`Uses Riemann's removable singularity theorem on $1/(g-w)$`, R`Treats $h(a)\ne0$`, R`Treats $h(a)=0$ and gets a pole`],
          },
        },
        {
          lv: 3, q: R`Prove that an injective entire function $g$ has the form $g(z)=az+b$ with $a\ne0$.`, hint: R`Study the singularity of $G(z)=g(\frac1z)$ at $0$.`,
          proof: {
            model: [R`Let $G(z)=g(\frac1z)$ on $z\ne0$. Suppose $0$ is an essential singularity of $G$, so $g(\{|z|>1\})=G(\{0<|z|<1\})$ is dense in $\C$.`, R`$g(\{|z|<1\})$ is a nonempty open set by the open mapping theorem ($g$ is nonconstant). So it meets the dense set $g(\{|z|>1\})$, which contradicts injectivity.`, R`Hence $0$ is removable or a pole of $G$. With $g=\sum c_nz^n$, $G=\sum c_nz^{-n}$, so only finitely many $c_n$ are nonzero: $g$ is a polynomial, of degree $m\ge1$.`, R`If $m\ge2$: $g(z)=w$ has $m$ roots with multiplicity. Injectivity makes them all equal, so $g(z)-w=c(z-z_w)^m$ for each $w$. Taking two values $w$ gives $g'=mc(z-z_w)^{m-1}$ vanishing at two different points $z_w$, impossible since it has only one root.`, R`So $m=1$ and $g(z)=az+b$, $a\ne0$.`],
            rubric: [R`Excludes an essential singularity at infinity by Casorati-Weierstrass plus open mapping`, R`Deduces that $g$ is a polynomial`, R`Rules out degree $\ge2$ with a correct argument about multiple roots`, R`Uses injectivity at each stage where needed`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    residues: {
      guide: {
        ideas: [
          R`$\Res(g,a)$ is the coefficient $c_{-1}$ of $\frac1{z-a}$ in the Laurent series near $a$. **Residue theorem:** $\oint_\gamma g=2\pi i\sum\Res(g,a_k)$ over the singularities inside $\gamma$.`,
          R`Simple pole: $\Res=\lim(z-a)g(z)$, and $\Res\left(\frac pq,a\right)=\frac{p(a)}{q'(a)}$ if $q$ has a simple zero. Order $m$: $\frac1{(m-1)!}\left[(z-a)^mg\right]^{(m-1)}(a)$.`,
          R`**Jordan's lemma:** for $k>0$ and $h\to0$ uniformly on large upper semicircles, $\int_{C_R}h(z)e^{ikz}dz\to0$.`,
          R`**Argument principle:** $\frac1{2\pi i}\oint\frac{g'}g=$ zeros $-$ poles inside, with multiplicity.`,
          R`**Rouche:** if $|g-h|<|g|$ on $\gamma$, then $g$ and $h$ have the same number of zeros inside.`,
        ],
        approach: [
          R`$\int_0^{2\pi}F(\cos\theta,\sin\theta)d\theta$: put $z=e^{i\theta}$, $\cos\theta=\frac{z+1/z}2$, $d\theta=\frac{dz}{iz}$.`,
          R`$\int_{-\infty}^\infty$ of a rational function with decay at least $\frac1{x^2}$: upper semicircle.`,
          R`With $\cos kx$ or $\sin kx$: replace by $e^{ikz}$, use the upper half-plane for $k>0$, take the real or imaginary part at the end.`,
          R`$x^n$ symmetry or $x^s$: use a sector, or a keyhole around the branch cut.`,
          R`Counting zeros: on the circle, find the one term that beats the sum of all the others.`,
        ],
        ex: [
          {
            q: R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{dx}{x^2+4}$ by residues.`,
            s: [R`Close in the upper half-plane. The arc contributes at most $\frac{\pi R}{R^2-4}\to0$.`, R`Only $z=2i$ is inside, with residue $\frac1{2z}\big|_{2i}=\frac1{4i}$.`, R`$2\pi i\cdot\frac1{4i}=\frac\pi2$.`],
            a: R`$\frac\pi2$`,
            fig: fig.draw(260, 150, [fig.P.line(32, 125, 228, 125, { c: 1 }), fig.P.arc(130, 125, 98, 0, 180, { c: 1 }), fig.P.head(76, 125, 92, 125, { c: 1 }), fig.P.head(130, 27, 122, 27.3, { c: 1 }), fig.P.dot(130, 78, "2i", { c: 2, dx: 14, dy: 0 }), fig.P.text(32, 138, "−R", { size: 12 }), fig.P.text(228, 138, "R", { size: 12 })], "Upper semicircle contour around 2i"),
          },
          {
            q: R`How many zeros has $z^5+4z+1$ in $|z|<1$?`,
            s: [R`On $|z|=1$: $|4z|=4$, and $|z^5+1|\le2<4$.`, R`By Rouche, the number of zeros is that of $4z$.`],
            a: R`$1$`,
          },
        ],
        traps: [
          R`Don't put $\cos z$ in the upper half-plane: $|\cos z|$ grows like $\frac12e^{\operatorname{Im}z}$. Use $e^{iz}$.`,
          R`Check which roots are inside. For $\frac1{a+b\cos\theta}$ exactly one of the two is in $|z|<1$.`,
          R`Rouche needs a **strict** inequality at every point of the contour.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(-4, 4); let b; do b = r.int(-5, 5); while (b === a); const p = r.nz(-4, 4), q = r.int(-6, 6), N = -p * b - q, D = (a - b) ** 2; if (N === 0) return { q: R`Find $\Res\left(\dfrac{1}{(${zm(a, 0)})(${zm(b, 0)})},\,${a}\right)$.`, a: f.fr(1, a - b), why: [R`Simple pole: multiply by $${zm(a, 0)}$ and set $z=${a}$.`, R`$\frac1{${a}-${f.par(b)}}=${f.frac(1, a - b)}$.`] };
          const w = circ((z) => div(add(sc(p, z), [q, 0]), mul(pw(sub(z, [a, 0]), 2), sub(z, [b, 0]))), [a, 0], Math.abs(a - b) / 2);
          return {
            q: R`Find the residue of $\dfrac{${f.lc([p, q], ["z", ""])}}{${a === 0 ? "z" : "(" + zm(a, 0) + ")"}^2\,(${zm(b, 0)})}$ at $z=${a}$.`, a: f.fr(N, D), v: w[1] / (2 * PI),
            hint: R`It is a double pole: multiply by $(z-a)^2$ and differentiate once.`,
            why: [R`Let $h(z)=\frac{${f.lc([p, q], ["z", ""])}}{${zm(b, 0)}}$. For a double pole the residue is $h'(${a})$.`, R`$h'(z)=\frac{${p === 1 ? "" : p === -1 ? "-" : p}(${zm(b, 0)})-(${f.lc([p, q], ["z", ""])})}{(${zm(b, 0)})^2}=\frac{${N}}{(${zm(b, 0)})^2}$.`, R`At $z=${a}$: $\frac{${N}}{${D}}=${f.frac(N, D)}$. Just evaluating $h(${a})$ would give the $\frac1{(z-a)^2}$ coefficient instead.`],
          };
        },
        (r) => {
          const n = r.int(0, 4), k = r.pick([-3, -2, -1, 1, 2, 3]), N = k ** (n + 1), D = f.fact(n + 1);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\oint_{|z|=1}${n === 0 ? "" : n === 1 ? "z" : "z^{" + n + "}"}\,e^{${k}/z}\,dz$ (counterclockwise).`, a: pii(N, D), v: same(pii(N, D), circ((z) => mul(pw(z, n), exp(div([k, 0], z))), [0, 0], 1)),
            hint: R`$0$ is an essential singularity, so the derivative formulas for poles don't apply. Use the series.`,
            why: [R`$e^{${k}/z}=\sum_{j\ge0}\frac{${f.par(k)}^j}{j!\,z^j}$.`, R`${n === 0 ? "The" : R`After multiplying by $${n === 1 ? "z" : "z^{" + n + "}"}$, the`} $\frac1z$ term is the one with $j=${n + 1}$: $\frac{${f.par(k)}^{${n + 1}}}{${n + 1}!}=${f.frac(N, D)}$.`, R`Multiply the residue by $2\pi i$: $${piT(N, D)}$.`],
          };
        },
        (r) => {
          const [a, b, s] = r.pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [13, 5, 12], [2, 1, 0], [3, 1, 0], [3, 2, 0], [4, 1, 0], [10, 6, 8], [17, 8, 15], [4, 3, 0]]), D = a * a - b * b, sn = r.bool() ? "\\sin" : "\\cos", g = (t) => 1 / (a + b * (sn === "\\sin" ? Math.sin(t) : Math.cos(t)));
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^{2\pi}\frac{d\theta}{${a}+${f.co(b)}${sn}\theta}$.`, a: s ? f.fr(2, s) === "1" ? "pi" : f.fr(2, s) + "*pi" : ((x) => { const [p, q] = f.fr(2, x[0]).split("/"); return (p === "1" ? "" : p) + "pi/" + (q ? "(" + q + "*sqrt(" + x[1] + "))" : "sqrt(" + x[1] + ")"); })(f.sq(D)), v: num.int(g, 0, 2 * PI),
            hint: R`$z=e^{i\theta}$, $d\theta=\frac{dz}{iz}$.`,
            why: [sn === "\\cos" ? R`With $z=e^{i\theta}$ the integral is $\oint_{|z|=1}\frac{2\,dz}{i(${b === 1 ? "" : b}z^2+${2 * a}z+${b})}$.` : R`Shifting $\theta$ by $\frac\pi2$ turns $\sin$ into $\cos$ without changing the integral over a period. With $z=e^{i\theta}$ it is $\oint_{|z|=1}\frac{2\,dz}{i(${b === 1 ? "" : b}z^2+${2 * a}z+${b})}$.`, R`The roots are $${b === 1 ? `-${a}\\pm${f.root(D)}` : `\\frac{-${a}\\pm${f.root(D)}}{${b}}`}$. Their product is $1$, so only the one with $+$, $z_+$, is inside.`, R`The residue there is $\frac2{i(${2 * b}z_++${2 * a})}=\frac2{i\cdot2${s ? R`\cdot${s}` : f.root(D)}}$.`, R`Multiplying by $2\pi i$ gives $\frac{2\pi}{${f.root(D)}}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), g = (x) => 1 / ((x * x + a * a) * (x * x + b * b)), D = a * b * (a + b), h = (t) => { const x = Math.tan(t); return g(x) * (1 + x * x); };
          const s = f.fr(1, D);
          return {
            lv: 2, q: a === b ? R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{dx}{(x^2+${a * a})^2}$.` : R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{dx}{(x^2+${a * a})(x^2+${b * b})}$.`, a: "pi/" + D, v: num.int(h, -PI / 2, PI / 2, 4000),
            hint: R`Close in the upper half-plane. Which poles are inside?`,
            why: a === b ? [R`The integrand is $O(|z|^{-4})$, so the arc vanishes. The only pole above the axis is the double pole $${ct(0, a)}$.`, R`$\Res=\frac d{dz}\frac1{(z+${ct(0, a)})^2}\Big|_{${ct(0, a)}}=\frac{-2}{(${2 * a}i)^3}=\frac1{${4 * a ** 3}i}$.`, R`$2\pi i\cdot\frac1{${4 * a ** 3}i}=\frac\pi{${D}}$.`]
              : [R`The integrand is $O(|z|^{-4})$, so the arc vanishes. The poles above the axis are $${ct(0, a)}$ and $${ct(0, b)}$, both simple.`, R`Residues: $\frac1{${2 * a}i(${b * b}-${a * a})}$ and $\frac1{${2 * b}i(${a * a}-${b * b})}$.`, R`$2\pi i$ times their sum is $\frac\pi{${b * b - a * a}}\left(\frac1{${a}}-\frac1{${b}}\right)=\frac\pi{${D}}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), a = r.int(1, 4), s = r.bool();
          const g = s ? (x) => (-Math.sin(k * x) * 2 * x * (x * x - 3 * a * a)) / (x * x + a * a) ** 3 / (k * k) : (x) => (-Math.cos(k * x) * (6 * x * x - 2 * a * a)) / (x * x + a * a) ** 3 / (k * k);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{${s ? "x\\sin" : "\\cos"}(${f.co(k)}x)}{x^2+${a * a}}\,dx$.`, a: "pi*e^(-" + k * a + ")" + (s || a === 1 ? "" : "/" + a), v: num.int(g, -3000, 3000, 120000),
            hint: R`Integrate $\frac{${s ? "z" : ""}e^{${f.co(k)}iz}}{z^2+${a * a}}$ over a large upper semicircle.`,
            why: [R`Use $g(z)=\frac{${s ? "z\\," : ""}e^{${f.co(k)}iz}}{z^2+${a * a}}$. On the upper half-plane $|e^{${f.co(k)}iz}|\le1$, and the arc vanishes by ${s ? "Jordan's lemma (the plain ML bound is not enough, as $|g|$ is only about $\\frac1R$)" : "the ML bound"}.`, R`The pole inside is $${ct(0, a)}$, with residue $${s ? R`\frac{${ct(0, a)}\,e^{-${k * a}}}{${2 * a}i}=\frac{e^{-${k * a}}}2` : R`\frac{e^{-${k * a}}}{${2 * a}i}`}$.`, s ? R`So $\int\frac{xe^{${f.co(k)}ix}}{x^2+${a * a}}dx=\pi ie^{-${k * a}}$, and the imaginary part is $\pi e^{-${k * a}}$.` : R`So $\int\frac{e^{${f.co(k)}ix}}{x^2+${a * a}}dx=${a === 1 ? "" : R`\frac1{${a}}`}\pi e^{-${k * a}}$, which is already real.`],
          };
        },
        (r) => {
          const n = r.int(3, 9), c = r.int(1, 5), P = fig.P, A = 360 / n, ca = Math.cos((A * PI) / 180), sa = Math.sin((A * PI) / 180);
          const ox = A > 90 ? 130 : 30;
          return {
            lv: 3, q: R`Evaluate $\displaystyle\int_0^\infty\frac{${c === 1 ? "" : c + "\\,"}dx}{1+x^{${n}}}$. Leave a sine in your answer.`, a: `${c === 1 ? "" : c + "*"}pi/(${n}*sin(pi/${n}))`, form: "any", v: c * num.int((x) => (1 + Math.pow(x, n - 2)) / (1 + Math.pow(x, n)), 0, 1),
            whyfig: fig.draw(260, 170, [P.line(ox, 150, ox + 112, 150, { c: 1 }), P.head(ox + 50, 150, ox + 64, 150, { c: 1 }), P.arc(ox, 150, 112, 0, A, { c: 1 }), P.line(ox, 150, ox + 112 * ca, 150 - 112 * sa, { c: 1 }), P.head(ox + 70 * ca, 150 - 70 * sa, ox + 54 * ca, 150 - 54 * sa, { c: 1 }), P.dot(ox + 60 * Math.cos(PI / n), 150 - 60 * Math.sin(PI / n), "", { c: 2 }), P.text(ox + 60 * Math.cos(PI / n) + 24, 150 - 60 * Math.sin(PI / n) + 2, "e^{iπ/" + n + "}", { size: 13 }), P.text(ox + 112, 162, "R", { size: 12 })], "Sector contour enclosing one pole"),
            hint: R`Use the sector $0\le\arg z\le\frac{2\pi}{${n}}$: $z^{${n}}$ takes the same values on both edges.`,
            why: [R`Let $I=\int_0^\infty\frac{dx}{1+x^{${n}}}$. On the edge $z=te^{2\pi i/${n}}$ we have $z^{${n}}=t^{${n}}$, so the return edge gives $-e^{2\pi i/${n}}I$. The arc vanishes because its integrand decays like $R^{-${n}}$ over length of order $R$.`, R`Only the pole $p=e^{i\pi/${n}}$ is inside, with residue $\frac1{${n}p^{${n - 1}}}=-\frac p{${n}}$, as $p^{${n}}=-1$.`, R`$(1-e^{2\pi i/${n}})I=-\frac{2\pi i}{${n}}e^{i\pi/${n}}$. Divide by $-2i\,e^{i\pi/${n}}\sin\frac\pi{${n}}=1-e^{2\pi i/${n}}$ to get $I=\frac{\pi}{${n}\sin(\pi/${n})}$${c === 1 ? "." : R`, then multiply by $${c}$.`}`],
          };
        },
        (r) => {
          let n, k, a, b; do { n = r.int(4, 8); k = r.int(1, n - 1); a = r.nz(-12, 12); b = r.nz(-4, 4); } while (!(Math.abs(a) > 1 + Math.abs(b) && 2 ** n > Math.abs(a) * 2 ** k + Math.abs(b)));
          const g = (z) => add(add(pw(z, n), sc(a, pw(z, k))), [b, 0]), D = wind(g, [0, 0], 1), E = wind(g, [0, 0], 2);
          return {
            lv: 2, q: R`Let $p(z)=z^{${n}}${f.sg(a)}${k === 1 ? "z" : "z^{" + k + "}"}${f.sg(b)}$. How many zeros has $p$ in $|z|<1$, and how many in $1<|z|<2$?`, a: [k, n - k], labels: ["|z|<1", "1<|z|<2"], v: [D, E - D],
            hint: R`On each circle find a term larger than the sum of the sizes of the others.`,
            why: [R`On $|z|=1$: $|${a}${k === 1 ? "z" : "z^{" + k + "}"}|=${Math.abs(a)}$ and $|z^{${n}}${f.sg(b)}|\le${1 + Math.abs(b)}<${Math.abs(a)}$. So $p$ has as many zeros in $|z|<1$ as $${k === 1 ? "z" : "z^{" + k + "}"}$: $${k}$.`, R`On $|z|=2$: $|z^{${n}}|=${2 ** n}$, and the rest is at most $${Math.abs(a) * 2 ** k}+${Math.abs(b)}<${2 ** n}$. So all $${n}$ zeros lie in $|z|<2$.`, R`No zeros are on $|z|=1$ because the inequality is strict, so the annulus has $${n}-${k}=${n - k}$.`],
          };
        },
        {
          lv: 2, q: R`To find $\displaystyle\int_{-\infty}^\infty\frac{\cos x}{x^2+1}dx$, why do we integrate $\frac{e^{iz}}{z^2+1}$ and not $\frac{\cos z}{z^2+1}$ over the upper semicircle?`, hint: R`Put $z=iR$ into $\cos z$.`,
          mc: [R`$|\cos z|$ grows like $\frac12e^{\operatorname{Im}z}$, so the arc integral of $\frac{\cos z}{z^2+1}$ does not tend to $0$`, R`$\cos z$ is not analytic in the upper half-plane`, R`$\frac{\cos z}{z^2+1}$ has no pole at $z=i$`, R`$\int\frac{\cos x}{x^2+1}dx$ is not absolutely convergent`],
          why: [R`$\cos(iR)=\cosh R$, which overwhelms $\frac1{R^2}$. By contrast $|e^{iz}|=e^{-\operatorname{Im}z}\le1$ above the axis.`, R`$\cos z$ is entire, $\frac{\cos z}{z^2+1}$ does have a pole at $i$ with residue $\frac{\cosh1}{2i}$, and the real integral converges absolutely by comparison with $\frac1{x^2+1}$.`, R`Using $\cos z$ blindly would give $\pi\cosh1$, larger than $\int\frac{dx}{x^2+1}=\pi$, which is impossible. The right value is $\frac\pi e$.`],
        },
        {
          lv: 3, q: R`$g,h$ are analytic on and inside a simple closed $\gamma$ with $|g-h|<|g|$ on $\gamma$. Order the proof that they have equally many zeros inside.`, hint: R`Look at the curve traced by $\frac hg$.`,
          order: [R`On $\gamma$, $|g|>|g-h|\ge0$ shows $g\ne0$. Also $h\ne0$, since $h=0$ would give $|g|<|g|$`, R`So $F=\frac hg$ is analytic and nonzero near $\gamma$, and $|F-1|=\frac{|h-g|}{|g|}<1$ on $\gamma$`, R`The curve $F\circ\gamma$ stays in the disc $|w-1|<1$, which does not contain $0$, so its winding number about $0$ is $0$`, R`That winding number is $\frac1{2\pi i}\oint_\gamma\frac{F'}F\,dz$, and $\frac{F'}F=\frac{h'}h-\frac{g'}g$`, R`By the argument principle it equals the number of zeros of $h$ minus the number of zeros of $g$, so these agree`],
          why: [R`Dividing by $g$ requires knowing it has no zeros on $\gamma$, so that is first.`, R`The estimate $|F-1|<1$ is the hypothesis divided by $|g|$, and it traps the image curve in a disc missing $0$.`, R`The last two steps translate winding number into a count of zeros.`],
        },
        {
          lv: 3, q: R`Let $\lambda>1$. Prove that $ze^{\lambda-z}=1$ has exactly one solution with $|z|\le1$, and that it is real and positive.`, hint: R`Compare $ze^{\lambda-z}$ with $1$ on $|z|=1$. Then use the intermediate value theorem.`,
          proof: {
            model: [R`Let $g(z)=ze^{\lambda-z}$ and $h(z)=ze^{\lambda-z}-1$, both entire. On $|z|=1$: $|g(z)|=e^{\lambda-\operatorname{Re}z}\ge e^{\lambda-1}>1=|g(z)-h(z)|$.`, R`So $h\ne0$ on $|z|=1$, and by Rouche $h$ and $g$ have the same number of zeros in $|z|<1$.`, R`$g$ vanishes only at $z=0$, with multiplicity $1$. So $h$ has exactly one zero in $|z|\le1$.`, R`On the real interval $[0,1]$, $h$ is real and continuous with $h(0)=-1<0$ and $h(1)=e^{\lambda-1}-1>0$. So $h$ has a zero in $(0,1)$, and by uniqueness it is the one found above. It is real and positive.`],
            rubric: [R`Correct strict estimate on $|z|=1$ using $\operatorname{Re}z\le1$`, R`Applies Rouche to the right pair of functions`, R`Counts the zeros of $ze^{\lambda-z}$ with multiplicity`, R`Uses the IVT plus uniqueness to show the root is real`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    conformal: {
      guide: {
        ideas: [
          R`An analytic $g$ with $g'(a)\ne0$ preserves angles at $a$ (rotates by $\arg g'(a)$, scales by $|g'(a)|$). At a zero of $g'$ of order $m-1$, angles are multiplied by $m$.`,
          R`**Mobius maps** $T(z)=\frac{az+b}{cz+d}$, $ad-bc\ne0$: bijections of $\C\cup\{\infty\}$ that send circles and lines to circles and lines. Three points and their images determine $T$.`,
          R`$\frac{z-z_0}{z-\bar z_0}$ maps the upper half-plane onto $\mathbb D$ with $z_0\mapsto0$. The automorphisms of $\mathbb D$ are $e^{i\theta}\frac{z-a}{1-\bar az}$, $|a|<1$.`,
          R`**Riemann mapping theorem:** every simply connected domain $D\subsetneq\C$, $D\ne\varnothing$, maps conformally onto $\mathbb D$. The plane itself does not.`,
          R`If $u$ is harmonic and $g$ analytic then $u\circ g$ is harmonic. So boundary value problems can be moved to a simpler domain.`,
        ],
        approach: [
          R`To find the image of a circle or line, map three of its points. If one goes to $\infty$, the image is a line.`,
          R`To find the image of a region, map the boundary, then test one interior point.`,
          R`Building blocks: sector $\xrightarrow{z^k}$ half-plane, strip $\xrightarrow{e^z}$ half-plane or sector, half-plane $\xrightarrow{\text{Mobius}}$ disc. Compose them.`,
          R`For maps $\mathbb D\to\mathbb D$, move the interesting point to $0$ with a disc automorphism and apply the Schwarz lemma.`,
        ],
        ex: {
          q: R`Map the quarter plane $x>0,\ y>0$ conformally onto the unit disc.`,
          s: [R`$w=z^2$ doubles angles, so it sends the quarter plane one-to-one onto the upper half-plane.`, R`$\frac{w-i}{w+i}$ sends the upper half-plane onto $\mathbb D$.`, R`Compose.`],
          a: R`$z\mapsto\frac{z^2-i}{z^2+i}$`,
          fig: fig.draw(330, 110, [`<rect x="14" y="12" width="76" height="76" class="s k1 a1"/>`, fig.P.arrow(100, 52, 126, 52, { label: "z²", size: 13 }), `<rect x="134" y="22" width="84" height="52" class="s k1 a1"/>`, fig.P.arrow(226, 52, 252, 52, {}), fig.P.circle(292, 52, 34, { c: 1, fill: true }), fig.P.text(52, 100, "quarter plane", { size: 11 }), fig.P.text(176, 88, "half-plane", { size: 11 }), fig.P.text(292, 100, "disc", { size: 11 })], "Quarter plane to half-plane to disc"),
        },
        traps: [
          R`$g'\ne0$ does not make $g$ one-to-one: $z^3$ on the upper half-plane has $g'\ne0$ but takes some values twice. Check injectivity separately.`,
          R`A Mobius map may send the inside of a circle to the **outside** of its image. Test a point.`,
          R`Angle-preserving at the boundary is not required. $z^2$ opens the corner at $0$.`,
        ],
        fig: fig.plot({ x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, w: 240, nonum: true, noaxes: true, par: [ring(0, 0, 1, 1)].concat([0.5, 1, 2].map((y) => ring(y / (1 + y), 0, 1 / (1 + y), 2)), [-1.5, -0.6, 0.6, 1.5].map((x) => ({ x: (t) => { const Y = Math.exp(t); return (x * x + Y * Y - 1) / (x * x + (Y + 1) ** 2); }, y: (t) => { const Y = Math.exp(t); return (-2 * x) / (x * x + (Y + 1) ** 2); }, t: [-5, 5], c: 3 }))), alt: "Image of a grid in the upper half-plane under the Cayley map" }),
        figcap: R`Horizontal (orange) and vertical (green) lines of the upper half-plane after $\frac{z-i}{z+i}$. They still cross at right angles.`,
      },
      qs: [
        (r) => {
          const k = r.pick([0, 1, 2]), p = r.int(1, 7), q = r.nz(-6, 6);
          return {
            q: R`At which points is $g(z)=${[R`z^3-${3 * p * p}z${f.sg(q)}`, R`z+\frac{${p * p}}z`, R`z^3${f.sg(3 * p)}z^2${f.sg(q)}`][k]}$ analytic but **not** conformal?`, set: [[p, -p], [p, -p], [0, -2 * p]][k], v: [[p, -p], [p, -p], [0, -2 * p]][k].every((c) => Math.abs(num.d([(x) => x ** 3 - 3 * p * p * x, (x) => x + (p * p) / x, (x) => x ** 3 + 3 * p * x * x][k], c)) < 1e-5),
            why: [R`An analytic function is conformal exactly where its derivative is nonzero.`, [R`$g'(z)=3z^2-${3 * p * p}=3(z-${p})(z+${p})$.`, R`$g'(z)=1-\frac{${p * p}}{z^2}$, which is $0$ when $z^2=${p * p}$. ($z=0$ is a pole, so $g$ is not analytic there.)`, R`$g'(z)=3z^2+${6 * p}z=3z(z+${2 * p})$.`][k], R`So the points are $${[`\\pm${p}`, `\\pm${p}`, `0,\\ -${2 * p}`][k]}$, where angles are doubled.`],
          };
        },
        (r) => {
          const [a, b, c, d] = r.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 4), N = (d - a) * (c - b), D = (d - b) * (c - a);
          const M = (x) => { const k = (c - b) / (c - a); return (k * (x - a)) / (x - b); };
          return {
            q: R`$T$ is the Mobius map with $T(${a})=0$, $T(${b})=\infty$, $T(${c})=1$. Find $T(${d})$.`, a: f.fr(N, D), v: Math.abs(M(a)) < 1e-12 && Math.abs(M(c) - 1) < 1e-12 && Math.abs(M(d) - N / D) < 1e-9,
            why: [R`The zero at $${a}$ and pole at $${b}$ give $T(z)=k\,\frac{${zm(a, 0)}}{${zm(b, 0)}}$.`, R`$T(${c})=1$ gives $k=${f.frac(c - b, c - a)}$.`, R`$T(${d})=${f.frac(c - b, c - a)}\cdot${(d - a) / (d - b) < 0 ? R`\left(${f.frac(d - a, d - b)}\right)` : f.frac(d - a, d - b)}=${f.frac(N, D)}$. This is the cross-ratio of the four points.`],
          };
        },
        (r) => {
          const p = r.int(-4, 4); let q; do q = r.int(-4, 4); while (q === p); const k = r.pick([2, 3, -1, -2, 4]);
          let A = p - k * q, B = p * q * (k - 1), C = 1 - k, D = k * p - q; const g = [A, B, C, D].reduce((x, y) => f.gcd(x, y), 0), s = C < 0 ? -1 : 1;[A, B, C, D] = [A, B, C, D].map((x) => (s * x) / g + 0);
          return {
            q: R`Find the fixed points of $T(z)=\dfrac{${f.lc([A, B], ["z", ""])}}{${f.lc([C, D], ["z", ""])}}$.`, set: [p, q], v: [p, q].every((x) => Math.abs(A * x + B - x * (C * x + D)) < 1e-9) && A * D - B * C !== 0,
            why: [R`$T(z)=z$ means $${f.lc([A, B], ["z", ""])}=${f.lc([C, D - 0], ["z^2", "z"])}$, i.e. $${f.poly([C, D - A, -B], "z")}=0$.`, R`This factors as $${C === 1 ? "" : C}(${zm(p, 0)})(${zm(q, 0)})=0$.`, R`So the fixed points are $${p}$ and $${q}$. $\infty$ is not fixed, since $T(\infty)=${f.frac(A, C)}$.`],
          };
        },
        (r) => {
          const line = r.bool(), P = (z) => div([1, 0], z); let a, rr, cn, cd, rd, rn;
          if (line) { a = r.nz(-6, 6); cn = 1; cd = 2 * a; rn = 1; rd = 2 * Math.abs(a); } else { do { a = r.nz(-5, 5); rr = r.int(1, 5); } while (Math.abs(a) === rr); cn = a; cd = a * a - rr * rr; rn = rr; rd = Math.abs(cd); }
          const pt = (line ? [[a, 0], [a, 1], [a, -2]] : [[a + rr, 0], [a, rr], [a - rr, 0]]).map(P), x1 = pt[0], x2 = pt[1], x3 = pt[2];
          const dd = 2 * (x1[0] * (x2[1] - x3[1]) + x2[0] * (x3[1] - x1[1]) + x3[0] * (x1[1] - x2[1])), n2 = (z) => z[0] * z[0] + z[1] * z[1], ux = (n2(x1) * (x2[1] - x3[1]) + n2(x2) * (x3[1] - x1[1]) + n2(x3) * (x1[1] - x2[1])) / dd, uy = (n2(x1) * (x3[0] - x2[0]) + n2(x2) * (x1[0] - x3[0]) + n2(x3) * (x2[0] - x1[0])) / dd;
          return {
            lv: 2, q: R`Find the centre $c$ and radius $\rho$ of the image of the ${line ? R`line $\operatorname{Re}z=${a}$` : R`circle $|${zm(a, 0)}|=${rr}$`} under $w=\dfrac1z$.`, a: [f.fr(cn, cd), f.fr(rn, rd)], labels: ["c", "\\rho"], v: [Math.abs(uy) < 1e-9 ? ux : NaN, Math.hypot(x1[0] - ux, x1[1] - uy)],
            hint: R`The image is symmetric about the real axis. Map the two points where the original meets the real axis${line ? R` (one is $\infty$)` : ""}.`,
            why: line ? [R`Lines go to circles or lines. This one misses $0$, so the image is bounded: a circle.`, R`It meets the extended real axis at $${a}$ and $\infty$, which map to $${f.frac(1, a)}$ and $0$. By symmetry these are ends of a diameter.`, R`So $c=${f.frac(1, 2 * a)}$ and $\rho=${f.frac(1, 2 * Math.abs(a))}$.`]
              : [R`$0$ is not on the circle, so the image is a circle, symmetric about the real axis.`, R`The real points $${a + rr}$ and $${a - rr}$ map to $${f.frac(1, a + rr)}$ and $${f.frac(1, a - rr)}$, the ends of a diameter.`, R`So $c=${f.frac(cn, cd)}$ and $\rho=${f.frac(rn, rd)}$. The centre is not $\frac1{${a}}$: Mobius maps don't send centres to centres.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.int(1, 6), z = ct(a, b), zb = ct(a, -b);
          return {
            lv: 2, q: R`Which map sends the upper half-plane $\{\operatorname{Im}z>0\}$ one-to-one onto the unit disc with $${z}\mapsto0$?`, mc: [R`$\dfrac{z-(${z})}{z-(${zb})}$`, R`$\dfrac{z-(${zb})}{z-(${z})}$`, R`$\dfrac{z-(${z})}{1-(${zb})z}$`, R`$\dfrac{z-(${z})}{z+(${z})}$`],
            hint: R`On the real axis the map must have modulus $1$, and its pole must be in the lower half-plane.`,
            why: [R`For real $x$, $|x-(${z})|=|x-(${zb})|$, so the real axis goes to the unit circle, and $${z}$ goes to $0$, inside. The pole $${zb}$ is below the axis.`, R`The reciprocal has its pole at $${z}$, so it maps the upper half-plane to the **outside** of the disc.`, R`$\frac{z-a}{1-\bar az}$ is the disc-to-disc formula. It doesn't send the real axis to the circle.`, R`$\frac{z-(${z})}{z+(${z})}$ has modulus $1$ on the line of points equidistant from $\pm(${z})$, which is not the real axis.`],
          };
        },
        (r) => {
          const k = r.int(2, 8), al = r.int(0, 1);
          return {
            lv: 2, q: al ? R`Which map sends the strip $0<\operatorname{Im}z<\frac\pi{${k}}$ conformally onto the unit disc?` : R`Which map sends the sector $0<\arg z<\frac\pi{${k}}$ conformally onto the unit disc?`,
            mc: al ? [R`$\dfrac{e^{${k}z}-i}{e^{${k}z}+i}$`, R`$\dfrac{e^{z}-i}{e^{z}+i}$`, R`$\dfrac{z^{${k}}-i}{z^{${k}}+i}$`, R`$\dfrac{e^{${2 * k}z}-i}{e^{${2 * k}z}+i}$`] : [R`$\dfrac{z^{${k}}-i}{z^{${k}}+i}$`, R`$\dfrac{z^{${2 * k}}-i}{z^{${2 * k}}+i}$`, R`$\dfrac{z^{1/${k}}-i}{z^{1/${k}}+i}$`, R`$\dfrac{e^{${k}z}-i}{e^{${k}z}+i}$`],
            hint: R`First reach the upper half-plane bijectively. Track what happens to $\operatorname{Im}z$ or $\arg z$.`,
            why: al ? [R`$e^{${k}z}$ has argument $${k}\operatorname{Im}z\in(0,\pi)$ and any positive modulus, so the strip maps one-to-one onto the upper half-plane. Then $\frac{w-i}{w+i}$ gives the disc.`, R`$e^z$ reaches only the sector $0<\arg w<\frac\pi{${k}}$, so its image is just part of the disc. $e^{${2 * k}z}$ sweeps arguments $(0,2\pi)$, leaving the half-plane and hitting the pole at $-i$.`, R`Powers open sectors, not strips.`]
              : [R`$z^{${k}}$ multiplies arguments by $${k}$, so the sector maps one-to-one onto the upper half-plane. Then $\frac{w-i}{w+i}$ gives the disc.`, R`$z^{${2 * k}}$ opens the sector to a slit plane, which includes the pole $-i$. $z^{1/${k}}$ makes the sector narrower, so only part of the disc is covered.`, R`Exponentials flatten strips, not sectors.`],
          };
        },
        (r) => {
          const D = r.int(3, 7), p = r.int(1, D - 1), n = D * D - p * p, t = r.bool(), q = r.int(1, D - 1);
          const ph = (x) => (x - p / D) / (1 - (p / D) * x);
          if (t || q === p) return {
            lv: 3, q: R`$g:\mathbb D\to\mathbb D$ is analytic with $g\left(${f.frac(p, D)}\right)=0$. What is the largest possible value of $\left|g'\left(${f.frac(p, D)}\right)\right|$?`, a: f.fr(D * D, n), v: num.d(ph, p / D, 1e-4),
            hint: R`Compose with the disc automorphism that moves $${f.frac(p, D)}$ to $0$, then use the Schwarz lemma.`,
            why: [R`Let $a=${f.frac(p, D)}$ and $\phi(z)=\frac{z-a}{1-az}$. Then $h=g\circ\phi^{-1}$ maps $\mathbb D$ to $\mathbb D$ with $h(0)=0$, so $|h'(0)|\le1$.`, R`$g=h\circ\phi$, so $|g'(a)|=|h'(0)||\phi'(a)|\le\phi'(a)=\frac1{1-a^2}$.`, R`That is $${f.frac(D * D, n)}$, attained by $g=\phi$. The bound $1$ holds only when $a=0$.`],
          };
          const N = Math.abs(q * D - p * D), M = D * D - p * q;
          return {
            lv: 3, q: R`$g:\mathbb D\to\mathbb D$ is analytic with $g\left(${f.frac(p, D)}\right)=0$. What is the largest possible value of $\left|g\left(${f.frac(q, D)}\right)\right|$?`, a: f.fr(N, M), v: Math.abs(ph(q / D)),
            hint: R`Compose with the disc automorphism that moves $${f.frac(p, D)}$ to $0$, then use the Schwarz lemma.`,
            why: [R`Let $a=${f.frac(p, D)}$ and $\phi(z)=\frac{z-a}{1-az}$. Then $h=g\circ\phi^{-1}$ maps $\mathbb D$ to $\mathbb D$ and fixes $0$, so $|h(w)|\le|w|$.`, R`With $w=\phi(z)$: $|g(z)|\le|\phi(z)|$.`, R`$\left|\phi\left(${f.frac(q, D)}\right)\right|=\frac{|${f.frac(q, D)}-${f.frac(p, D)}|}{1-${f.frac(p, D)}\cdot${f.frac(q, D)}}=${f.frac(N, M)}$, attained by $g=\phi$.`],
          };
        },
        (r) => {
          const A = r.int(0, 10) * 10; let B; do B = r.int(0, 10) * 10; while (A === B); const [x, y, n, d, l] = r.pick([[1, 1, 1, 4, "(1,1)"], [-1, 1, 3, 4, "(-1,1)"], [Math.sqrt(3), 1, 1, 6, "(\\sqrt3,1)"], [-1, Math.sqrt(3), 2, 3, "(-1,\\sqrt3)"], [1, Math.sqrt(3), 1, 3, "(1,\\sqrt3)"], [0, 3, 1, 2, "(0,3)"]]), N = B * (d - n) + A * n;
          const u = num.int((t) => { const s = x + y * Math.tan(t); return (s > 0 ? B : A) / PI; }, -PI / 2, PI / 2, 200000);
          return {
            lv: 2, q: R`$u$ is bounded and harmonic in the upper half-plane, with boundary values $${B}$ for $x>0$ and $${A}$ for $x<0$ on the real axis. Find $u$ at $${l}$.`, a: f.fr(N, d), v: Math.abs(u - N / d) < 0.01,
            hint: R`$\arg z=\operatorname{Im}\operatorname{Log}z$ is harmonic and constant on each half of the axis.`,
            why: [R`$\theta=\arg z\in(0,\pi)$ is harmonic, equal to $0$ on $x>0$ and $\pi$ on $x<0$.`, R`So $u=${B}${f.sg(A - B)}\cdot\frac\theta\pi$ has the right boundary values, and the bounded solution is unique.`, R`At $${l}$, $\theta=${f.frac(n, d) === "1" ? "" : f.frac(n, d)}\pi$, so $u=${f.frac(N, d)}$.`],
          };
        },
        {
          lv: 3, q: R`Select the pairs for which a conformal bijection (analytic, one-to-one, onto) exists.`, hint: R`Use Liouville, the Riemann mapping theorem, and removable singularities.`,
          multi: [[R`$\mathbb D$ and the upper half-plane`, true], [R`$\mathbb D$ and $\C$`, false], [R`$\mathbb D$ and $\C\setminus(-\infty,0]$`, true], [R`$\C\setminus\{0\}$ and $\C$`, false], [R`$\{0<|z|<1\}$ and $\{1<|z|<2\}$`, false], [R`$\{0<\operatorname{Im}z<1\}$ and the upper half-plane`, true]],
          why: [R`The half-plane, the slit plane and the strip are simply connected and not all of $\C$, so each is equivalent to $\mathbb D$.`, R`A map $\C\to\mathbb D$ is bounded entire, hence constant.`, R`$\C\setminus\{0\}$ isn't simply connected and $\C$ is, so they aren't even homeomorphic.`, R`A map from the punctured disc to the bounded annulus is bounded, so it extends to $0$. The value at $0$ would lie in the closed annulus, by the open mapping theorem in the open one, and then it would be taken twice. Contradiction.`],
        },
        {
          lv: 2, q: R`Order the proof that every analytic bijection $g:\mathbb D\to\mathbb D$ has the form $e^{i\theta}\frac{z-a}{1-\bar az}$.`, hint: R`Reduce to a map fixing $0$ and use the Schwarz lemma in both directions.`,
          order: [R`Let $a=g^{-1}(0)$ and $\phi(z)=\frac{z-a}{1-\bar az}$, an automorphism of $\mathbb D$ with $\phi(a)=0$`, R`Set $h=g\circ\phi^{-1}$. It is an automorphism of $\mathbb D$ with $h(0)=0$`, R`The Schwarz lemma applied to $h$ and to $h^{-1}$ gives $|h(w)|\le|w|$ and $|w|\le|h(w)|$`, R`So $|h(w)|=|w|$ for all $w$, and the equality case of the lemma gives $h(w)=e^{i\theta}w$`, R`Hence $g(z)=h(\phi(z))=e^{i\theta}\frac{z-a}{1-\bar az}$`],
          why: [R`$a$ must be known to write down $\phi$, and $\phi$ to define $h$.`, R`The Schwarz lemma needs $h(0)=0$, which is why $g$ is composed with $\phi^{-1}$ first.`, R`Bijectivity is used to apply the lemma to $h^{-1}$ as well. One inequality alone would not pin $h$ down.`],
        },
        {
          lv: 3, q: R`Let $g:\mathbb D\to\mathbb D$ be analytic with two different fixed points in $\mathbb D$. Prove $g(z)=z$ for all $z$.`, hint: R`Move one fixed point to $0$.`,
          proof: {
            model: [R`Let $a\ne b$ be fixed points and $\phi(z)=\frac{z-a}{1-\bar az}$, a conformal automorphism of $\mathbb D$ with $\phi(a)=0$.`, R`Let $h=\phi\circ g\circ\phi^{-1}:\mathbb D\to\mathbb D$. Then $h(0)=\phi(g(a))=\phi(a)=0$. With $c=\phi(b)\ne0$, $h(c)=\phi(g(b))=\phi(b)=c$.`, R`So $h$ satisfies the hypotheses of the Schwarz lemma and $|h(c)|=|c|$ with $c\ne0$. Hence $h(w)=\lambda w$ with $|\lambda|=1$.`, R`$h(c)=c$ gives $\lambda=1$. So $h$ is the identity, and $g=\phi^{-1}\circ h\circ\phi$ is the identity too.`],
            rubric: [R`Conjugates by a disc automorphism to place a fixed point at $0$`, R`Checks the second fixed point stays nonzero`, R`Uses the equality case of the Schwarz lemma`, R`Determines $\lambda=1$ and undoes the conjugation`],
          },
        },
      ],
    },
  });
})();
