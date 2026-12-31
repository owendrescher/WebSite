/* Algebraic Number Theory */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const isSq = (n) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  const sqf = (n) => f.factor(Math.abs(n)).every((x) => x[1] === 1);
  const facTex = (n) => f.factor(n).map(([p, e]) => (e > 1 ? p + "^{" + e + "}" : p)).join(R`\cdot`);
  const phi = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (f.gcd(i, n) === 1) c++; return c; };
  const ordm = (a, n) => { if (n === 1) return 1; let k = 1, x = f.mod(a, n); while (x !== 1) { x = (x * a) % n; k++; } return k; };
  const pw = (a, k, p) => { let o = 1; a = f.mod(a, p); for (; k; k = Math.floor(k / 2)) { if (k % 2) o = (o * a) % p; a = (a * a) % p; } return o; };
  const leg = (a, p) => { const x = pw(a, (p - 1) / 2, p); return x === p - 1 ? -1 : x; };
  const DK = (d) => (f.mod(d, 4) === 1 ? d : 4 * d);
  /* Kronecker symbol (D/p) for a fundamental discriminant */
  const kr = (D, p) => (p === 2 ? (D % 2 === 0 ? 0 : f.mod(D, 8) === 1 ? 1 : -1) : leg(D, p));
  const krn = (D, n) => f.factor(n).reduce((s, [p, e]) => s * kr(D, p) ** e, 1);
  /* minimal polynomial of the generator of O_K, K = Q(sqrt d): x^2 - t x + n */
  const om = (d) => (f.mod(d, 4) === 1 ? [1, (1 - d) / 4] : [0, -d]);
  const rootsMod = (cs, p) => { const o = []; for (let x = 0; x < p; x++) if (f.mod(cs.reduce((s, c) => f.mod(s * x + c, p), 0), p) === 0) o.push(x); return o; };
  const forms = (D) => { const o = []; for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) { if ((b * b - D) % (4 * a)) continue; const c = (b * b - D) / (4 * a); if (c < a || (c === a && b < 0)) continue; if (f.gcd(f.gcd(a, b || a), c) === 1) o.push([a, b, c]); } return o; };
  const sq = (d) => R`\sqrt{${d}}`;
  const qn = (a, b, d) => (b === 0 ? String(a) : (a === 0 ? "" : a) + (a === 0 ? f.co(b) : f.sg(b).replace(/(\D)1$/, "$1")) + sq(d));
  const ratRoot = (cs) => { const c = Math.abs(cs[cs.length - 1]); for (let d = 1; d <= c; d++) if (c % d === 0 && (f.polyV(cs, d) === 0 || f.polyV(cs, -d) === 0)) return true; return c === 0; };
  const fund = (d) => { for (let b = 1; b < 40000; b++) for (const s of [-1, 1]) { const a2 = d * b * b + s; if (isSq(a2)) return [Math.round(Math.sqrt(a2)), b, s]; } };
  const lat = (w, h, nodes, edges, alt) => fig.draw(w, h, [
    ...edges.map(([a, b, l, q]) => { const A = nodes[a], B = nodes[b], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.min(0.4, 13 / Math.abs(dy || 99)); return P.line(A[0] + dx * t, A[1] + dy * t, B[0] - dx * t, B[1] - dy * t, { c: 1, w: 1.6, label: l, size: 12, ...(q || {}) }); }),
    ...Object.values(nodes).map((n) => P.text(n[0], n[1], n[2], { size: 14, ...(n[3] || {}) })),
  ], alt || "Lattice diagram");
  const SQF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23];

  MQ.add("ant", {
    /* ============================================================ */
    numfields: {
      guide: {
        ideas: [
          R`A **number field** $K$ of degree $n$ has exactly $n$ embeddings $\sigma_i:K\to\C$: $r_1$ real ones and $r_2$ conjugate pairs, with $n=r_1+2r_2$.`,
          R`$\operatorname{Tr}(\alpha)=\sum\sigma_i(\alpha)$ and $N(\alpha)=\prod\sigma_i(\alpha)$. They are the trace and determinant of multiplication by $\alpha$ on $K$.`,
          R`If $\alpha$ has minimal polynomial $x^m+c_{m-1}x^{m-1}+\dots+c_0$ and $[K:\Q(\alpha)]=s$, then $\operatorname{Tr}(\alpha)=-s\,c_{m-1}$ and $N(\alpha)=\left((-1)^mc_0\right)^s$.`,
          R`$\operatorname{disc}(\alpha_1,\dots,\alpha_n)=\det(\operatorname{Tr}(\alpha_i\alpha_j))=\det(\sigma_i(\alpha_j))^2$. It is nonzero exactly when the $\alpha_i$ are a $\Q$-basis. For $1,\alpha,\dots,\alpha^{n-1}$ it is $\operatorname{disc}$ of the minimal polynomial.`,
          R`Algebraic integers form a ring. Their norms and traces are in $\Z$, and $\alpha\in\mathcal O_K$ is a unit if and only if $N(\alpha)=\pm1$.`,
        ],
        approach: [
          R`For a norm, choose the easiest of three routes: conjugates, constant term of the minimal polynomial, or determinant of a multiplication matrix.`,
          R`For $N(a-\alpha)$ with $K=\Q(\alpha)$, evaluate the minimal polynomial: $N(a-\alpha)=m_\alpha(a)$.`,
          R`For $(r_1,r_2)$, count real roots of a defining polynomial.`,
          R`To show something is not an algebraic integer, find a norm or trace that isn't an integer, or compute the minimal polynomial.`,
        ],
        ex: [{
          q: R`Let $\alpha=\sqrt[3]2$ and $K=\Q(\alpha)$. Find $\operatorname{Tr}(1+\alpha)$ and $N(1+\alpha)$.`,
          s: [R`Conjugates of $\alpha$ are $\alpha,\omega\alpha,\omega^2\alpha$, with sum $0$. So $\operatorname{Tr}(1+\alpha)=3$.`, R`$N(1+\alpha)=-N(-1-\alpha)=-m_\alpha(-1)$ with $m_\alpha=x^3-2$.`, R`$-((-1)^3-2)=3$.`],
          a: R`$\operatorname{Tr}=3$, $N=3$`,
        }],
        traps: [
          R`The norm depends on the field: $N_{\Q(\sqrt2)/\Q}(3)=9$, not $3$.`,
          R`$N(\alpha)=\pm1$ makes $\alpha$ a unit only if $\alpha$ is an algebraic integer. $\frac{3+4i}5$ has norm $1$.`,
          R`Integer norm and trace are enough for integrality in degree $2$ only.`,
        ],
        fig: fig.plot({ x: [-2, 2.4], y: [-5, 5], nonum: true, h: 190, w: 270, fns: [{ f: (x) => x ** 3 - 2, c: 1, label: "x³−2", at: 1.35 }, { f: (x) => x ** 3 - 3 * x + 1, c: 2, label: "x³−3x+1", at: -1.2 }], alt: "Two cubics with one and three real roots" }),
        figcap: R`$x^3-2$ gives $(r_1,r_2)=(1,1)$. $x^3-3x+1$ gives $(3,0)$.`,
      },
      qs: [
        (r) => {
          const d = r.pick([2, 3, 5, 6, 7, 10, -1, -2, -3, -5, -6, -7]), a = r.nz(-6, 6), b = r.nz(-5, 5);
          return {
            q: R`Let $\alpha=${qn(a, b, d)}$ in $K=\Q(${sq(d)})$. Find $\operatorname{Tr}_{K/\Q}(\alpha)$ and $N_{K/\Q}(\alpha)$.`, a: [2 * a, a * a - d * b * b], labels: [R`\operatorname{Tr}`, "N"], v: [a + a, f.det([[a, d * b], [b, a]])],
            hint: R`The conjugate is $${qn(a, -b, d)}$.`,
            why: [R`The other embedding sends $\alpha$ to $\bar\alpha=${qn(a, -b, d)}$.`, R`$\alpha+\bar\alpha=${2 * a}$.`, R`$\alpha\bar\alpha=${f.par(a)}^2-${f.par(d)}\cdot${f.par(b)}^2=${a * a - d * b * b}$.`],
          };
        },
        (r) => {
          const m = r.pick([2, 3, 5, 6, 7, 10]), a = r.nz(-3, 3), b = r.nz(-3, 3), c = r.int(-1, 2), M = [[a, m * c, m * b], [b, a, m * c], [c, b, a]], N = a ** 3 + m * b ** 3 + m * m * c ** 3 - 3 * m * a * b * c;
          return {
            q: R`Let $\theta=\sqrt[3]{${m}}$ and $\alpha=${f.lc([a, b, c], ["", R`\theta`, R`\theta^2`])}$ in $K=\Q(\theta)$. Find $\operatorname{Tr}(\alpha)$ and $N(\alpha)$.`, a: [3 * a, N], labels: [R`\operatorname{Tr}`, "N"], v: [M[0][0] + M[1][1] + M[2][2], f.det(M)],
            hint: R`Write multiplication by $\alpha$ in the basis $1,\theta,\theta^2$, using $\theta^3=${m}$.`,
            why: [R`Columns $\alpha,\alpha\theta,\alpha\theta^2$ in the basis $1,\theta,\theta^2$ give $${f.mat(M)}$.`, R`Trace: $3\cdot${f.par(a)}=${3 * a}$.`, R`Determinant: $a^3+${m}b^3+${m * m}c^3-${3 * m}abc$ with $(a,b,c)=(${a},${b},${c})$, which is $${N}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 8), a = r.pick([2, 3, 5, 6, 7]) * r.pick([1, -1]), r1 = n % 2 ? 1 : a > 0 ? 2 : 0;
          let c = 0; for (let x = -5; x < 5; x += 0.01) if ((x ** n - a) * ((x + 0.01) ** n - a) < 0) c++;
          return {
            q: R`Let $K=\Q(\alpha)$ with $\alpha^{${n}}=${a}$. Find the signature $(r_1,r_2)$.`, a: [r1, (n - r1) / 2], labels: ["r_1", "r_2"], v: [c, (n - c) / 2], hint: R`$x^{${n}}${f.sg(-a)}$ is irreducible (Eisenstein). Count its real roots.`,
            why: [R`$x^{${n}}${f.sg(-a)}$ is Eisenstein at a prime dividing $${Math.abs(a)}$, so $[K:\Q]=${n}$.`, n % 2 ? R`Odd degree and $x^{${n}}$ increasing: exactly $1$ real root.` : a > 0 ? R`Even degree and $${a}>0$: the real roots are $\pm\sqrt[${n}]{${a}}$, so $r_1=2$.` : R`$x^{${n}}=${a}<0$ has no real solution, so $r_1=0$.`, R`$r_2=(${n}-${r1})/2=${(n - r1) / 2}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7]), a = r.pick([-3, -2, 2, 3, 4, 5].filter((x) => p < 7 || Math.abs(x) < 4)), N = (a ** p - 1) / (a - 1);
          let re = 1, im = 0; for (let k = 1; k < p; k++) { const x = a - Math.cos((2 * Math.PI * k) / p), y = -Math.sin((2 * Math.PI * k) / p); [re, im] = [re * x - im * y, re * y + im * x]; }
          return {
            lv: 2, q: R`Let $\zeta=e^{2\pi i/${p}}$ and $K=\Q(\zeta)$. Find $N_{K/\Q}(${a}-\zeta)$.`, a: N, v: re,
            hint: R`$\prod_{k=1}^{${p - 1}}(x-\zeta^k)$ is the minimal polynomial of $\zeta$.`,
            why: [R`$N(${a}-\zeta)=\prod_{k=1}^{${p - 1}}(${a}-\zeta^k)=\Phi_{${p}}(${a})$.`, R`$\Phi_{${p}}(x)=\frac{x^{${p}}-1}{x-1}$.`, R`$\frac{${f.par(a)}^{${p}}-1}{${a}-1}=\frac{${a ** p - 1}}{${a - 1}}=${N}$.`],
          };
        },
        (r) => {
          let p, q; do { p = r.nz(-7, 7); q = r.nz(-7, 7); } while (ratRoot([1, 0, p, q])); const D = -4 * p ** 3 - 27 * q * q, s = [3, 0, -2 * p, -3 * q, 2 * p * p];
          return {
            lv: 2, q: R`Let $\alpha$ be a root of $${f.poly([1, 0, p, q])}$, which is irreducible. Find $\operatorname{disc}(1,\alpha,\alpha^2)$.`, a: D, v: f.det([[s[0], s[1], s[2]], [s[1], s[2], s[3]], [s[2], s[3], s[4]]]),
            hint: R`It is the discriminant of the cubic, or the determinant of $(\operatorname{Tr}\alpha^{i+j})$.`,
            why: [R`The discriminant of the power basis equals the discriminant of the minimal polynomial, $-4p^3-27q^2$.`, R`$-4\cdot${f.par(p)}^3-27\cdot${f.par(q)}^2=${-4 * p ** 3}-${27 * q * q}=${D}$.`, R`It is ${D > 0 ? "positive, so all three embeddings are real" : "negative, so there is one pair of complex embeddings"}.`],
          };
        },
        {
          lv: 2, q: R`Which are units in the ring of all algebraic integers?`,
          multi: [[R`$1+\sqrt2$`, true], [R`$\frac{1+\sqrt5}2$`, true], [R`$\frac{3+4i}5$`, false], [R`$1+\zeta_3$`, true], [R`$1-\zeta_5$`, false], [R`$1-\zeta_6$`, true]],
          hint: R`Check integrality first, then the norm.`,
          why: [R`$N(1+\sqrt2)=-1$ and $N\left(\frac{1+\sqrt5}2\right)=-1$, both algebraic integers.`, R`$1+\zeta_3=-\zeta_3^2$ and $1-\zeta_6=\zeta_6^{-1}$ are roots of unity. But $N(1-\zeta_5)=\Phi_5(1)=5$.`, R`$\frac{3+4i}5$ has minimal polynomial $x^2-\frac65x+1$, which isn't integral.`],
        },
        {
          lv: 2, q: R`Claim: if $\alpha\in K$ and $N_{K/\Q}(\alpha)=1$, then $\alpha$ is a unit of $\mathcal O_K$. Where does this argument fail?`,
          mc: [R`$N(\alpha)=\alpha\beta$, where $\beta$ is the product of the other conjugates.`, R`$\beta=N(\alpha)/\alpha$ lies in $K$.`, R`$\beta$ is a product of algebraic integers, so $\beta\in\mathcal O_K$.`, R`$\alpha\beta=1$, so $\alpha$ is a unit of $\mathcal O_K$.`], keep: true, ans: 2,
          hint: R`What was assumed about $\alpha$?`,
          why: [R`Only $\alpha\in K$ is given. The conjugates of $\alpha$ are algebraic integers only if $\alpha$ is.`, R`$\alpha=\frac{3+4i}5\in\Q(i)$ has norm $1$ but isn't in $\Z[i]$, and neither is $\beta=\bar\alpha$.`, R`With the hypothesis $\alpha\in\mathcal O_K$, every step is right.`],
        },
        {
          lv: 3, q: R`(Kronecker) Let $\alpha$ be a nonzero algebraic integer, all of whose conjugates have absolute value $1$. Prove $\alpha$ is a root of unity.`,
          hint: R`Look at the minimal polynomials of $\alpha,\alpha^2,\alpha^3,\dots$. How many can there be?`,
          proof: {
            model: [R`Let $n=[\Q(\alpha):\Q]$ with embeddings $\sigma_1,\dots,\sigma_n$. For $k\ge1$ put $f_k(x)=\prod_{i=1}^n(x-\sigma_i(\alpha)^k)$.`, R`$f_k$ is the characteristic polynomial of $\alpha^k$ on $\Q(\alpha)$. As $\alpha^k$ is an algebraic integer, $f_k\in\Z[x]$.`, R`The coefficient of $x^{n-j}$ in $f_k$ is, up to sign, a sum of $\binom nj$ products of $j$ numbers of absolute value $1$. So it is an integer of absolute value at most $\binom nj$.`, R`Hence only finitely many polynomials occur among the $f_k$. Together they have finitely many roots, and $\alpha^k$ is a root of $f_k$, so $\{\alpha^k:k\ge1\}$ is finite.`, R`So $\alpha^k=\alpha^l$ for some $k>l\ge1$. Since $\alpha\neq0$, $\alpha^{k-l}=1$.`],
            rubric: [R`Considers the polynomials with roots $\sigma_i(\alpha)^k$ and says why they are in $\Z[x]$`, R`Bounds the coefficients independently of $k$`, R`Concludes there are finitely many powers of $\alpha$`, R`Uses the pigeonhole principle and $\alpha\ne0$`],
          },
        },
      ],
    },

    /* ============================================================ */
    integers: {
      guide: {
        ideas: [
          R`$\mathcal O_K$ is the ring of algebraic integers in $K$. It is a free $\Z$-module of rank $n=[K:\Q]$, and $d_K=\operatorname{disc}$ of any $\Z$-basis is a well-defined integer.`,
          R`For $d$ squarefree, $\mathcal O_{\Q(\sqrt d)}=\Z[\frac{1+\sqrt d}2]$ with $d_K=d$ if $d\equiv1\pmod4$. Otherwise it is $\Z[\sqrt d]$ with $d_K=4d$.`,
          R`If $\alpha\in\mathcal O_K$ generates $K$ with minimal polynomial $f$, then $\operatorname{disc}(f)=[\mathcal O_K:\Z[\alpha]]^2\,d_K$. Squarefree $\operatorname{disc}(f)$ gives $\mathcal O_K=\Z[\alpha]$.`,
          R`If $f$ is Eisenstein at $p$, then $p\nmid[\mathcal O_K:\Z[\alpha]]$.`,
          R`**Constraints:** $\sgn d_K=(-1)^{r_2}$; $d_K\equiv0,1\pmod4$ (Stickelberger); $|d_K|>1$ if $K\ne\Q$ (Minkowski). If $\gcd(d_K,d_L)=1$, then $\mathcal O_{KL}=\mathcal O_K\mathcal O_L$ when $[KL:\Q]=[K:\Q][L:\Q]$.`,
        ],
        approach: [
          R`Start with an obvious order $\Z[\alpha]$ and compute $\operatorname{disc}(f)$.`,
          R`Only primes $p$ with $p^2\mid\operatorname{disc}(f)$ can divide the index. Remove those where $f$, or a shift $f(x+c)$, is Eisenstein.`,
          R`For each remaining $p$, look for an integral element $\frac1p\sum a_i\alpha^i$ with $0\le a_i<p$ not all $0$.`,
          R`Simplify first: $\Q(\sqrt{12})=\Q(\sqrt3)$.`,
        ],
        ex: [{
          q: R`Find $\mathcal O_K$ for $K=\Q(\alpha)$, $\alpha^3-\alpha-1=0$.`,
          s: [R`$f=x^3-x-1$ has no rational root, so it is irreducible.`, R`$\operatorname{disc}(f)=-4(-1)^3-27(-1)^2=4-27=-23$.`, R`$-23$ is squarefree, so the index is $1$.`],
          a: R`$\mathcal O_K=\Z[\alpha]$, $d_K=-23$`,
        }],
        traps: [
          R`$\Z[\sqrt d]$ isn't the full ring of integers when $d\equiv1\pmod4$. It has index $2$.`,
          R`$\operatorname{disc}(f)$ can have square factors with $\mathcal O_K=\Z[\alpha]$: $x^3-2$ has discriminant $-108$.`,
          R`Not every $\mathcal O_K$ is $\Z[\alpha]$ for some $\alpha$. Dedekind's cubic field of discriminant $-503$ is an example.`,
        ],
        fig: fig.draw(300, 150, (() => {
          const it = [], s = 30, h = 15 * 1.75, X = (x) => 150 + x * s, Y = (y) => 76 - y * h;
          for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) { const x = i + j / 2; if (Math.abs(x) < 4.6) it.push(P.dot(X(x), Y(j), "", { c: j % 2 ? 2 : 1, r: 3.5 })); }
          it.unshift(P.line(X(-4.6), Y(0), X(4.6), Y(0), { c: 0, w: 1 }), P.line(X(0), 12, X(0), 140, { c: 0, w: 1 })); it.push(P.text(X(1) + 2, Y(0) + 13, "1"), P.text(X(0.5) + 12, Y(1) - 9, "ω", { c: 2 })); return it;
        })(), "Lattice of integers in Q(sqrt(-3)) with the sublattice Z[sqrt(-3)]"),
        figcap: R`$\mathcal O_K$ for $\Q(\sqrt{-3})$. The sublattice $\Z[\sqrt{-3}]$ (one colour) has index $2$.`,
      },
      qs: [
        (r) => {
          const s = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21]) * r.pick([1, -1]), k = r.int(1, 4), n = s * k * k, D = DK(s);
          return {
            q: R`Find the discriminant of $\Q(\sqrt{${n}})$.`, a: D, v: Number.isInteger((1 - s) / 4) ? s : 4 * s, hint: R`Reduce to a squarefree number $d$ and look at $d$ mod $4$.`,
            why: [k > 1 ? R`$${n}=${k}^2\cdot${f.par(s)}$, so $K=\Q(${sq(s)})$.` : R`$${s}$ is squarefree, so use $d=${s}$.`, R`$${s}\equiv${f.mod(s, 4)}\pmod4$.`, f.mod(s, 4) === 1 ? R`So $\mathcal O_K=\Z[\frac{1+${sq(s)}}2]$ and $d_K=${s}$.` : R`So $\mathcal O_K=\Z[${sq(s)}]$ and $d_K=4\cdot${f.par(s)}=${4 * s}$.`],
          };
        },
        (r) => {
          const s = r.pick([2, 3, 5, 6, 7, 10, 13, 17, 21, -1, -2, -3, -5, -7, -11]), k = r.int(1, 6), n = s * k * k, a = f.mod(s, 4) === 1 ? 2 * k : k; if (k === 1 && a === 1) return { q: R`What is the index $[\mathcal O_K:\Z[${sq(n)}]]$ for $K=\Q(${sq(n)})$?`, a: 1, v: Math.sqrt((4 * n) / DK(s)), hint: R`Is $${n}$ squarefree, and what is it mod $4$?`, why: [R`$${n}$ is squarefree and $${n}\equiv${f.mod(n, 4)}\not\equiv1\pmod4$.`, R`So $\mathcal O_K=\Z[${sq(n)}]$ and the index is $1$.`] };
          return {
            lv: 2, q: R`What is the index $[\mathcal O_K:\Z[\sqrt{${n}}]]$ for $K=\Q(\sqrt{${n}})$?`, a, v: Math.sqrt((4 * n) / DK(s)), hint: R`Compare $\operatorname{disc}(x^2${f.sg(-n)})=${4 * n}$ with $d_K$.`,
            why: [R`$\operatorname{disc}(x^2${f.sg(-n)})=${4 * n}$.`, R`$K=\Q(${sq(s)})$ has $d_K=${DK(s)}$.`, R`Index squared $=${4 * n}/${f.par(DK(s))}=${a * a}$, so the index is $${a}$.`],
          };
        },
        (r) => {
          let p, q, D, S; do { p = r.nz(-9, 9); q = r.nz(-9, 9); D = -4 * p ** 3 - 27 * q * q; S = f.factor(Math.abs(D)).filter((x) => x[1] > 1).map((x) => x[0]); } while (D === 0 || ratRoot([1, 0, p, q]) || !S.length);
          return {
            lv: 2, q: R`$\alpha$ is a root of the irreducible cubic $${f.poly([1, 0, p, q])}$. From the discriminant alone, which primes could divide $[\mathcal O_K:\Z[\alpha]]$?`, set: S, v: Array.from({ length: 120 }, (_, i) => i + 2).filter((x) => f.isPrime(x) && D % (x * x) === 0),
            hint: R`Compute $-4p^3-27q^2$ and factor it.`,
            why: [R`$\operatorname{disc}=-4\cdot${f.par(p)}^3-27\cdot${f.par(q)}^2=${D}$.`, R`$|${D}|=${facTex(Math.abs(D))}$.`, R`$\operatorname{disc}=(\text{index})^2d_K$, so a prime dividing the index must appear squared: $${S.join(",")}$. These are candidates only. Each needs a separate check.`],
          };
        },
        (r) => {
          const m = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 35, 37]), w = [1, 8].includes(m % 9), a = w ? -3 * m * m : -27 * m * m;
          let ex = false; for (let i = 0; i < 27; i++) { const A = i % 3, B = Math.floor(i / 3) % 3, C = Math.floor(i / 9); if (!i) continue; const e2 = 3 * A * A - 3 * m * B * C, N = A ** 3 + m * B ** 3 + m * m * C ** 3 - 3 * m * A * B * C; if (e2 % 9 === 0 && N % 27 === 0) ex = true; }
          return {
            lv: 3, q: R`Find the discriminant of the pure cubic field $\Q(\sqrt[3]{${m}})$.`, a, v: ex ? (-27 * m * m) / 9 : -27 * m * m,
            hint: R`$x^3-${m}$ has discriminant $-27\cdot${m}^2$ and is Eisenstein at every prime dividing $${m}$. Only $3$ needs care, and $${m}$ mod $9$ decides.`,
            why: [R`$\operatorname{disc}(x^3-${m})=-27\cdot${m}^2=${-27 * m * m}$. Eisenstein at each $p\mid${m}$ rules those out of the index.`, m % 3 === 0 ? R`$3\mid${m}$ is one of those primes, so the index is $1$.` : w ? R`$${m}\equiv\pm1\pmod9$, and then $\frac{1${m % 9 === 1 ? "+" : "-"}\theta+\theta^2}3$ is an algebraic integer, so the index is $3$.` : R`$${m}\not\equiv\pm1\pmod9$, so $(x+${m % 3 === 1 ? 1 : 2})^3-${m}$ is Eisenstein at $3$ and the index is $1$.`, R`$d_K=${a}$.`],
          };
        },
        (r) => {
          const L = [5, -3, -7, 13, 17, -11, -4, 8, -8, 12, 21, 29, -19], [D1, D2] = (() => { let x, y; do { [x, y] = r.sample(L, 2); } while (f.gcd(x, y) > 1); return [x, y]; })(), s = (D) => (D % 4 === 0 ? D / 4 : D);
          return {
            lv: 2, q: R`Let $K=\Q(\sqrt{${s(D1)}})$ and $L=\Q(\sqrt{${s(D2)}})$. Find the discriminant of $KL$.`, a: (D1 * D2) ** 2, v: D1 * D2 * DK(s(D1) * s(D2)),
            hint: R`First check that $d_K$ and $d_L$ are coprime.`,
            why: [R`$d_K=${D1}$ and $d_L=${D2}$ are coprime, and $[KL:\Q]=4$.`, R`Then $\mathcal O_{KL}=\mathcal O_K\mathcal O_L$ and $d_{KL}=d_K^{[L:\Q]}d_L^{[K:\Q]}=(${D1})^2(${D2})^2$.`, R`$=${(D1 * D2) ** 2}$. This also equals the product of the discriminants of the three quadratic subfields.`],
          };
        },
        {
          lv: 2, q: R`Which integers **are** the discriminant of some number field of degree greater than $1$?`,
          multi: [[R`$-23$`, true], [R`$8$`, true], [R`$1$`, false], [R`$6$`, false], [R`$-5$`, false], [R`$-4$`, true]],
          hint: R`Use Stickelberger ($0$ or $1$ mod $4$) and Minkowski. For the others find a quadratic field.`,
          why: [R`$-23$: $\Q(\sqrt{-23})$. $8$: $\Q(\sqrt2)$. $-4$: $\Q(i)$.`, R`$6\equiv2$ and $-5\equiv3\pmod4$ violate Stickelberger's criterion.`, R`$|d_K|=1$ only for $K=\Q$, by Minkowski's bound.`],
        },
        {
          lv: 2, q: R`Claim: for $K=\Q(\sqrt3)$, $L=\Q(\sqrt7)$ we have $\mathcal O_{KL}=\Z[\sqrt3,\sqrt7]$. Where does this argument fail?`,
          mc: [R`$\mathcal O_K=\Z[\sqrt3]$ and $\mathcal O_L=\Z[\sqrt7]$, since $3\equiv7\equiv3\pmod4$.`, R`$KL$ has $\Q$-basis $1,\sqrt3,\sqrt7,\sqrt{21}$.`, R`$\mathcal O_{KL}$ is generated as a ring by $\mathcal O_K$ and $\mathcal O_L$.`, R`So $\mathcal O_{KL}=\Z[\sqrt3,\sqrt7]$.`], keep: true, ans: 2,
          hint: R`What is $\frac{1+\sqrt{21}}2$?`,
          why: [R`$\mathcal O_{KL}=\mathcal O_K\mathcal O_L$ needs a hypothesis such as $\gcd(d_K,d_L)=1$. Here $d_K=12$ and $d_L=28$ share the factor $4$.`, R`$\frac{1+\sqrt{21}}2$ is an algebraic integer because $21\equiv1\pmod4$, and it isn't in $\Z[\sqrt3,\sqrt7]$.`, R`Another missing element is $\frac{\sqrt3+\sqrt7}2$, whose square is $\frac{5+\sqrt{21}}2$.`],
        },
        {
          lv: 2, q: R`Order the steps proving that $\mathcal O_K$ is a free $\Z$-module of rank $n=[K:\Q]$.`,
          order: [R`Pick a $\Q$-basis of $K$ and scale by integers to get a basis $\alpha_1,\dots,\alpha_n$ with $\alpha_i\in\mathcal O_K$.`, R`The trace form is nondegenerate, so there is a dual basis $\beta_j$ with $\operatorname{Tr}(\alpha_i\beta_j)=\delta_{ij}$.`, R`Let $x\in\mathcal O_K$ and write $x=\sum c_j\beta_j$ with $c_j\in\Q$. Then $c_i=\operatorname{Tr}(x\alpha_i)\in\Z$, because $x\alpha_i\in\mathcal O_K$.`, R`Hence $\bigoplus\Z\alpha_i\subseteq\mathcal O_K\subseteq\bigoplus\Z\beta_j$.`, R`A subgroup of a free abelian group of rank $n$ is free of rank at most $n$. It contains one of rank $n$, so the rank is $n$.`],
          why: [R`The lower bound is a basis made of integers.`, R`Nondegeneracy of the trace form (separability) gives the dual basis, and integrality of traces bounds denominators.`, R`The sandwich between two lattices of rank $n$ finishes the proof.`],
        },
        {
          lv: 3, q: R`Let $d\neq0,1$ be squarefree and $K=\Q(\sqrt d)$. Prove from the definition that $\mathcal O_K=\Z[\sqrt d]$ if $d\equiv2,3\pmod4$ and $\mathcal O_K=\Z[\frac{1+\sqrt d}2]$ if $d\equiv1\pmod4$.`,
          hint: R`$a+b\sqrt d$ ($a,b\in\Q$) is integral if and only if $2a$ and $a^2-db^2$ are integers.`,
          proof: {
            model: [R`Let $\alpha=a+b\sqrt d$ with $a,b\in\Q$. If $b=0$, $\alpha$ is integral iff $a\in\Z$. If $b\neq0$ its minimal polynomial is $x^2-2ax+(a^2-db^2)$, so $\alpha$ is integral iff $2a\in\Z$ and $a^2-db^2\in\Z$. These conditions also cover $b=0$.`, R`Suppose they hold. Then $d(2b)^2=(2a)^2-4(a^2-db^2)\in\Z$. As $d$ is squarefree, a prime in the denominator of $2b$ would appear squared and couldn't be cancelled by $d$. So $2b\in\Z$.`, R`Write $a=u/2$, $b=v/2$ with $u,v\in\Z$. The second condition becomes $u^2\equiv dv^2\pmod4$.`, R`If $v$ is even, then $u^2\equiv0$, so $u$ is even and $\alpha\in\Z[\sqrt d]$. If $v$ is odd, $v^2\equiv1$, so $u^2\equiv d\pmod4$. Squares are $0,1$ mod $4$ and $4\nmid d$, so this needs $d\equiv1\pmod4$ and $u$ odd.`, R`So for $d\equiv2,3$: $\mathcal O_K=\Z[\sqrt d]$. For $d\equiv1$: $\mathcal O_K=\{\frac{u+v\sqrt d}2:u\equiv v\pmod 2\}=\Z+\Z\frac{1+\sqrt d}2$, since $\frac{u+v\sqrt d}2=\frac{u-v}2+v\cdot\frac{1+\sqrt d}2$.`, R`This is the ring $\Z[\frac{1+\sqrt d}2]$, because $\omega=\frac{1+\sqrt d}2$ satisfies $\omega^2=\omega+\frac{d-1}4$.`],
            rubric: [R`Reduces integrality to $2a,\ a^2-db^2\in\Z$`, R`Shows $2b\in\Z$ using that $d$ is squarefree`, R`Does the parity analysis mod $4$ in both cases`, R`Identifies the resulting set with the stated ring`],
          },
        },
      ],
    },

    /* ============================================================ */
    ideals: {
      guide: {
        ideas: [
          R`$\mathcal O_K$ is a **Dedekind domain**: Noetherian, integrally closed, and every nonzero prime is maximal. Every nonzero ideal is a product of primes in exactly one way.`,
          R`The **norm** $N(I)=|\mathcal O_K/I|$ is finite and multiplicative. For a principal ideal $N((\alpha))=|N_{K/\Q}(\alpha)|$.`,
          R`A nonzero prime $\mathfrak p$ contains exactly one prime number $p$, and $N(\mathfrak p)=p^f$ with $f=[\mathcal O_K/\mathfrak p:\F_p]$.`,
          R`**To contain is to divide:** $I\supseteq J$ if and only if $J=IL$ for some ideal $L$. So $I+J$ is the gcd and $I\cap J$ the lcm.`,
          R`Fractional ideals form a group: $I^{-1}=\{x\in K:xI\subseteq\mathcal O_K\}$. In a quadratic field $I\bar I=(N(I))$, so $I^{-1}=\frac1{N(I)}\bar I$.`,
        ],
        approach: [
          R`Find $N(I)$ first. If it is prime, $I$ is prime.`,
          R`Is $I$ principal? A generator would have $|N(\alpha)|=N(I)$. Solve that norm equation.`,
          R`Is $I=(\alpha)$ for a known $\alpha\in I$? It is enough that $|N(\alpha)|=N(I)$.`,
          R`To factor $(\alpha)$, factor the integer $N(\alpha)$ and decide which primes above each $p$ contain $\alpha$.`,
        ],
        ex: [{
          q: R`Factor $(6)$ in $\Z[\sqrt{-5}]$ into prime ideals.`,
          s: [R`Mod $2$: $x^2+5\equiv(x+1)^2$, so $(2)=\mathfrak p_2^2$ with $\mathfrak p_2=(2,1+\sqrt{-5})$.`, R`Mod $3$: $x^2+5\equiv(x-1)(x+1)$, so $(3)=\mathfrak p_3\mathfrak p_3'$ with $\mathfrak p_3=(3,1+\sqrt{-5})$, $\mathfrak p_3'=(3,1-\sqrt{-5})$.`, R`$2\cdot3$ and $(1+\sqrt{-5})(1-\sqrt{-5})$ are two ways of grouping the same four primes.`],
          a: R`$(6)=\mathfrak p_2^2\,\mathfrak p_3\,\mathfrak p_3'$`,
        }],
        traps: [
          R`$N(I)$ prime implies $I$ prime, but a prime ideal can have norm $p^2$, as $(3)\subset\Z[i]$ does.`,
          R`Larger ideals have **smaller** norm, since $I\supseteq J$ means $I\mid J$.`,
          R`An irreducible element needn't generate a prime ideal: $(2)\subset\Z[\sqrt{-5}]$.`,
        ],
        fig: lat(250, 190, { a: [125, 14, "(1)"], p: [60, 66, "𝔭_2"], q: [125, 66, "𝔭_3"], r: [195, 66, "𝔭_3′"], b: [60, 122, "(2)"], c: [125, 122, "(1+√−5)"], d: [210, 122, "(3)"], e: [125, 176, "(6)"] }, [["a", "p", ""], ["a", "q", ""], ["a", "r", ""], ["p", "b", ""], ["p", "c", ""], ["q", "c", ""], ["q", "d", ""], ["r", "d", ""], ["b", "e", "", { dash: true }], ["c", "e", "", { dash: true }], ["d", "e", "", { dash: true }]], "Some ideals of Z[sqrt(-5)] containing 6"),
        figcap: R`Some ideals of $\Z[\sqrt{-5}]$ containing $6$. Larger ideals are higher.`,
      },
      qs: [
        (r) => {
          const d = r.pick([-5, -6, -10, -13, -14, 10, 14, 15, 6, 7, -1, -2, 2, 3]), ps = [3, 5, 7, 11, 13, 17, 19, 23].filter((p) => d % p && leg(d, p) === 1), p = r.pick(ps), t = rootsMod([1, 0, -d], p)[0];
          const rows = [[p, 0], [0, p], [t, 1], [d, t]]; let g = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const x = Math.abs(rows[i][0] * rows[j][1] - rows[i][1] * rows[j][0]); g = g === 0 ? x : x === 0 ? g : f.gcd(g, x); }
          return {
            q: R`Let $I=(${p},\ ${qn(t, 1, d)})\subset\Z[${sq(d)}]$. What is $N(I)$?`, a: p, v: g, hint: R`Compute $\Z[${sq(d)}]/I$ by first setting $${sq(d)}=${-t}$.`,
            why: [R`$\Z[x]/(x^2${f.sg(-d)},\ ${p},\ x${f.sg(t)})\cong\Z/(${p},\ ${t}^2${f.sg(-d)})$, setting $x=${-t}$.`, R`$${t}^2${f.sg(-d)}=${t * t - d}$ is a multiple of $${p}$.`, R`So the quotient is $\Z/${p}$ and $N(I)=${p}$. In particular $I$ is prime.`],
          };
        },
        (r) => {
          const d = r.pick([-5, -6, -7, -11, -14, -15, -23, 5, 10, 13, 2, 3, -1, -2, -3]), n = r.int(6, 60), D = DK(d), F = f.factor(n), c = ([p, e]) => (kr(D, p) === 1 ? e + 1 : kr(D, p) === 0 ? 1 : e % 2 ? 0 : 1), a = F.reduce((s, x) => s * c(x), 1), [t, m] = om(d);
          let v = 0; for (let A = 1; A <= n; A++) if (n % A === 0) { const C = n / A; for (let B = 0; B < A; B++) { /* lattice Z A + Z (B + C w); closed under w? */ const inL = (x, y) => y % C === 0 && f.mod(x - (y / C) * B, A) === 0; if (inL(0, A) && inL(-C * m, B + C * t)) v++; } }
          return {
            lv: 2, q: R`How many ideals of norm $${n}$ does $\mathcal O_K$ have for $K=\Q(${sq(d)})$?`, a, v, hint: R`Factor $${n}$ and find how each prime behaves in $K$ ($d_K=${D}$).`,
            why: [R`Norms multiply, so treat each prime power in $${n}=${facTex(n)}$ separately. $d_K=${D}$.`, ...F.map((x) => (kr(D, x[0]) === 1 ? R`$${x[0]}=\mathfrak p\bar{\mathfrak p}$ splits: $\mathfrak p^i\bar{\mathfrak p}^{${x[1]}-i}$ gives $${x[1] + 1}$ ideals.` : kr(D, x[0]) === 0 ? R`$${x[0]}=\mathfrak p^2$ ramifies: only $\mathfrak p^{${x[1]}}$, so $1$ ideal.` : R`$${x[0]}$ is inert with norm $${x[0] ** 2}$ and the exponent is $${x[1]}$: $${c(x)}$ ideal${c(x) === 1 ? "" : "s"}.`)), R`Product: $${F.map(c).join(R`\cdot`)}=${a}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 15), F = f.factor(n), c = ([p, e]) => (p === 2 ? 2 ** (2 * e - 1) : p % 4 === 1 ? ((p - 1) * p ** (e - 1)) ** 2 : (p * p - 1) * p ** (2 * e - 2)), a = F.reduce((s, x) => s * c(x), 1);
          let v = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (f.gcd(x * x + y * y, n) === 1 || n === 1) v++;
          return {
            lv: 2, q: R`How many units does the ring $\Z[i]/(${n})$ have?`, a, v, hint: R`$|(\mathcal O/I)^\times|=N(I)\prod_{\mathfrak p\mid I}\left(1-\frac1{N\mathfrak p}\right)$.`,
            why: [R`$N((${n}))=${n * n}$. The primes dividing it come from $${F.map((x) => x[0]).join(",")}$.`, ...F.map(([p, e]) => (p === 2 ? R`$2$: one prime of norm $2$, contributing $${4 ** e}(1-\frac12)=${c([p, e])}$.` : p % 4 === 1 ? R`$${p}$: two primes of norm $${p}$, contributing $${p ** (2 * e)}(1-\frac1{${p}})^2=${c([p, e])}$.` : R`$${p}$: one prime of norm $${p * p}$, contributing $${p ** (2 * e)}(1-\frac1{${p * p}})=${c([p, e])}$.`)), R`Product: $${a}$.`],
          };
        },
        {
          lv: 2, q: R`In $\Z[\sqrt{-5}]$ let $\mathfrak p_2=(2,1+\sqrt{-5})$ and $\mathfrak p_3=(3,1+\sqrt{-5})$. Which ideals are principal?`,
          multi: [[R`$\mathfrak p_2$`, false], [R`$\mathfrak p_2^2$`, true], [R`$\mathfrak p_2\mathfrak p_3$`, true], [R`$\mathfrak p_3^2$`, true], [R`$(7,3+\sqrt{-5})$`, false], [R`$(29,13+\sqrt{-5})$`, true]],
          hint: R`A principal ideal of norm $n$ needs $a^2+5b^2=n$.`,
          why: [R`$\mathfrak p_2$ and $(7,3+\sqrt{-5})$ have norms $2$ and $7$, not of the form $a^2+5b^2$. $\mathfrak p_2^2=(2)$.`, R`$1+\sqrt{-5}\in\mathfrak p_2\cap\mathfrak p_3=\mathfrak p_2\mathfrak p_3$ and has norm $6=N(\mathfrak p_2\mathfrak p_3)$. $\mathfrak p_3^2=(2-\sqrt{-5})$: norm $9$, and $2-\sqrt{-5}\equiv0$ mod $\mathfrak p_3$ but $3\nmid2-\sqrt{-5}$.`, R`$29=3^2+5\cdot2^2$, so the two primes over $29$ are $(3\pm2\sqrt{-5})$.`],
        },
        {
          lv: 2, q: R`Let $I=(2,1+\sqrt{-5})\subset\Z[\sqrt{-5}]$. What is the inverse fractional ideal $I^{-1}$?`,
          mc: [R`$\frac12(2,1+\sqrt{-5})$`, R`$(2,1-\sqrt{-5})$`, R`$\left(\frac12,\frac1{1+\sqrt{-5}}\right)$`, R`$\frac14(2,1+\sqrt{-5})$`],
          hint: R`$I\bar I=(N(I))$. What is $\bar I$ here?`,
          why: [R`$\bar I=(2,1-\sqrt{-5})$, and $1-\sqrt{-5}=2-(1+\sqrt{-5})\in I$, so $\bar I=I$.`, R`$N(I)=2$, so $I\bar I=I^2=(2)$.`, R`So $I\cdot\frac12I=(1)$ and $I^{-1}=\frac12(2,1+\sqrt{-5})$. The third option contains $\frac1{1+\sqrt{-5}}$, which times $2$ isn't an algebraic integer.`],
        },
        {
          lv: 2, q: R`Assume every nonzero prime $\mathfrak p$ of $\mathcal O=\mathcal O_K$ satisfies $\mathfrak p\mathfrak p^{-1}=\mathcal O$. Order the steps proving every nonzero ideal is a product of primes.`,
          order: [R`If not, then $\mathcal O$ being Noetherian, there is an ideal $I$ maximal among those that aren't products of primes.`, R`$I\ne\mathcal O$ (the empty product), so $I\subseteq\mathfrak p$ for some maximal ideal $\mathfrak p$.`, R`Multiply by $\mathfrak p^{-1}$: $I\subseteq I\mathfrak p^{-1}\subseteq\mathfrak p\mathfrak p^{-1}=\mathcal O$, so $I\mathfrak p^{-1}$ is an ideal of $\mathcal O$.`, R`It is strictly larger than $I$: $I\mathfrak p^{-1}=I$ would give $I=I\mathfrak p$, so $I=0$ by Nakayama's lemma after localizing at $\mathfrak p$.`, R`By maximality of $I$, $I\mathfrak p^{-1}=\mathfrak q_1\cdots\mathfrak q_r$, and then $I=\mathfrak p\,\mathfrak q_1\cdots\mathfrak q_r$. Contradiction.`],
          why: [R`The Noetherian property provides the maximal counterexample.`, R`Invertibility of $\mathfrak p$ lets us divide by it and get a larger ideal.`, R`The larger ideal factors, and multiplying back by $\mathfrak p$ factors $I$.`],
        },
        {
          lv: 2, q: R`Claim: every nonzero prime $\mathfrak p$ of $\mathcal O_K$ has prime norm. Where does this argument fail?`,
          mc: [R`$\mathcal O_K/\mathfrak p$ is a finite integral domain, so it is a finite field.`, R`$\mathfrak p\cap\Z=(p)$ for a prime number $p$, so $\mathcal O_K/\mathfrak p$ has characteristic $p$.`, R`A finite field of characteristic $p$ is $\F_p$, so it has $p$ elements.`, R`So $N(\mathfrak p)=p$.`], keep: true, ans: 2,
          hint: R`List the finite fields of characteristic $3$.`,
          why: [R`A finite field of characteristic $p$ has $p^f$ elements for some $f\ge1$.`, R`$3$ is prime in $\Z[i]$, with $\Z[i]/(3)\cong\F_9$ and norm $9$.`, R`Since $p^f$ divides $N((p))=p^n$, what is true is $1\le f\le n$.`],
        },
        {
          lv: 3, q: R`Let $K$ be a number field of degree $n$. Prove that $\mathcal O_K/I$ is finite for every nonzero ideal $I$, and that for each $m\ge1$ only finitely many ideals have norm $m$. (Use that $\mathcal O_K\cong\Z^n$ as a group.)`,
          hint: R`Find a positive integer in $I$. For the second part, show $m\in I$.`,
          proof: {
            model: [R`Let $0\ne\alpha\in I$. It satisfies a monic equation $\alpha^k+c_{k-1}\alpha^{k-1}+\dots+c_0=0$ with $c_i\in\Z$ of least degree, so $c_0\neq0$ (otherwise divide by $\alpha$).`, R`$c_0=-\alpha(\alpha^{k-1}+\dots+c_1)\in I$. So $I$ contains the positive integer $c=|c_0|$.`, R`$c\,\mathcal O_K\subseteq I$, so $\mathcal O_K/I$ is a quotient of $\mathcal O_K/c\,\mathcal O_K\cong(\Z/c)^n$, which has $c^n$ elements. So $\mathcal O_K/I$ is finite.`, R`Now let $N(I)=m$. The additive group $\mathcal O_K/I$ has order $m$, so by Lagrange $m\cdot1\in I$, that is, $m\,\mathcal O_K\subseteq I$.`, R`Ideals of $\mathcal O_K$ containing $m\,\mathcal O_K$ correspond to ideals of $\mathcal O_K/m\,\mathcal O_K$. That ring has $m^n$ elements, so it has finitely many subsets, hence finitely many ideals.`],
            rubric: [R`Shows $I$ contains a nonzero integer`, R`Bounds $|\mathcal O_K/I|$ by $|\mathcal O_K/c\mathcal O_K|=c^n$`, R`Uses Lagrange to get $m\in I$`, R`Counts ideals of the finite ring $\mathcal O_K/m\mathcal O_K$`],
          },
        },
      ],
    },

    /* ============================================================ */
    split: {
      guide: {
        ideas: [
          R`$p\,\mathcal O_K=\prod_{i=1}^g\mathfrak p_i^{e_i}$ with residue degrees $f_i$, and $\sum e_if_i=[K:\Q]$. $p$ is **ramified** if some $e_i>1$, **inert** if $g=e=1$, **split completely** if $g=[K:\Q]$.`,
          R`**Dedekind-Kummer.** If $p\nmid[\mathcal O_K:\Z[\alpha]]$ and $f\equiv\prod\bar g_i^{e_i}\pmod p$ with $\bar g_i$ irreducible, then $\mathfrak p_i=(p,g_i(\alpha))$ and $f_i=\deg g_i$.`,
          R`$p$ ramifies in $K$ if and only if $p\mid d_K$. So only finitely many primes ramify, and at least one does if $K\neq\Q$.`,
          R`**Quadratic fields:** for odd $p\nmid d$, $p$ splits in $\Q(\sqrt d)$ iff $d$ is a square mod $p$. If $d$ is odd, $2$ splits iff $d\equiv1\pmod8$ and is inert iff $d\equiv5\pmod8$.`,
          R`**Galois case:** $G$ permutes the primes over $p$ transitively, so all $e_i=e$, $f_i=f$ and $efg=n$. The decomposition group $D$ has order $ef$ and the inertia group order $e$. $D/I$ is cyclic, generated by Frobenius.`,
        ],
        approach: [
          R`Compute $d_K$ or the polynomial discriminant, so you know which primes can ramify and where Dedekind-Kummer applies.`,
          R`Factor the polynomial mod $p$. For a cubic, count roots.`,
          R`In a Galois extension find $e$ and $f$ from subfields, then $g=n/(ef)$.`,
          R`$p$ splits completely in $KL$ if and only if it does in $K$ and in $L$. The same holds for "unramified".`,
        ],
        ex: [{
          q: R`How do $2$, $5$ and $23$ factor in $K=\Q(\alpha)$, $\alpha^3-\alpha-1=0$?`,
          s: [R`$\operatorname{disc}=-23$, so $\mathcal O_K=\Z[\alpha]$ and only $23$ ramifies.`, R`Mod $2$ there are no roots, so $2$ is inert. Mod $5$: $x=2$ is the only root, so $x^3-x-1=(x-2)(\text{irreducible quadratic})$.`, R`Mod $23$: $x^3-x-1\equiv(x-3)(x-10)^2$.`],
          a: R`$2$ inert; $(5)=\mathfrak p_5\mathfrak p_{25}$; $(23)=\mathfrak p\mathfrak q^2$`,
        }],
        traps: [
          R`Dedekind-Kummer with the wrong order gives wrong answers: $x^2-5\equiv(x+1)^2\pmod2$, but $2$ is inert in $\Q(\sqrt5)$.`,
          R`In a non-Galois field the $e_i$ and $f_i$ can differ for the same $p$.`,
          R`$g$ counts primes, not degree. Inert means $f=n$, not $f=1$.`,
        ],
        fig: fig.draw(330, 170, [
          P.line(20, 150, 310, 150, { c: 0 }), P.text(22, 164, "ℤ", { size: 12 }),
          P.path("M20 50C70 30 80 30 110 46C150 66 176 50 176 70M176 70C176 88 120 80 100 84S50 92 20 92", { c: 1, w: 1.6 }),
          ...[[70, "split", [35, 88]], [176, "ramified", [70]], [262, "inert", []]].map(([x, l, ys]) => P.line(x, 20, x, 150, { c: 0, w: 1, dash: true }) + P.dot(x, 150, "", { c: 2 }) + P.text(x, 164, l, { size: 12 }) + ys.map((y) => P.dot(x, y, "", { c: 2 })).join("")), P.circle(262, 68, 9, { c: 2 }), P.dot(262, 68, "", { c: 2 }),
        ], "Schematic of split, ramified and inert primes in a quadratic field"),
        figcap: R`Schematic for a quadratic field: two points, one double point, or one point with a bigger residue field.`,
      },
      qs: [
        (r) => {
          const d = r.pick([2, 3, 5, 6, 7, 10, 13, 17, 21, -1, -2, -3, -5, -6, -7, -11, -15, -23]), p = r.pick([2, 3, 5, 7, 11, 13, 17, 19]), D = DK(d), k = kr(D, p), o = [R`Splits into two primes`, R`Inert`, R`Ramified`], a = k === 1 ? 0 : k === -1 ? 1 : 2, [t, m] = om(d), rt = rootsMod([1, -t, m], p).length;
          return {
            q: R`How does $${p}$ behave in $\Q(${sq(d)})$?`, mc: [o[a], ...o.filter((_, i) => i !== a)], v: rt === [2, 0, 1][a], hint: R`$d_K=${D}$. Does $${p}$ divide it? If not, ${p === 2 ? R`look at $d$ mod $8$` : R`is $${d}$ a square mod $${p}$`}?`,
            why: [R`$d_K=${D}$, since $${d}\equiv${f.mod(d, 4)}\pmod4$.`, a === 2 ? R`$${p}\mid${D}$, so $${p}$ ramifies.` : p === 2 ? R`$2\nmid${D}$ and $${d}\equiv${f.mod(d, 8)}\pmod8$.` : R`$${p}\nmid${D}$, and $${d}\equiv${f.mod(d, p)}\pmod{${p}}$ is ${a === 0 ? "" : "not "}a square${a === 0 ? R`: $${rootsMod([1, 0, -d], p)[0]}^2$` : ""}.`, a === 2 ? R`$(${p})=\mathfrak p^2$.` : a === 0 ? R`So $(${p})=\mathfrak p\bar{\mathfrak p}$ splits.` : R`So the defining quadratic has no root mod $${p}$ and $${p}$ is inert, with residue field $\F_{${p * p}}$.`],
          };
        },
        (r) => {
          let A, B, p, D; do { A = r.nz(-5, 5); B = r.nz(-5, 5); p = r.pick([2, 3, 5, 7, 11, 13]); D = -4 * A ** 3 - 27 * B * B; } while (ratRoot([1, 0, A, B]) || D % p === 0); const rt = rootsMod([1, 0, A, B], p), S = rt.length === 3 ? [1, 1, 1] : rt.length === 1 ? [1, 2] : [3];
          return {
            lv: 2, q: R`$K=\Q(\alpha)$ with $\alpha$ a root of the irreducible cubic $${f.poly([1, 0, A, B])}$. List the residue degrees of the primes of $K$ above $${p}$.`, set: S, v: undefined, hint: R`Check that $${p}$ doesn't divide the discriminant, then factor mod $${p}$.`,
            why: [R`$\operatorname{disc}=${D}$ isn't divisible by $${p}$, so $${p}$ is unramified and Dedekind-Kummer applies.`, rt.length ? R`Mod $${p}$ the roots are $${rt.join(",")}$.` : R`Trying $x=0,\dots,${p - 1}$ shows there are no roots mod $${p}$.`, rt.length === 3 ? R`Three linear factors: degrees $1,1,1$, and $${p}$ splits completely.` : rt.length === 1 ? R`One linear factor and one irreducible quadratic: degrees $1,2$.` : R`A cubic without roots is irreducible: one prime, of degree $3$.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 31, 37, 43]), c = rootsMod([1, 0, 0, -2], p).length, a = p === 2 ? [3, 2, 1] : p === 3 ? [6, 1, 1] : p % 3 === 2 ? [1, 2, 3] : pw(2, (p - 1) / 3, p) === 1 ? [1, 1, 6] : [1, 3, 2];
          return {
            lv: 3, q: R`Let $L=\Q(\sqrt[3]2,\zeta_3)$, Galois over $\Q$ with group $S_3$. Find $e,f,g$ for $p=${p}$ in $L$.`, a, labels: ["e", "f", "g"], v: p < 5 ? a : [1, c === 3 ? 1 : c === 1 ? 2 : 3, c === 3 ? 6 : c === 1 ? 3 : 2],
            hint: p < 5 ? R`Both subfields $\Q(\sqrt[3]2)$ ($d=-108$) and $\Q(\zeta_3)$ ($d=-3$) constrain $e$ and $f$.` : R`Factor $x^3-2$ and $x^2+x+1$ mod $${p}$.`,
            why: p === 2 ? [R`$x^3-2$ is Eisenstein at $2$, so $2$ is totally ramified in $\Q(\sqrt[3]2)$ and $3\mid e$.`, R`$x^2+x+1$ is irreducible mod $2$, so $2$ is inert in $\Q(\zeta_3)$ and $2\mid f$.`, R`$efg=6$ forces $e=3$, $f=2$, $g=1$.`]
              : p === 3 ? [R`$3\mid-3$ ramifies in $\Q(\zeta_3)$, so $2\mid e$.`, R`$(x-1)^3-2=x^3-3x^2+3x-3$ is Eisenstein at $3$, so $3$ is totally ramified in $\Q(\sqrt[3]2)$ and $3\mid e$.`, R`So $6\mid e$, giving $e=6$ and $f=g=1$.`]
                : [R`$${p}\nmid6$, so $e=1$ and $f$ is the order of Frobenius in $S_3$.`, p % 3 === 2 ? R`$${p}\equiv2\pmod3$, so $x^2+x+1$ is irreducible mod $${p}$ and Frobenius acts nontrivially on $\zeta_3$. It is a transposition: $f=2$.` : a[1] === 1 ? R`$${p}\equiv1\pmod3$ and $2^{${(p - 1) / 3}}\equiv1\pmod{${p}}$, so $2$ is a cube and $x^3-2$ has $3$ roots. Frobenius is trivial: $f=1$.` : R`$${p}\equiv1\pmod3$, so Frobenius fixes $\zeta_3$. $2^{${(p - 1) / 3}}\not\equiv1\pmod{${p}}$, so $2$ isn't a cube and Frobenius is a $3$-cycle: $f=3$.`, R`$g=6/(${a[0]}\cdot${a[1]})=${a[2]}$.`],
          };
        },
        (r) => {
          const d = r.pick([-1, 2, -2, 3, -3, 5, -7, 6, -6, 13, -11]), D = DK(d), N = Math.abs(D), S = [], V = []; for (let a = 1; a < N; a++) if (f.gcd(a, N) === 1) { let p = a; while (!f.isPrime(p) || D % p === 0) p += N; if (kr(D, p) === 1) S.push(a); let q = p + N; while (!f.isPrime(q)) q += N; const [t, m] = om(d); if (rootsMod([1, -t, m], q).length === 2) V.push(a); }
          return {
            lv: 2, q: R`For which residues $a$ mod $${N}$ (with $0<a<${N}$, $\gcd(a,${N})=1$) do primes $p\equiv a$ split in $\Q(${sq(d)})$? List them.`, set: S, v: V, hint: R`$d_K=${D}$, and splitting depends only on $p$ mod $|d_K|$. Test one prime in each class, or use quadratic reciprocity.`,
            why: [R`$p\nmid${D}$ splits iff the quadratic character $\left(\frac{${D}}{p}\right)$ is $1$. By quadratic reciprocity this depends only on $p$ mod $${N}$.`, R`The character is a nontrivial homomorphism $(\Z/${N})^\times\to\{\pm1\}$, so exactly half of the $${phi(N)}$ classes work.`, R`Testing a prime in each class gives $${S.join(",")}$.`],
          };
        },
        {
          lv: 2, q: R`$L/K$ is a Galois extension of number fields with group $G$, $\mathfrak P$ a prime of $L$ over $\mathfrak p$, $D$ and $I$ its decomposition and inertia groups. Which are true?`,
          multi: [[R`$[G:D]$ is the number of primes over $\mathfrak p$`, true], [R`$D/I$ is cyclic`, true], [R`$|I|=e$`, true], [R`If $G$ isn't cyclic, then some unramified $\mathfrak p$ of $K$ is inert in $L$`, false], [R`If $G$ is abelian, $D$ depends only on $\mathfrak p$`, true], [R`$D$ is always normal in $G$`, false]],
          hint: R`If $\mathfrak p$ is inert and unramified, what are $I$ and $D$?`,
          why: [R`$G$ acts transitively on primes over $\mathfrak p$ with stabilizer $D$, and $D/I\cong\Gal$ of finite fields, which is cyclic. $|D|=ef$, $|I|=e$.`, R`Inert and unramified means $I=1$ and $D=G$, so $G=D/I$ would be cyclic. So if $G$ isn't cyclic, no unramified prime is inert.`, R`Primes over $\mathfrak p$ have conjugate decomposition groups. They are equal if $G$ is abelian, but in $S_3$ a group $D$ of order $2$ isn't normal.`],
        },
        {
          lv: 2, q: R`Claim: $2$ ramifies in $K=\Q(\sqrt5)$. Where does this argument fail?`,
          mc: [R`$K=\Q(\alpha)$ with $\alpha=\sqrt5$, a root of $f=x^2-5$.`, R`Mod $2$: $x^2-5\equiv x^2+1\equiv(x+1)^2$.`, R`The factorization of $f$ mod $2$ gives the factorization of $(2)$, so $(2)=\mathfrak p^2$.`, R`So $2$ is ramified in $K$.`], keep: true, ans: 2,
          hint: R`What hypothesis on $[\mathcal O_K:\Z[\alpha]]$ is missing?`,
          why: [R`Dedekind-Kummer needs $2\nmid[\mathcal O_K:\Z[\sqrt5]]$, but that index is $2$.`, R`Use $\omega=\frac{1+\sqrt5}2$ instead: $x^2-x-1$ is irreducible mod $2$.`, R`So $2$ is inert. This agrees with $d_K=5$ being odd.`],
        },
        (r) => {
          let a, b; do { [a, b] = r.sample([2, 3, 5, 7, 13, -1, -3, -2, -7, 11, 17], 2); } while (a * b < 0 && isSq(-a * b)); const s = (n) => { let o = Math.sign(n); f.factor(Math.abs(n)).forEach(([p, e]) => { if (e % 2) o *= p; }); return o; }, c = s(a * b), Ds = [a, b, c].map(DK), S = [...new Set(Ds.flatMap((D) => f.factor(Math.abs(D)).map((x) => x[0])))].sort((x, y) => x - y), T = Array.from({ length: 30 }, (_, i) => i + 2).filter((p) => f.isPrime(p) && (Ds[0] * Ds[1] * Ds[2]) % p === 0);
          return {
            lv: 2, q: R`Which prime numbers ramify in $\Q(${sq(a)},${sq(b)})$?`, set: S, v: T, hint: R`$p$ ramifies in a compositum if and only if it ramifies in one of the fields.`,
            why: [R`$\Q(${sq(a)})$ has discriminant $${Ds[0]}$ and $\Q(${sq(b)})$ has discriminant $${Ds[1]}$.`, R`A compositum of unramified extensions is unramified, so the ramified primes are those dividing $${Ds[0]}$ or $${Ds[1]}$.`, R`That gives $${S.join(",")}$.`],
          };
        },
        {
          lv: 3, q: R`Let $L/K$ be a finite Galois extension of number fields with group $G$, and $\mathfrak p$ a nonzero prime of $\mathcal O_K$. Prove that $G$ acts transitively on the primes of $\mathcal O_L$ over $\mathfrak p$, and deduce that they all have the same $e$ and $f$.`,
          hint: R`If $\mathfrak Q$ isn't in the orbit of $\mathfrak P$, use CRT to find $x\in\mathfrak Q$ outside every $\sigma(\mathfrak P)$. Then take its norm.`,
          proof: {
            model: [R`Suppose $\mathfrak P,\mathfrak Q$ lie over $\mathfrak p$ and $\mathfrak Q\neq\sigma(\mathfrak P)$ for all $\sigma\in G$. These are distinct maximal ideals, so by CRT there is $x\in\mathcal O_L$ with $x\equiv0\pmod{\mathfrak Q}$ and $x\equiv1\pmod{\sigma(\mathfrak P)}$ for every $\sigma$.`, R`Let $y=N_{L/K}(x)=\prod_{\tau\in G}\tau(x)\in\mathcal O_K$. One factor is $x\in\mathfrak Q$, so $y\in\mathfrak Q\cap\mathcal O_K=\mathfrak p\subseteq\mathfrak P$.`, R`For each $\tau$, $x\notin\tau^{-1}(\mathfrak P)$, so $\tau(x)\notin\mathfrak P$. As $\mathfrak P$ is prime, $y=\prod\tau(x)\notin\mathfrak P$, a contradiction. So the action is transitive.`, R`Let $\mathfrak Q=\sigma(\mathfrak P)$. $\sigma$ fixes $\mathfrak p\mathcal O_L$, so applying it to $\mathfrak p\mathcal O_L=\prod\mathfrak P_i^{e_i}$ and using unique factorization shows $\mathfrak Q$ and $\mathfrak P$ have the same exponent.`, R`$\sigma$ induces an isomorphism $\mathcal O_L/\mathfrak P\to\mathcal O_L/\mathfrak Q$ over $\mathcal O_K/\mathfrak p$, so the residue degrees agree.`],
            rubric: [R`Uses CRT to choose $x$ in $\mathfrak Q$ and outside all conjugates of $\mathfrak P$`, R`Takes the norm and shows it lies in $\mathfrak p$`, R`Derives a contradiction from primality of $\mathfrak P$`, R`Deduces equal $e$ from unique factorization and equal $f$ from the induced isomorphism`],
          },
        },
      ],
    },

    /* ============================================================ */
    classgp: {
      guide: {
        ideas: [
          R`The **class group** $\operatorname{Cl}(K)$ is nonzero fractional ideals modulo principal ones. It is finite, of order $h_K$. $h_K=1$ if and only if $\mathcal O_K$ is a PID, if and only if it is a UFD.`,
          R`**Minkowski.** Every ideal class contains an integral ideal of norm at most $M_K=\frac{n!}{n^n}\left(\frac4\pi\right)^{r_2}\sqrt{|d_K|}$.`,
          R`So $\operatorname{Cl}(K)$ is generated by the primes $\mathfrak p$ with $N(\mathfrak p)\le M_K$. For quadratic fields $M_K=\frac12\sqrt{d_K}$ (real) or $\frac2\pi\sqrt{|d_K|}$ (imaginary).`,
          R`For $D<0$ a fundamental discriminant, $h$ is the number of **reduced forms** $ax^2+bxy+cy^2$: $b^2-4ac=D$, $|b|\le a\le c$, and $b\ge0$ if $|b|=a$ or $a=c$.`,
          R`Imaginary quadratic fields with $h=1$: $d=-1,-2,-3,-7,-11,-19,-43,-67,-163$.`,
        ],
        approach: [
          R`Compute $M_K$ and factor each prime $p\le M_K$. Inert primes are principal and can be dropped.`,
          R`Find relations by factoring $(\alpha)$ for elements $\alpha$ of small norm, such as $a+\sqrt d$ with $a=0,1,2,\dots$.`,
          R`Show the remaining ideals aren't principal by showing a norm equation $|N(\alpha)|=N(\mathfrak a)$ has no solution.`,
          R`To solve $y^3=x^2+k$: factor in $\Q(\sqrt{-k})$, show the factors are coprime ideals, deduce each is a cube, and use $3\nmid h$.`,
        ],
        ex: [{
          q: R`Find the class group of $\Q(\sqrt{-14})$.`,
          s: [R`$d_K=-56$ and $M_K\approx4.76$, so consider $p=2,3$. $(2)=\mathfrak p_2^2$ and $(3)=\mathfrak p_3\bar{\mathfrak p}_3$.`, R`$a^2+14b^2=2$ and $=3$ have no solutions, so these are not principal.`, R`$N(2+\sqrt{-14})=18$, and $3\nmid2+\sqrt{-14}$, so $(2+\sqrt{-14})=\mathfrak p_2\mathfrak p_3^2$ for one choice of $\mathfrak p_3$. So $[\mathfrak p_3]^2=[\mathfrak p_2]^{-1}=[\mathfrak p_2]$, of order $2$.`],
          a: R`$\Z/4$, generated by $[\mathfrak p_3]$`,
        }],
        traps: [
          R`Minkowski gives an **ideal** of small norm in each class, not a prime. Primes of small norm generate the group, but needn't hit every class.`,
          R`For real quadratic fields the norm equation is $a^2-db^2=\pm m$. Both signs count.`,
          R`$\mathfrak p^2$ principal doesn't make $\mathfrak p$ principal.`,
        ],
        fig: fig.draw(300, 160, (() => {
          const it = [], s = 24, h = 24 * Math.sqrt(5), X = (x) => 150 + x * s, Y = (y) => 82 - y * h;
          for (let i = -5; i <= 5; i++) for (let j = -1; j <= 1; j++) it.push(P.dot(X(i), Y(j), "", { c: f.mod(i - j, 2) === 0 ? 2 : 0, r: f.mod(i - j, 2) === 0 ? 4 : 2 }));
          it.push(P.text(X(0) + 10, Y(0) + 12, "0"), P.text(X(2) + 4, Y(0) + 13, "2", { c: 2 }), P.text(X(1) + 4, Y(1) - 12, "1+√−5", { c: 2, size: 12 })); return it;
        })(), "The ideal (2, 1+sqrt(-5)) as a sublattice of Z[sqrt(-5)]"),
        figcap: R`$(2,1+\sqrt{-5})$ inside $\Z[\sqrt{-5}]$. It isn't a rotated, scaled copy of the full lattice, so it isn't principal.`,
      },
      qs: [
        (r) => {
          const d = r.pick([-5, -6, -10, -13, -14, -15, -19, -21, -22, -23, -31, -43, -47, 10, 15, 19, 29, 37, 53, 61, 65, 79, 82]), D = DK(d), M = d < 0 ? (2 / Math.PI) * Math.sqrt(-D) : Math.sqrt(D) / 2, S = []; for (let p = 2; p <= M; p++) if (f.isPrime(p) && kr(D, p) !== -1) S.push(p);
          if (!S.length) return { q: R`For $K=\Q(${sq(d)})$, what does Minkowski's bound show?`, mc: [R`$h_K=1$`, R`$h_K=2$`, R`Nothing until primes up to $${Math.ceil(M) + 4}$ are checked`, R`$h_K$ is even`], hint: R`$d_K=${D}$. Find the bound, then see which primes below it aren't inert.`, why: [R`$M_K=${d < 0 ? R`\frac2\pi\sqrt{${-D}}` : R`\frac12\sqrt{${D}}`}\approx${f.num(M, 2)}$.`, M < 2 ? R`No prime is at most $${f.num(M, 2)}$.` : R`Every prime $p\le${f.num(M, 2)}$ is inert, so $(p)$ is the only prime above it and it is principal.`, R`So the class group is trivial and $h_K=1$.`] };
          return {
            q: R`For $K=\Q(${sq(d)})$, list the primes $p$ up to the Minkowski bound that are **not inert**. (These are the ones whose prime ideals you must examine.)`, set: S, v: S.length ? Array.from({ length: 12 }, (_, i) => i + 2).filter((p) => f.isPrime(p) && (d < 0 ? p * p * Math.PI ** 2 <= -4 * D : 4 * p * p <= D) && rootsMod([1, -om(d)[0], om(d)[1]], p).length > 0) : undefined,
            hint: R`$d_K=${D}$. The bound is ${d < 0 ? R`$\frac2\pi\sqrt{|d_K|}$` : R`$\frac12\sqrt{d_K}$`}.`,
            why: [R`$M_K=${d < 0 ? R`\frac2\pi\sqrt{${-D}}` : R`\frac12\sqrt{${D}}`}\approx${f.num(M, 2)}$, so check primes up to $${Math.floor(M)}$.`, Array.from({ length: Math.floor(M) }, (_, i) => i + 1).filter(f.isPrime).map((p) => R`$${p}$ ${["is inert", "ramifies", "splits"][kr(D, p) + 1]}`).join("; ") + ".", R`Not inert: $${S.join(",")}$.`],
          };
        },
        (r) => {
          const D = r.pick([-15, -20, -23, -24, -31, -35, -39, -40, -47, -51, -52, -55, -56, -59, -68, -71, -79, -83, -84, -87, -88, -91, -95, -104, -43, -67]), F = forms(D), n = -D; let s = 0; for (let k = 1; k < n; k++) if (f.gcd(k, n) === 1) s += k * krn(D, k);
          const ft = ([a, b, c]) => "(" + [a, b, c].join(",") + ")";
          return {
            lv: 2, q: R`Count reduced forms to find the class number of the imaginary quadratic field of discriminant $${D}$.`, a: F.length, v: -s / n, hint: R`$a\le\sqrt{${n}/3}$, so $a\le${Math.floor(Math.sqrt(n / 3))}$, and $b\equiv${n % 2}\pmod2$.`,
            why: [R`Reduced: $|b|\le a\le c$, $b^2-4ac=${D}$, with $b\ge0$ when $|b|=a$ or $a=c$. Then $3a^2\le${n}$, so $a\le${Math.floor(Math.sqrt(n / 3))}$.`, R`For each $a$ and each $b\equiv D\pmod2$, check whether $4a\mid b^2+${n}$.`, R`The forms $(a,b,c)$ are $${F.map(ft).join(R`,\ `)}$, so $h=${F.length}$.`],
          };
        },
        (r) => {
          const [D, p] = r.pick([[-23, 2], [-23, 3], [-20, 3], [-56, 3], [-56, 5], [-47, 2], [-47, 3], [-31, 2], [-39, 2], [-84, 5], [-71, 2], [-55, 2], [-24, 5], [-104, 3], [-95, 2]]);
          const rep = (n) => { for (let y = 0; y * y * -D <= 4 * n; y++) { const t = 4 * n + D * y * y; if (isSq(t)) { const u = Math.round(Math.sqrt(t)); if ((u - D * y) % 2 === 0 && !(u % p === 0 && y % p === 0)) return [u, y]; } } return null; }; let k = 1; while (!rep(p ** k)) k++; const h = forms(D).length, d = D % 4 === 0 ? D / 4 : D, [u, y] = rep(p ** k), g = D % 4 === 0 ? [u / 2, y] : null;
          return {
            lv: 3, q: R`$K=\Q(${sq(d)})$ has class number $${h}$, and $${p}$ splits as $\mathfrak p\bar{\mathfrak p}$. What is the order of $[\mathfrak p]$ in the class group?`, a: k, v: h % k === 0 && kr(D, p) === 1 ? k : NaN,
            hint: R`$\mathfrak p^k$ is principal iff some $\alpha\in\mathcal O_K$, not divisible by $${p}$, has norm $${p}^k$.`,
            why: [R`If $\mathfrak p^k=(\alpha)$, then $N(\alpha)=${p}^k$ and $${p}\nmid\alpha$. Conversely an $\alpha$ not divisible by $${p}$ with $N(\alpha)=${p}^k$ generates $\mathfrak p^k$ or $\bar{\mathfrak p}^k$.`, R`${g ? R`Norms are $a^2+${-d}b^2$.` : R`Norms are $\frac{a^2+${-d}b^2}4$ with $a\equiv b\pmod2$.`} ${k > 1 ? R`There is no such element of norm $${p}^j$ for $j<${k}$ (and the order divides $${h}$).` : ""}`, R`$${p}^{${k}}=${p ** k}$ is the norm of $${g ? qn(g[0], g[1], d) : R`\frac{${qn(u, y, d)}}2`}$. So the order is $${k}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements about class groups are true?`,
          multi: [[R`If $h_K=1$ then $\mathcal O_K$ is a UFD`, true], [R`If $I^m$ is principal and $\gcd(m,h_K)=1$, then $I$ is principal`, true], [R`Every ideal class contains a prime of norm at most the Minkowski bound`, false], [R`For every ideal $I$, $I^{h_K}$ is principal`, true], [R`$h_K=1$ for every real quadratic field`, false]],
          hint: R`The trivial class contains $\mathcal O_K$, of norm $1$. Does it contain a small prime?`,
          why: [R`$h=1$ means PID, hence UFD. $[I]^{h}=1$ by Lagrange, and an element whose order divides both $m$ and $h$ is trivial.`, R`Minkowski provides an integral ideal of small norm, not a prime. For $\Q(i)$ the bound is about $1.27$, below every prime.`, R`$\Q(\sqrt{10})$ has class number $2$: $a^2-10b^2=\pm2$ has no solution mod $5$.`],
        },
        {
          lv: 3, q: R`Order the steps solving $x^2+5=y^3$ in integers, given that $\Q(\sqrt{-5})$ has class number $2$.`,
          order: [R`Mod $4$: $y$ even would give $x^2\equiv3$. So $y$ is odd and $x$ is even. Also $5\nmid y$, since otherwise $5\mid x$ and $25\mid y^3-x^2=5$.`, R`In $\Z[\sqrt{-5}]$, $(x+\sqrt{-5})(x-\sqrt{-5})=(y)^3$. A prime dividing both factors divides $2\sqrt{-5}$ and $y$. Its norm would divide powers of $20$ and of $y$, but $y$ is prime to $10$. So the factors are coprime.`, R`By unique factorization of ideals, $(x+\sqrt{-5})=\mathfrak a^3$.`, R`$\mathfrak a^3$ is principal and $3\nmid2$, so $\mathfrak a=(a+b\sqrt{-5})$. The units are $\pm1$, both cubes.`, R`Compare coefficients of $\sqrt{-5}$: $1=b(3a^2-5b^2)$. So $b=\pm1$ and $3a^2=5\pm1$, which is impossible. There are no solutions.`],
          why: [R`The congruences make $y$ prime to $10$, which is what coprimality of the factors needs.`, R`Coprime ideals whose product is a cube are cubes. The class number then turns an ideal cube into an element cube.`, R`$b=1$: $3a^2=6$. $b=-1$: $3a^2=4$. Neither has an integer solution.`],
        },
        {
          lv: 2, q: R`Claim: $\Q(\sqrt{-5})$ has class number $1$. Where does this argument fail?`,
          mc: [R`$M_K=\frac2\pi\sqrt{20}\approx2.85$, so the class group is generated by primes above $2$.`, R`$2$ ramifies: $(2)=\mathfrak p^2$ with $\mathfrak p=(2,1+\sqrt{-5})$.`, R`$\mathfrak p^2$ is principal, so $\mathfrak p$ is principal.`, R`So every class is trivial and $h=1$.`], keep: true, ans: 2,
          hint: R`Is there an element of norm $2$?`,
          why: [R`$\mathfrak p^2=(2)$ only says the class of $\mathfrak p$ has order $1$ or $2$.`, R`A generator of $\mathfrak p$ would have norm $2=a^2+5b^2$, which is impossible. So the order is $2$.`, R`Hence $h=2$.`],
        },
        {
          lv: 2, q: R`For which of these $d$ is $\mathcal O_{\Q(\sqrt d)}$ a UFD?`,
          multi: [[R`$d=-19$`, true], [R`$d=-163$`, true], [R`$d=-5$`, false], [R`$d=-23$`, false], [R`$d=2$`, true], [R`$d=10$`, false]],
          hint: R`For imaginary fields recall the list of nine. For real ones compute $\frac12\sqrt{d_K}$.`,
          why: [R`$-19$ and $-163$ are in the list of nine imaginary quadratic fields with $h=1$.`, R`$h(-5)=2$ and $h(-23)=3$ (reduced forms $(1,1,6)$, $(2,\pm1,3)$).`, R`$d=2$: $M_K=\frac12\sqrt8<2$, so $h=1$. $d=10$: $(2)=\mathfrak p^2$ and $a^2-10b^2=\pm2$ has no solution mod $5$, so $h>1$.`],
        },
        {
          lv: 3, q: R`Prove that $K=\Q(\sqrt{-5})$ has class group $\Z/2$, using Minkowski's bound.`,
          hint: R`$M_K<3$, so only primes above $2$ matter.`,
          proof: {
            model: [R`$-5\equiv3\pmod4$, so $\mathcal O_K=\Z[\sqrt{-5}]$ and $d_K=-20$. With $n=2$, $r_2=1$: $M_K=\frac{2!}{2^2}\cdot\frac4\pi\sqrt{20}=\frac2\pi\sqrt{20}<3$, because $4\cdot20=80<9\cdot9.8<9\pi^2$.`, R`So every ideal class contains an integral ideal of norm $1$ or $2$. Norm $1$ is $\mathcal O_K$. An ideal of norm $2$ is a prime containing $2$.`, R`$x^2+5\equiv(x+1)^2\pmod2$, so by Dedekind-Kummer $(2)=\mathfrak p^2$ with $\mathfrak p=(2,1+\sqrt{-5})$, and $\mathfrak p$ is the only prime above $2$. Hence the classes are $[\mathcal O_K]$ and $[\mathfrak p]$, so $h\le2$.`, R`If $\mathfrak p=(a+b\sqrt{-5})$ with $a,b\in\Z$, then $a^2+5b^2=N(\mathfrak p)=2$. If $b\ne0$ the left side is at least $5$. If $b=0$, $a^2=2$. Both are impossible, so $[\mathfrak p]\neq1$.`, R`Therefore $h=2$ and $\operatorname{Cl}(K)\cong\Z/2$, generated by $[\mathfrak p]$.`],
            rubric: [R`Correct ring of integers, discriminant and Minkowski bound`, R`Reduces to ideals of norm at most $2$`, R`Factors $(2)$ correctly`, R`Shows $\mathfrak p$ isn't principal using the norm form`],
          },
        },
      ],
    },

    /* ============================================================ */
    units: {
      guide: {
        ideas: [
          R`**Dirichlet.** $\mathcal O_K^\times\cong\mu_K\times\Z^{r}$ with $r=r_1+r_2-1$, where $\mu_K$ is the finite cyclic group of roots of unity in $K$.`,
          R`The **log map** $u\mapsto(\log|\sigma(u)|^{n_\sigma})_\sigma$, over the $r_1+r_2$ places ($n_\sigma=1$ real, $2$ complex), has kernel $\mu_K$ and image a lattice in the hyperplane of vectors with sum $0$.`,
          R`**Real quadratic:** $\mathcal O_K^\times=\{\pm\varepsilon^n\}$, where $\varepsilon>1$ is the fundamental unit, the smallest unit greater than $1$. Units are solutions of $a^2-db^2=\pm1$ (or $\pm4$, with halves, if $d\equiv1\pmod4$).`,
          R`**Imaginary quadratic:** finite unit group. $\mu_K$ has $4$ elements for $\Q(i)$, $6$ for $\Q(\sqrt{-3})$ and $2$ otherwise.`,
          R`$\mathcal O_K[\frac1N]^\times$ has rank $r_1+r_2-1+\#\{\mathfrak p\mid N\}$ (**$S$-units**).`,
        ],
        approach: [
          R`Find $(r_1,r_2)$ by counting real roots, and read off the rank.`,
          R`Fundamental unit of $\Q(\sqrt d)$: for $b=1,2,3,\dots$ test whether $db^2\pm1$ is a square ($db^2\pm4$ if $d\equiv1\pmod4$). The first hit (with the smaller square if both signs work) is it.`,
          R`$\zeta_m\in K$ forces $\varphi(m)\mid[K:\Q]$. A real embedding forces $\mu_K=\{\pm1\}$.`,
          R`To build units, look at ratios of elements generating the same ideal, such as $\frac{1-\zeta^a}{1-\zeta}$.`,
        ],
        ex: [{
          q: R`Find all units of $\Z[\sqrt2]$.`,
          s: [R`$r_1=2$, $r_2=0$, so the rank is $1$ and the roots of unity are $\pm1$.`, R`$b=1$: $2\cdot1-1=1=1^2$, so $1+\sqrt2$ is a unit of norm $-1$, and it is the smallest one greater than $1$.`],
          a: R`$\pm(1+\sqrt2)^n$, $n\in\Z$`,
        }],
        traps: [
          R`The smallest solution of $x^2-dy^2=1$ may be the **square** of the fundamental unit. $3+2\sqrt2=(1+\sqrt2)^2$.`,
          R`If $d\equiv1\pmod4$, check half-integers. For $d=5$, $\varepsilon=\frac{1+\sqrt5}2$, not $2+\sqrt5$.`,
          R`Count complex embeddings in pairs. The rank is $r_1+r_2-1$, not $n-1$.`,
        ],
        fig: fig.plot({ x: [-4, 4], y: [-4, 4], nonum: true, w: 230, h: 230, fns: [{ f: (x) => 1 / x, c: 1 }, { f: (x) => -1 / x, c: 2 }], pts: [[1, 1, "1", { c: 1 }], [2.414, -0.414, "1+√2", { c: 2, dy: 14 }], [-0.414, 2.414, "", { c: 2 }], [-1, -1, "", { c: 1 }], [-2.414, 0.414, "", { c: 2 }], [0.414, -2.414, "", { c: 2 }]], alt: "Units of Z[sqrt 2] on the hyperbolas xy = 1 and xy = -1" }),
        figcap: R`Units of $\Z[\sqrt2]$ embedded by $(\sigma_1,\sigma_2)$ lie on $xy=\pm1$.`,
      },
      qs: [
        (r) => {
          const t = r.int(0, 2); let q, a, w, v;
          if (t === 0) { const n = r.int(3, 9), m = r.pick([2, 3, 5]) * r.pick([1, -1]), r1 = n % 2 ? 1 : m > 0 ? 2 : 0, r2 = (n - r1) / 2; let c = 0; for (let x = -4.003; x < 4; x += 0.01) if ((x ** n - m) * ((x + 0.01) ** n - m) < 0) c++; q = R`K=\Q(\alpha),\ \alpha^{${n}}=${m}`; a = r1 + r2 - 1; v = (n + c) / 2 - 1; w = [R`$x^{${n}}${f.sg(-m)}$ has $${r1}$ real root${r1 === 1 ? "" : "s"}, so $(r_1,r_2)=(${r1},${r2})$.`]; }
          else if (t === 1) { const n = r.pick([5, 7, 8, 9, 11, 12, 13, 15, 16, 20, 24]); q = R`K=\Q(\zeta_{${n}})`; a = phi(n) / 2 - 1; v = (() => { let c = 0; for (let k = 1; k < n / 2; k++) if (f.gcd(k, n) === 1) c++; return c - 1; })(); w = [R`$[K:\Q]=\varphi(${n})=${phi(n)}$ and $K$ has no real embedding, so $(r_1,r_2)=(0,${phi(n) / 2})$.`]; }
          else { const [x, y] = r.sample([2, 3, 5, 7, 11], 2), s = r.bool(); q = s ? R`K=\Q(\sqrt{${x}},\sqrt{${y}})` : R`K=\Q(\sqrt{${x}},\sqrt{-${y}})`; a = s ? 3 : 1; v = s ? 4 - 1 : 2 - 1; w = [s ? R`All $4$ embeddings are real: $(r_1,r_2)=(4,0)$.` : R`$\sqrt{-${y}}$ is never real, so $(r_1,r_2)=(0,2)$.`]; }
          return { q: R`What is the rank of $\mathcal O_K^\times$ for $${q}$?`, a, v, hint: R`Find $(r_1,r_2)$.`, why: [...w, R`Dirichlet: the rank is $r_1+r_2-1=${a}$.`] };
        },
        (r) => {
          const d = r.pick([2, 3, 6, 7, 10, 11, 14, 15, 19, 22, 23, 26, 30, 34, 35, 38, 39, 42]), [a, b, s] = fund(d);
          /* continued fraction check */
          let m = 0, D = 1, c = Math.floor(Math.sqrt(d)); const c0 = c; let p0 = 1, p1 = c, q0 = 0, q1 = 1; while (Math.abs(p1 * p1 - d * q1 * q1) !== 1) { m = D * c - m; D = (d - m * m) / D; c = Math.floor((c0 + m) / D); [p0, p1] = [p1, c * p1 + p0]; [q0, q1] = [q1, c * q1 + q0]; }
          return {
            lv: 2, q: R`Find the fundamental unit $\varepsilon=a+b\sqrt{${d}}>1$ of $\Z[\sqrt{${d}}]$.`, a: [a, b], labels: ["a", "b"], v: [p1, q1], hint: R`Try $b=1,2,3,\dots$ until $${d}b^2+1$ or $${d}b^2-1$ is a square.`,
            why: [R`$${d}\equiv${d % 4}\pmod4$, so $\mathcal O_K=\Z[\sqrt{${d}}]$ and units satisfy $a^2-${d}b^2=\pm1$.`, b > 1 ? R`For $b<${b}$ neither $${d}b^2+1$ nor $${d}b^2-1$ is a square.` : R`$b=1$ already works.`, R`$b=${b}$: $${d}\cdot${b * b}${f.sg(s)}=${a * a}=${a}^2$. So $\varepsilon=${a}+${f.co(b)}\sqrt{${d}}$, of norm $${-(-s)}$.`],
          };
        },
        (r) => {
          const n = r.int(5, 36), q = r.bool(0.3), d = r.pick([-1, -3, -2, -7, 5, 2]); if (q) { const a = d === -1 ? 4 : d === -3 ? 6 : 2; return { q: R`How many roots of unity are in $\Q(${sq(d)})$?`, a, v: (() => { let b = 2; for (const [m, e] of [[3, -3], [4, -1], [6, -3]]) if (e === d) b = Math.max(b, m); return b; })(), hint: R`$\zeta_m\in K$ needs $\varphi(m)\mid2$.`, why: [R`$\varphi(m)\le2$ only for $m=1,2,3,4,6$.`, R`$\Q(\zeta_4)=\Q(i)$ and $\Q(\zeta_3)=\Q(\zeta_6)=\Q(\sqrt{-3})$.`, d === -1 ? R`$K=\Q(i)$ contains $\pm1,\pm i$: $4$.` : d === -3 ? R`$K=\Q(\sqrt{-3})$ contains the sixth roots of unity: $6$.` : R`$K$ is neither of these, so only $\pm1$: $2$.`] }; }
          const a = n % 2 ? 2 * n : n; let v = 1; for (let m = 1; m <= 3 * n; m++) if (f.lcm(m, n) <= 4 * n && phi(f.lcm(m, n)) === phi(n)) v = Math.max(v, m);
          return { q: R`How many roots of unity are in $\Q(\zeta_{${n}})$?`, a, v, hint: R`If $\zeta_m$ is also there, so is $\zeta_{\operatorname{lcm}(m,${n})}$. Compare degrees.`, why: [R`$\zeta_m\in\Q(\zeta_{${n}})$ iff $\varphi(\operatorname{lcm}(m,${n}))=\varphi(${n})$.`, n % 2 ? R`$${n}$ is odd and $\varphi(2\cdot${n})=\varphi(${n})$: indeed $-\zeta_{${n}}$ has order $${2 * n}$.` : R`$${n}$ is even, and any proper multiple has larger $\varphi$.`, R`So $\mu_K$ is cyclic of order $${a}$.`] };
        },
        (r) => {
          const d = r.pick([-5, -7, -23, -1, 2, 3, 5, 7, 10, 13]), ps = r.sample([2, 3, 5, 7, 11], 2).sort((x, y) => x - y), N = ps[0] * ps[1], D = DK(d), c = ps.map((p) => (kr(D, p) === 1 ? 2 : 1)), a = (d > 0 ? 1 : 0) + c[0] + c[1];
          return {
            lv: 2, q: R`Let $K=\Q(${sq(d)})$. What is the rank of the unit group of $\mathcal O_K[\frac1{${N}}]$?`, a, v: (d > 0 ? 2 : 1) - 1 + ps.reduce((s, p) => s + (rootsMod([1, -om(d)[0], om(d)[1]], p).length || 1), 0), hint: R`Add the number of primes of $K$ above $${ps[0]}$ and $${ps[1]}$ to the rank of $\mathcal O_K^\times$.`,
            why: [R`$\mathcal O_K^\times$ has rank $${d > 0 ? 1 : 0}$, since $K$ is ${d > 0 ? "real" : "imaginary"} quadratic.`, R`$d_K=${D}$: ${ps.map((p) => R`$${p}$ ${["is inert", "ramifies", "splits"][kr(D, p) + 1]} ($${kr(D, p) === 1 ? 2 : 1}$ prime${kr(D, p) === 1 ? "s" : ""})`).join(", ")}.`, R`Rank $=${d > 0 ? 1 : 0}+${c[0]}+${c[1]}=${a}$. Some power of each prime is principal, so each contributes one new independent unit.`],
          };
        },
        (r) => {
          const d = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 21, 26, 29, 33, 37]), half = d % 4 === 1; let A, B, s; outer: for (B = 1; B < 5000; B++) for (s of [-1, 1]) { const x = d * B * B + (half ? 4 : 1) * s; if (isSq(x)) { A = Math.round(Math.sqrt(x)); break outer; } } const nm = s;
          return {
            lv: 2, q: R`What is the norm of the fundamental unit of $\Q(\sqrt{${d}})$?`, mc: ["$-1$", "$+1$"], keep: true, ans: nm === -1 ? 0 : 1, v: (A * A - d * B * B) / (half ? 4 : 1) === nm, hint: R`Find the smallest $b$ with $${d}b^2\pm${half ? 4 : 1}$ a square. A prime $p\equiv3\pmod4$ dividing $${d}$ settles the matter at once.`,
            why: [half ? R`$${d}\equiv1\pmod4$: units are $\frac{a+b\sqrt{${d}}}2$ with $a^2-${d}b^2=\pm4$.` : R`Units are $a+b\sqrt{${d}}$ with $a^2-${d}b^2=\pm1$.`, R`The first solution is $${half ? (A % 2 === 0 ? R`${A / 2}+${f.co(B / 2)}\sqrt{${d}}` : R`\frac{${A}+${f.co(B)}\sqrt{${d}}}2`) : R`${A}+${f.co(B)}\sqrt{${d}}`}$, since $${A}^2-${d}\cdot${B}^2=${A * A - d * B * B}$.`, nm === -1 ? R`Its norm is $-1$.` : R`Its norm is $+1$, so every unit has norm $+1$.`],
          };
        },
        {
          lv: 2, q: R`Claim: the units of $\Z[\sqrt2]$ are $\pm(3+2\sqrt2)^n$. Where does this argument fail?`,
          mc: [R`The unit group has rank $1$ and torsion $\{\pm1\}$, so units are $\pm\varepsilon^n$ for some $\varepsilon>1$.`, R`$\varepsilon$ is the smallest unit greater than $1$.`, R`Units $a+b\sqrt2$ are exactly the solutions of $a^2-2b^2=1$.`, R`The smallest such solution with $a,b>0$ is $3+2\sqrt2$, so $\varepsilon=3+2\sqrt2$.`], keep: true, ans: 2,
          hint: R`What values can the norm of a unit take?`,
          why: [R`Units satisfy $a^2-2b^2=\pm1$. The sign $-1$ was forgotten.`, R`$1+\sqrt2$ has norm $-1$ and is smaller. In fact $(1+\sqrt2)^2=3+2\sqrt2$.`, R`The set in the claim is the subgroup of units of norm $1$, which has index $2$.`],
        },
        {
          lv: 2, q: R`Let $\lambda:\mathcal O_K^\times\to\R^{r_1+r_2}$ be the log map. Order the steps proving its image is discrete and its kernel is finite.`,
          order: [R`It is enough to show $\lambda^{-1}(B)$ is finite for every bounded set $B$.`, R`If $\lambda(u)\in B$, then every $|\sigma(u)|$ is bounded by a constant $C$ depending only on $B$.`, R`The coefficients of the characteristic polynomial of $u$ are symmetric functions of the $\sigma(u)$, so they are bounded as well.`, R`These coefficients are integers, so only finitely many polynomials occur, hence finitely many $u$.`, R`Taking $B=\{0\}$ shows the kernel is finite, so it consists of roots of unity.`],
          why: [R`Discreteness of the image and finiteness of the kernel are both the statement that preimages of bounded sets are finite.`, R`Bounded conjugates give bounded integer coefficients, and there are finitely many of those.`, R`A finite subgroup of $K^\times$ consists of roots of unity.`],
        },
        {
          lv: 3, q: R`Let $K$ be a real quadratic field, viewed inside $\R$. Assume $\mathcal O_K$ has a unit $u\neq\pm1$. Prove that $\mathcal O_K^\times=\{\pm\varepsilon^n:n\in\Z\}$ for a unique unit $\varepsilon>1$.`,
          hint: R`Show there are finitely many units in $(1,C]$ by bounding the trace. Take the smallest unit above $1$ and divide.`,
          proof: {
            model: [R`One of $\pm u,\pm u^{-1}$ is greater than $1$, so there are units greater than $1$. Fix such a unit $C$.`, R`Let $v\in(1,C]$ be a unit with conjugate $v'$. $vv'=\pm1$, so $|v'|=1/v<1$. Hence $|v+v'|<C+1$, and $v$ is a root of $x^2-tx\pm1$ with $t\in\Z$, $|t|<C+1$. There are finitely many such polynomials, so finitely many such $v$.`, R`So there is a smallest unit $\varepsilon>1$.`, R`Let $w>0$ be a unit. Since $\varepsilon>1$, there is $n\in\Z$ with $\varepsilon^n\le w<\varepsilon^{n+1}$. Then $w\varepsilon^{-n}$ is a unit in $[1,\varepsilon)$. By minimality of $\varepsilon$ it is $1$, so $w=\varepsilon^n$.`, R`If $w<0$, apply this to $-w$. So every unit is $\pm\varepsilon^n$, and conversely all of these are units.`, R`Uniqueness: if $\varepsilon_1>1$ also has this property, then $\varepsilon=\varepsilon_1^k$ and $\varepsilon_1=\varepsilon^l$ with $k,l\ge1$, so $kl=1$ and $\varepsilon=\varepsilon_1$.`],
            rubric: [R`Shows units in a bounded interval $(1,C]$ are finite in number, using integrality of the trace`, R`Takes the least unit above $1$`, R`Uses the division argument $\varepsilon^n\le w<\varepsilon^{n+1}$`, R`Handles negative units and uniqueness`],
          },
        },
      ],
    },

    /* ============================================================ */
    cyclo: {
      guide: {
        ideas: [
          R`$K=\Q(\zeta_n)$ is Galois of degree $\varphi(n)$ with group $(\Z/n)^\times$, where $a$ acts by $\zeta_n\mapsto\zeta_n^a$. Its ring of integers is $\Z[\zeta_n]$.`,
          R`If $p\nmid n$, then $p$ is unramified, $\operatorname{Frob}_p=p\in(\Z/n)^\times$, $f$ is the order of $p$ mod $n$, and $g=\varphi(n)/f$.`,
          R`If $n=p^km$ with $p\nmid m$, then $e=\varphi(p^k)$ and $f$ is the order of $p$ mod $m$. For $n=p^k$, $p$ is totally ramified: $(p)=(1-\zeta)^{\varphi(p^k)}$.`,
          R`For an odd prime $p$, the unique quadratic subfield of $\Q(\zeta_p)$ is $\Q(\sqrt{p^*})$ with $p^*=(-1)^{(p-1)/2}p$. Also $d_{\Q(\zeta_p)}=(-1)^{(p-1)/2}p^{p-2}$.`,
          R`**Kronecker-Weber.** Every finite abelian extension of $\Q$ lies in some $\Q(\zeta_n)$.`,
        ],
        approach: [
          R`For a subfield $F=\Q(\zeta_n)^H$, the prime $p\nmid n$ has residue degree the order of $p$ in $(\Z/n)^\times/H$. It splits completely iff $p$ mod $n$ lies in $H$.`,
          R`Subfields are subgroups of $(\Z/n)^\times$. For $n=p$ the group is cyclic: one subfield for each divisor of $p-1$.`,
          R`Generators of subfields: Gaussian periods $\sum_{h\in H}\zeta^h$ (for $n$ prime).`,
          R`To prove a congruence law, say what Frobenius does to a generator in two ways.`,
        ],
        ex: [{
          q: R`How does $2$ factor in $\Q(\zeta_7)$ and in its subfields?`,
          s: [R`$2$ has order $3$ mod $7$, so $f=3$ and $g=6/3=2$.`, R`The quadratic subfield $\Q(\sqrt{-7})$ is fixed by the subgroup of squares $\{1,2,4\}$, which contains $2$. So $2$ splits there.`, R`The cubic subfield is fixed by $\{\pm1\}$, and $2$ has order $3$ in the quotient. So $2$ is inert there.`],
          a: R`$(2)=\mathfrak p\mathfrak p'$ in $\Q(\zeta_7)$, each of norm $8$`,
        }],
        traps: [
          R`$\Q(\zeta_n)=\Q(\zeta_{2n})$ for $n$ odd, so $2$ doesn't ramify in $\Q(\zeta_{14})$.`,
          R`$\Q(\sqrt3)\not\subset\Q(\zeta_3)$. The right sign is $p^*$: $\Q(\sqrt{-3})=\Q(\zeta_3)$ and $\sqrt3\in\Q(\zeta_{12})$.`,
          R`$\Z[\zeta_n]$ isn't always a UFD. The first prime where it fails is $n=23$.`,
        ],
        fig: lat(260, 190, { k: [130, 14, "ℚ(ζ_{13})"], a: [60, 62, "degree 6"], b: [200, 62, "degree 4"], c: [60, 114, "degree 3"], d: [200, 114, "ℚ(√13)"], q: [130, 168, "ℚ"] }, [["k", "a", "2"], ["k", "b", "3", { off: -12 }], ["a", "c", "2"], ["a", "d", "3"], ["b", "d", "2", { off: -12 }], ["c", "q", "3"], ["d", "q", "2", { off: -12 }]], "Subfields of the 13th cyclotomic field"),
        figcap: R`Subfields of $\Q(\zeta_{13})$, one for each divisor of $12$.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 40), a = (() => { let p = n + 1; while (!f.isPrime(p)) p += n; return p; })();
          return { q: R`What is the smallest prime that splits completely in $\Q(\zeta_{${n}})$?`, a, v: (() => { let p = 2; while (!(f.isPrime(p) && n % p !== 0 && (p - 1) % n === 0) && !(n % 2 === 0 && n % 4 && f.isPrime(p) && p > 2 && (p - 1) % n === 0)) p++; return p; })(), hint: R`$p$ splits completely iff $\operatorname{Frob}_p$ is trivial in $(\Z/${n})^\times$.`, why: [R`Ramified primes don't split completely, so $p\nmid${n}$ ${n % 4 === 2 ? R`(or $p=2$, which needs $2\equiv1$ mod $${n / 2}$, impossible here)` : ""} and $f$ is the order of $p$ mod $${n}$.`, R`$f=1$ iff $p\equiv1\pmod{${n}}$.`, R`The first prime in $${n + 1},${2 * n + 1},${3 * n + 1},\dots$ is $${a}$.`] };
        },
        (r) => {
          let n, p; do { n = r.int(5, 60); p = r.pick([2, 3, 5, 7, 11]); } while (n === p || (n % 4 === 2 && p === 2)); let m = n, k = 0; while (m % p === 0) { m /= p; k++; } const e = k ? phi(p ** k) : 1, F = ordm(p, m), g = phi(n) / (e * F);
          const seen = new Set(); let orb = 0; for (let i = 1; i <= m; i++) if (f.gcd(i, m) === 1 && !seen.has(i % m)) { orb++; let j = i % m; while (!seen.has(j)) { seen.add(j); j = (j * p) % m; } }
          return {
            lv: 2, q: R`Find $e,f,g$ for $p=${p}$ in $\Q(\zeta_{${n}})$.`, a: [e, F, g], labels: ["e", "f", "g"], v: [phi(n) / phi(m), phi(m) / orb, orb], hint: R`Write $${n}=${k ? `${p}^{${k}}\\cdot` : ""}${m}$ with $${p}\nmid${m}$.`,
            why: [k ? R`$${n}=${p}^{${k}}\cdot${m}$, so $e=\varphi(${p}^{${k}})=${e}$.` : R`$${p}\nmid${n}$, so $${p}$ is unramified and $e=1$.`, m === 1 ? R`$m=1$, so $f=1$: $${p}$ is totally ramified.` : R`$f$ is the order of $${p}$ mod $${m}$: $${p}^{${F}}\equiv1\pmod{${m}}$ and no smaller power works. So $f=${F}$.`, R`$g=\varphi(${n})/(ef)=${phi(n)}/${e * F}=${g}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31]), a = p % 4 === 1 ? p : -p; let re = 0, im = 0; for (let k = 1; k < p; k++) { re += leg(k, p) * Math.cos((2 * Math.PI * k) / p); im += leg(k, p) * Math.sin((2 * Math.PI * k) / p); }
          return { q: R`The unique quadratic subfield of $\Q(\zeta_{${p}})$ is $\Q(\sqrt d)$ with $d$ squarefree. Find $d$.`, a, v: re * re - im * im, hint: R`Only $${p}$ ramifies in $\Q(\zeta_{${p}})$, so only $${p}$ may divide the discriminant.`, why: [R`The only prime ramifying in $\Q(\zeta_{${p}})$ is $${p}$, so the subfield's discriminant is $\pm${p}$ up to powers of $${p}$, and $2$ doesn't divide it.`, R`So $d=\pm${p}$ with $d\equiv1\pmod4$.`, R`$${p}\equiv${p % 4}\pmod4$, so $d=${a}$. The Gauss sum $\sum\left(\frac k{${p}}\right)\zeta^k$ is a square root of it.`] };
        },
        (r) => {
          const q = r.pick([7, 11, 13, 19, 29, 31, 37, 41, 43]), ds = Array.from({ length: q - 2 }, (_, i) => i + 2).filter((m) => (q - 1) % m === 0 && m < q - 1), m = r.pick(ds), p = r.pick([2, 3, 5, 7, 11, 13].filter((x) => x !== q)), a = (() => { let k = 1, x = pw(p, (q - 1) / m, q); const y = x; while (x !== 1) { x = (x * y) % q; k++; } return k; })();
          const H = new Set(); for (let x = 1; x < q; x++) H.add(pw(x, m, q)); let v = 1, t = p % q; while (!H.has(t)) { t = (t * p) % q; v++; }
          return {
            lv: 2, q: R`Let $F$ be the subfield of $\Q(\zeta_{${q}})$ of degree $${m}$. What is the residue degree of $${p}$ in $F$?`, a, v, hint: R`It is the order of $${p}$ in $(\Z/${q})^\times$ modulo the subgroup of $${m}$th powers.`,
            why: [R`$F$ is fixed by the subgroup $H$ of index $${m}$ in the cyclic group $(\Z/${q})^\times$, which is the group of $${m}$th powers. So $\Gal(F/\Q)=(\Z/${q})^\times/H$.`, R`$x\in H$ iff $x^{${(q - 1) / m}}\equiv1\pmod{${q}}$, and $${p}^{${(q - 1) / m}}\equiv${pw(p, (q - 1) / m, q)}\pmod{${q}}$.`, a === 1 ? R`So $${p}\in H$: Frobenius is trivial on $F$, the residue degree is $1$ and $${p}$ splits completely.` : R`That number has multiplicative order $${a}$ mod $${q}$, so Frobenius has order $${a}$ on $F$ and the residue degree is $${a}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7, 2]), k = p === 2 ? r.int(2, 5) : p === 3 ? r.int(1, 4) : r.int(1, 2), a = p ** (k - 1) * (p * k - k - 1), s = p ** k === 4 || p % 4 === 3 ? -1 : 1; let v = 0; for (let i = 1; i <= k; i++) v += i * (phi(p ** i) - phi(p ** (i - 1)));
          return {
            lv: 3, q: R`The discriminant of $\Q(\zeta_{${p ** k}})$ is $s\cdot${p}^{c}$ with $s=\pm1$. Find $s$ and $c$.`, a: [s, a], labels: ["s", "c"], v: [(-1) ** (phi(p ** k) / 2), v], hint: R`The sign is $(-1)^{r_2}$. For the exponent use $\operatorname{disc}=\pm N(\Phi'(\zeta))$, or add the conductors of the characters of $(\Z/${p ** k})^\times$.`,
            why: [R`$r_1=0$ and $r_2=\varphi(${p ** k})/2=${phi(p ** k) / 2}$, so $s=(-1)^{${phi(p ** k) / 2}}=${s}$.`, R`$\operatorname{disc}\Q(\zeta_{p^k})=\pm p^{\,p^{k-1}(kp-k-1)}$.`, R`With $p=${p}$, $k=${k}$: $c=${p ** (k - 1)}\cdot(${k * p}-${k}-1)=${a}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`$\Z[\zeta_n]$ is the full ring of integers of $\Q(\zeta_n)$ for every $n$`, true], [R`$\Z[\zeta_n]$ is a UFD for every $n$`, false], [R`$\Q(\sqrt{-15})$ is contained in $\Q(\zeta_{15})$`, true], [R`$\Q(\sqrt[3]2)$ is contained in some $\Q(\zeta_n)$`, false], [R`$2$ ramifies in $\Q(\zeta_{10})$`, false], [R`$\frac{1-\zeta_7^3}{1-\zeta_7}$ is a unit in $\Z[\zeta_7]$`, true]],
          hint: R`Subfields of $\Q(\zeta_n)$ are Galois over $\Q$.`,
          why: [R`$\Z[\zeta_{23}]$ has class number $3$, so it isn't a UFD. $\Q(\zeta_{10})=\Q(\zeta_5)$, where only $5$ ramifies.`, R`$\sqrt{-3},\sqrt5\in\Q(\zeta_{15})$, so $\sqrt{-15}$ is too. $\Q(\sqrt[3]2)$ isn't Galois, so it isn't in an abelian extension.`, R`$\frac{1-\zeta^3}{1-\zeta}=1+\zeta+\zeta^2$, and its inverse $\frac{1-\zeta^{15}}{1-\zeta^3}$ (as $\zeta^{15}=\zeta$) is also a polynomial in $\zeta$.`],
        },
        {
          lv: 3, q: R`$p\neq q$ are odd primes, $p^*=(-1)^{(p-1)/2}p$. Order the steps proving $\left(\frac{p^*}q\right)=\left(\frac qp\right)$.`,
          order: [R`$\Q(\sqrt{p^*})\subset\Q(\zeta_p)$, fixed by the unique subgroup of index $2$ in $(\Z/p)^\times$: the squares.`, R`$q$ is unramified in $\Q(\zeta_p)$ and $\operatorname{Frob}_q$ is $\zeta\mapsto\zeta^q$. So it fixes $\sqrt{p^*}$ iff $q$ is a square mod $p$.`, R`On the other hand, $\operatorname{Frob}_q$ restricts to the Frobenius of $\Q(\sqrt{p^*})$, which is trivial iff $q$ splits there, iff $p^*$ is a square mod $q$ ($q$ is odd and $q\nmid p^*$).`, R`Combining, $q$ is a square mod $p$ iff $p^*$ is a square mod $q$. That is the claim.`],
          why: [R`First place $\sqrt{p^*}$ in the cyclotomic field and identify its subgroup.`, R`Then compute the action of one automorphism, $\operatorname{Frob}_q$, in two ways: by $q$ mod $p$, and by splitting.`, R`Splitting in a quadratic field is a condition mod $q$, which gives the other symbol.`],
        },
        {
          lv: 2, q: R`Claim: $\Q(\sqrt3)\subset\Q(\zeta_3)$. Where does this argument fail?`,
          mc: [R`$\Gal(\Q(\zeta_3)/\Q)\cong(\Z/3)^\times$ has order $2$.`, R`So $\Q(\zeta_3)$ is a quadratic field in which only $3$ ramifies.`, R`A quadratic field in which only $3$ ramifies is $\Q(\sqrt3)$.`, R`So $\Q(\zeta_3)=\Q(\sqrt3)$.`], keep: true, ans: 2,
          hint: R`What is the discriminant of $\Q(\sqrt3)$?`,
          why: [R`$\Q(\sqrt3)$ has discriminant $12$, so $2$ ramifies there too.`, R`The only quadratic field ramified just at $3$ is $\Q(\sqrt{-3})$, with discriminant $-3$. And $\zeta_3=\frac{-1+\sqrt{-3}}2$.`, R`$\Q(\zeta_3)$ isn't real either. The smallest cyclotomic field with $\sqrt3$ is $\Q(\zeta_{12})$.`],
        },
        {
          lv: 3, q: R`Let $p$ be a prime, $\zeta=\zeta_p$ and $K=\Q(\zeta)$. Prove that $[K:\Q]=p-1$ and that $(p)=(1-\zeta)^{p-1}$ in $\mathcal O_K$, with $(1-\zeta)$ prime.`,
          hint: R`Evaluate $1+x+\dots+x^{p-1}=\prod(x-\zeta^k)$ at $x=1$ and compare $1-\zeta^k$ with $1-\zeta$.`,
          proof: {
            model: [R`For $1\le k\le p-1$, $\frac{1-\zeta^k}{1-\zeta}=1+\zeta+\dots+\zeta^{k-1}\in\mathcal O_K$. Choose $l$ with $kl\equiv1\pmod p$. Then $\frac{1-\zeta}{1-\zeta^k}=\frac{1-(\zeta^k)^l}{1-\zeta^k}\in\mathcal O_K$. So $1-\zeta^k=u_k(1-\zeta)$ with $u_k$ a unit.`, R`$1+x+\dots+x^{p-1}=\prod_{k=1}^{p-1}(x-\zeta^k)$. At $x=1$: $p=\prod(1-\zeta^k)=u(1-\zeta)^{p-1}$ with $u$ a unit. So $(p)=(1-\zeta)^{p-1}$.`, R`$(1-\zeta)\ne\mathcal O_K$, since $(p)\neq\mathcal O_K$. Let $\mathfrak P$ be a prime dividing $(1-\zeta)$. Then $\mathfrak P^{p-1}$ divides $(p)$, so $e(\mathfrak P)\ge p-1$.`, R`$\sum e_if_i=[K:\Q]$, so $p-1\le e(\mathfrak P)\le[K:\Q]$. And $[K:\Q]\le p-1$, because $\zeta$ is a root of $1+x+\dots+x^{p-1}$. So $[K:\Q]=p-1=e(\mathfrak P)$.`, R`Then $\sum e_if_i=e(\mathfrak P)$ leaves room for one prime only, with $f=1$: $(p)=\mathfrak P^{p-1}$. Comparing with $(p)=(1-\zeta)^{p-1}$, unique factorization gives $(1-\zeta)=\mathfrak P$.`],
            rubric: [R`Shows $\frac{1-\zeta^k}{1-\zeta}$ is a unit (both it and its inverse are integral)`, R`Evaluates the cyclotomic polynomial at $1$`, R`Uses $\sum ef=n$ to get the degree (or uses Eisenstein for $\Phi_p(x+1)$)`, R`Concludes $(1-\zeta)$ is prime`],
          },
        },
      ],
    },

    /* ============================================================ */
    local: {
      guide: {
        ideas: [
          R`$|x|_p=p^{-v_p(x)}$ is a nonarchimedean absolute value: $|x+y|_p\le\max(|x|_p,|y|_p)$, with equality if $|x|_p\neq|y|_p$. $\Q_p$ is the completion and $\Z_p=\{|x|_p\le1\}=\varprojlim\Z/p^n$ is compact.`,
          R`**Ostrowski.** Every nontrivial absolute value on $\Q$ is equivalent to $|\cdot|_\infty$ or one $|\cdot|_p$. **Product formula:** $|x|_\infty\prod_p|x|_p=1$ for $x\in\Q^\times$.`,
          R`**Hensel.** If $f\in\Z_p[x]$ and $a\in\Z_p$ satisfy $|f(a)|_p<|f'(a)|_p^2$, there is a unique root $\alpha\in\Z_p$ of $f$ with $|\alpha-a|_p<|f'(a)|_p$.`,
          R`**Extensions.** A finite extension $L/\Q_p$ has a unique extension of $|\cdot|_p$, and $[L:\Q_p]=ef$. There is one **unramified** extension of each degree $f$, namely $\Q_p(\zeta_{p^f-1})$. **Totally ramified** ones come from Eisenstein polynomials.`,
          R`$\Q_p^\times\cong p^\Z\times\mu_{p-1}\times(1+p\Z_p)$ for odd $p$. $|\Q_p^\times/(\Q_p^\times)^2|$ is $4$ for odd $p$ and $8$ for $p=2$.`,
        ],
        approach: [
          R`Is $x=p^nu$ a square in $\Q_p$? $n$ must be even, and $u$ a square mod $p$ for $p$ odd, or $u\equiv1\pmod8$ for $p=2$.`,
          R`Solve mod $p$, check the derivative, and lift by Hensel.`,
          R`Valuations of roots: draw the **Newton polygon**, the lower convex hull of $(i,v_p(a_i))$. A segment of slope $-s$ and width $w$ means $w$ roots of valuation $s$.`,
          R`For a number field $K$ and prime $p$: $K\otimes\Q_p\cong\prod_{\mathfrak p\mid p}K_{\mathfrak p}$ with $[K_{\mathfrak p}:\Q_p]=e_{\mathfrak p}f_{\mathfrak p}$.`,
        ],
        ex: [{
          q: R`Is $2$ a square in $\Q_7$? Is $2$ a square in $\Q_5$?`,
          s: [R`$3^2=9\equiv2\pmod7$ and $f'(3)=6\not\equiv0$, so $3$ lifts to a root of $x^2-2$ in $\Z_7$.`, R`Squares mod $5$ are $0,1,4$. $\sqrt2$ would be a unit in $\Z_5$ reducing to a root mod $5$.`],
          a: R`Yes in $\Q_7$, no in $\Q_5$`,
        }],
        traps: [
          R`Hensel needs a simple root (or the stronger inequality). $1$ is a root of $x^2-3$ mod $2$ but $3$ isn't a square in $\Q_2$.`,
          R`High powers of $p$ are **small**: $1+p+p^2+\cdots$ converges to $\frac1{1-p}$.`,
          R`$\Q_p$ has finitely many extensions of each degree, but $\Q$ has infinitely many.`,
        ],
        fig: fig.plot({ x: [-0.4, 4.6], y: [-0.5, 3.6], step: [1, 1], h: 200, w: 290, par: [{ x: (t) => (t < 0.5 ? 4 * t : 2 + 4 * (t - 0.5)), y: (t) => (t < 0.5 ? 3 - 4 * t : 1 - 2 * (t - 0.5)), t: [0, 1], c: 1 }], pts: [[0, 3, ""], [1, 2, ""], [2, 1, ""], [3, 2, ""], [4, 0, ""]], alt: "Newton polygon" }),
        figcap: R`Newton polygon with slopes $-1$ and $-\frac12$: two roots of valuation $1$ and two of valuation $\frac12$.`,
      },
      qs: [
        (r) => {
          const p = r.pick([2, 3, 5, 7, 11]), a = r.int(1, 6), k = r.int(1, 2), q = p ** k; let s = 0; const M = p ** 6; for (let i = 0; i < 6; i++) s = (s + a * q ** i) % M;
          return {
            q: R`In $\Q_{${p}}$, what rational number is $${a}+${a > 1 ? a + R`\cdot` : ""}${q}+${a > 1 ? a + R`\cdot` : ""}${q}^2+${a > 1 ? a + R`\cdot` : ""}${q}^3+\cdots$?`, a: f.fr(a, 1 - q), v: f.mod(s * (1 - q) - a, M) === 0 ? a / (1 - q) : NaN, hint: R`It is a geometric series with ratio $${q}$, and $|${q}|_{${p}}<1$.`,
            why: [R`$|${q}|_{${p}}=\frac1{${q}}<1$, so $${q}^n\to0$ and the series converges.`, R`The usual formula holds: $\frac{${a}}{1-${q}}$.`, R`$=${f.frac(a, 1 - q)}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7]), b = r.pick([2, 4, 7, 8, 11, 13].filter((x) => x % p && x !== p)), a = r.nz(-9, 9), M = p ** 3; let inv = 1; while ((inv * b) % M !== 1) inv++; const x = f.mod(a * inv, M); let y = 0; while (f.mod(y * b - a, M) !== 0) y++;
          if (f.gcd(a, b) > 1) return { q: R`In $\Z_{${p}}$, find the integer $x$ with $0\le x<${M}$ and $x\equiv\frac1{${b}}\pmod{${p}^3}$.`, a: inv, v: (() => { let z = 0; while ((z * b) % M !== 1) z++; return z; })(), hint: R`Solve $${b}x\equiv1\pmod{${M}}$.`, why: [R`$${p}\nmid${b}$, so $\frac1{${b}}\in\Z_{${p}}$ and it has a residue mod $${M}$.`, R`$${b}\cdot${inv}=${b * inv}=1+${(b * inv - 1) / M}\cdot${M}$.`, R`So $x=${inv}$.`] };
          return {
            q: R`In $\Z_{${p}}$, find the integer $x$ with $0\le x<${M}$ and $x\equiv${a < 0 ? "-" : ""}\frac{${Math.abs(a)}}{${b}}\pmod{${p}^3}$.`, a: x, v: y, hint: R`Solve $${b}x\equiv${a}\pmod{${M}}$.`,
            why: [R`$${p}\nmid${b}$, so the fraction lies in $\Z_{${p}}$ and has a residue mod $${M}$.`, R`The inverse of $${b}$ mod $${M}$ is $${inv}$, as $${b}\cdot${inv}=${b * inv}\equiv1$.`, R`$x\equiv${f.par(a)}\cdot${inv}\equiv${x}\pmod{${M}}$. This gives the first three base-$${p}$ digits.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), val = (n) => { let k = 0; while (n % p === 0) { n /= p; k++; } return [k, n]; }, is = (n) => { const [k, u] = val(n); return k % 2 === 0 && (p === 2 ? f.mod(u, 8) === 1 : leg(u, p) === 1); };
          const pool = p === 2 ? [-7, 17, 3, 5, -1, 4, 2, 33, 68, 12, -15, 41] : p === 3 ? [7, -2, 2, -1, 3, 9, 18, 63, 10, 6, 13] : p === 5 ? [-1, 6, 2, 3, 5, 50, 100, 11, 14, -4, 7] : [2, -3, 3, -1, 7, 98, 11, 14, 147, -5, 5]; let S; do { S = r.sample(pool, 5); } while (!S.some(is) || S.every(is));
          const M = p === 2 ? 1024 : p ** 4, sqs = new Set(); for (let x = 0; x < M; x++) sqs.add((x * x) % M);
          return {
            lv: 2, q: R`Which of these are squares in $\Q_{${p}}$?`, multi: S.map((n) => ["$" + n + "$", is(n)]), v: S.every((n) => sqs.has(f.mod(n, M)) === is(n)), hint: p === 2 ? R`Write $n=2^ku$ with $u$ odd. You need $k$ even and $u\equiv1\pmod8$.` : R`Write $n=${p}^ku$ with $${p}\nmid u$. You need $k$ even and $u$ a square mod $${p}$.`,
            why: [p === 2 ? R`$2^ku$ is a square in $\Q_2$ iff $k$ is even and $u\equiv1\pmod8$ (strong Hensel).` : R`$${p}^ku$ is a square in $\Q_{${p}}$ iff $k$ is even and $u$ is a square mod $${p}$ (Hensel, as $${p}$ is odd).`, S.map((n) => { const [k, u] = val(n); return R`$${n}=${k ? `${p}^{${k}}\\cdot${f.par(u)}` : n}$` + (k % 2 ? ": odd power, no" : p === 2 ? R`, $u\equiv${f.mod(u, 8)}$ mod $8$: ${is(n) ? "yes" : "no"}` : R`, $u\equiv${f.mod(u, p)}$ mod $${p}$: ${is(n) ? "yes" : "no"}`); }).join("; ") + "."],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), w1 = r.int(1, 3), w2 = r.int(1, 3), s1 = r.pick([1, 2, 3]), num2 = r.int(0, w2), hi = num2, top = hi + s1 * w1 + (num2 / w2 >= s1 ? 0 : 0); if (num2 / w2 >= s1) return { q: R`$\alpha\in\overline{\Q}_{${p}}$ satisfies $\alpha^{${w2 + 1}}=${p ** s1}$. What is $v_{${p}}(\alpha)$, normalized by $v_{${p}}(${p})=1$?`, a: f.fr(s1, w2 + 1), v: s1 / (w2 + 1), hint: R`$v(\alpha^n)=n\,v(\alpha)$.`, why: [R`$v(\alpha^{${w2 + 1}})=${w2 + 1}v(\alpha)$.`, R`$v_{${p}}(${p ** s1})=${s1}$, so $v(\alpha)=${f.frac(s1, w2 + 1)}$.`] };
          const n = w1 + w2, vs = [top, ...Array(n - 1).fill(null), 0]; vs[w1] = hi; const line = (i) => (i <= w1 ? top - s1 * i : hi - (hi / w2) * (i - w1)), cs = []; for (let i = 0; i <= n; i++) { const L = Math.ceil(line(i) - 1e-9); cs.push(vs[i] !== null ? p ** vs[i] : r.bool(0.4) ? 0 : p ** (L + 1)); }
          const sv = f.fr(hi, w2), S = [...Array(w1).fill(String(s1)), ...Array(w2).fill(sv)];
          /* tropical check: at each claimed valuation the minimum of v(a_i)+i s is attained at indices w apart */
          const trop = (s) => { const t = cs.map((c, i) => (c ? Math.round(Math.log(c) / Math.log(p)) + i * s : 1e9)), m = Math.min(...t), I = t.map((x, i) => (Math.abs(x - m) < 1e-9 ? i : -1)).filter((i) => i >= 0); return I[I.length - 1] - I[0]; };
          const ok = trop(s1) === w1 && trop(hi / w2) === w2;
          return {
            lv: 2, q: R`Find the $${p}$-adic valuations of all $${n}$ roots (in $\overline{\Q}_{${p}}$, with multiplicity) of $f=${f.poly(cs.slice().reverse())}$.`, set: S, v: ok ? S.map((x) => { const [a, b] = x.split("/"); return +a / +(b || 1); }) : [NaN],
            hint: R`Plot the points $(i,v_{${p}}(a_i))$ and take the lower convex hull.`,
            whyfig: fig.plot({ x: [-0.4, n + 0.5], y: [-0.5, top + 0.8], step: [1, Math.max(1, Math.ceil(top / 5))], h: 190, w: 290, segs: [[0, top, w1, hi, { c: 1 }], [w1, hi, n, 0, { c: 1 }]], pts: cs.map((c, i) => (c ? [i, Math.round(Math.log(c) / Math.log(p)), ""] : null)).filter(Boolean), alt: "Newton polygon" }),
            why: [R`The points $(i,v_{${p}}(a_i))$ are $${cs.map((c, i) => (c ? `(${i},${Math.round(Math.log(c) / Math.log(p))})` : "")).filter(Boolean).join(",")}$.`, R`The lower hull goes from $(0,${top})$ to $(${w1},${hi})$ with slope $-${s1}$, then to $(${n},0)$ with slope $${hi ? "-" + f.frac(hi, w2) : "0"}$.`, R`So $${w1}$ root${w1 > 1 ? "s have" : " has"} valuation $${s1}$ and $${w2}$ ha${w2 > 1 ? "ve" : "s"} valuation $${hi ? f.frac(hi, w2) : 0}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7, 11, 13]), n = r.pick([2, 3, 4, 5, 6, 8, 10, 12].filter((x) => x % p)), g = f.gcd(n, p - 1), im = new Set(); for (let x = 1; x < p; x++) im.add(pw(x, n, p));
          return {
            lv: 2, q: R`How many elements does $\Q_{${p}}^\times/(\Q_{${p}}^\times)^{${n}}$ have?`, a: n * g, v: n * ((p - 1) / im.size), hint: R`$\Q_{${p}}^\times\cong\Z\times\mu_{${p - 1}}\times(1+${p}\Z_{${p}})$. What does raising to the power $${n}$ do to each factor?`,
            why: [R`$\Z/${n}\Z$ contributes $${n}$.`, R`$\mu_{${p - 1}}$ is cyclic of order $${p - 1}$, so modulo $${n}$th powers it contributes $\gcd(${n},${p - 1})=${g}$.`, R`$${p}\nmid${n}$, so by Hensel every element of $1+${p}\Z_{${p}}$ is an $${n}$th power. Total: $${n}\cdot${g}=${n * g}$.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), k = p === 2 ? r.pick([0, 2, 3]) : r.int(0, 2); let m; do { m = r.int(1, 24); } while (m % p === 0 || m * p ** k < 3); const n = m * p ** k, e = k ? phi(p ** k) : 1, F = ordm(p, m);
          return {
            lv: 2, q: R`Find the ramification index $e$ and residue degree $f$ of $\Q_{${p}}(\zeta_{${n}})/\Q_{${p}}$.`, a: [e, F], labels: ["e", "f"], v: [phi(n) / phi(m), (() => { let q = 1, x = BigInt(p); while ((x - 1n) % BigInt(m) !== 0n) { x *= BigInt(p); q++; } return q; })()], hint: R`Split $${n}$ into a power of $${p}$ and a part prime to $${p}$.`,
            why: [R`$${n}=${p}^{${k}}\cdot${m}$.`, R`$\Q_{${p}}(\zeta_{${m}})$ is unramified. Its residue field is the smallest $\F_{${p}^f}$ with $${m}\mid${p}^f-1$, so $f=${F}$.`, k ? R`Adjoining $\zeta_{${p ** k}}$ is totally ramified of degree $\varphi(${p ** k})=${e}$, so $e=${e}$.` : R`There is no $${p}$-power part, so $e=1$.`],
          };
        },
        {
          lv: 2, q: R`Claim: $3$ is a square in $\Q_2$. Where does this argument fail?`,
          mc: [R`Let $f=x^2-3\in\Z_2[x]$. Then $f(1)=-2\equiv0\pmod2$.`, R`So $1$ is a root of $f$ mod $2$.`, R`By Hensel's lemma the root $1$ lifts to a root $\alpha\in\Z_2$.`, R`So $\alpha^2=3$ in $\Q_2$.`], keep: true, ans: 2,
          hint: R`Compute $f'(1)$ mod $2$.`,
          why: [R`$f'(1)=2\equiv0\pmod2$, so $1$ is a multiple root mod $2$ and the basic Hensel lemma doesn't apply.`, R`The strong form needs $|f(a)|_2<|f'(a)|_2^2$. Here $|f(1)|_2=\frac12$ and $|f'(1)|_2^2=\frac14$.`, R`Odd squares are $1$ mod $8$, and $3\not\equiv1\pmod8$. So $3$ isn't a square in $\Q_2$.`],
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`If $\sum a_n$ has $a_n\to0$ in $\Q_p$, then it converges`, true], [R`Every point of an open ball in $\Q_p$ is a centre of that ball`, true], [R`$\Q_p$ and $\Q_q$ are isomorphic fields for primes $p\neq q$`, false], [R`$\Q_p$ has infinitely many quadratic extensions`, false], [R`$\overline{\Q}_p$ is complete`, false], [R`$\Z_p$ is uncountable and compact`, true]],
          hint: R`For fields $\Q_p\not\cong\Q_q$, look at which integers are squares.`,
          why: [R`The ultrametric inequality makes partial sums Cauchy once $a_n\to0$, and makes every point of a ball a centre.`, R`One of the primes, say $q$, is odd. An integer that is $1$ mod $q$ and divisible by $p$ exactly once is a square in $\Q_q$ but not in $\Q_p$.`, R`$\Q_p^\times/(\Q_p^\times)^2$ is finite, so there are finitely many quadratic extensions. $\overline{\Q}_p$ isn't complete. Its completion is $\C_p$.`],
        },
        {
          lv: 3, q: R`Prove that a series $\sum a_n$ in $\Q_p$ converges if and only if $a_n\to0$. Then prove that $\sum\frac{x^n}{n!}$ converges for $|x|_p<p^{-1/(p-1)}$.`,
          hint: R`For the second part, Legendre's formula gives $v_p(n!)=\frac{n-s_p(n)}{p-1}$, where $s_p(n)$ is the sum of the base $p$ digits.`,
          proof: {
            model: [R`Let $S_N=\sum_{n\le N}a_n$. If $S_N\to S$, then $a_N=S_N-S_{N-1}\to S-S=0$.`, R`Conversely let $a_n\to0$ and $\epsilon>0$. Choose $N_0$ with $|a_n|_p<\epsilon$ for $n>N_0$. For $M>N\ge N_0$ the ultrametric inequality gives $|S_M-S_N|_p\le\max_{N<n\le M}|a_n|_p<\epsilon$. So $(S_N)$ is Cauchy, and $\Q_p$ is complete, so it converges.`, R`Now $v_p(n!)=\sum_{i\ge1}\lfloor n/p^i\rfloor=\frac{n-s_p(n)}{p-1}\le\frac n{p-1}$ with $s_p(n)\ge0$.`, R`Let $|x|_p<p^{-1/(p-1)}$, so $v_p(x)=\frac1{p-1}+\delta$ with $\delta>0$ (if $x=0$ the series is trivially convergent).`, R`$v_p\left(\frac{x^n}{n!}\right)\ge n\left(\frac1{p-1}+\delta\right)-\frac n{p-1}=n\delta\to\infty$. So the terms tend to $0$ and the series converges by the first part.`],
            rubric: [R`Proves the easy direction from $a_N=S_N-S_{N-1}$`, R`Uses the ultrametric inequality to show partial sums are Cauchy`, R`Bounds $v_p(n!)\le\frac n{p-1}$`, R`Combines to show the valuation of the terms goes to infinity`],
          },
        },
      ],
    },
  });
})();
