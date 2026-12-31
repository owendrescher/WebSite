/* Abstract Algebra */
(function () {
  const { f, fig } = MQ, R = String.raw, P = fig.P;
  const range = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a);
  const pool = (r, T, F, nT, nF) => {
    const a = r.sample(T, nT), b = r.sample(F, nF);
    return { multi: [...a.map((x) => [x[0], true]), ...b.map((x) => [x[0], false])], why: [...a, ...b].map((x) => x[1]) };
  };
  const phi = (n) => range(n, 1).filter((k) => f.gcd(k, n) === 1).length;
  const divs = (n) => range(n, 1).filter((d) => n % d === 0);
  const mu = (n) => { const q = f.factor(n); return q.some((x) => x[1] > 1) ? 0 : q.length % 2 ? -1 : 1; };
  const pm = (a, k, n) => { let o = 1 % n; for (let i = 0; i < k; i++) o = (o * a) % n; return o; };
  const ordMod = (a, n) => { let k = 1, x = a % n; while (x !== 1 % n) { x = (x * a) % n; k++; } return k; };
  /* permutations are arrays of images, 0-based; mulP(a,b) applies b first */
  const mulP = (a, b) => b.map((x) => a[x]), invP = (a) => { const o = []; a.forEach((x, i) => { o[x] = i; }); return o; };
  const cycles = (p) => { const seen = {}, out = []; p.forEach((_, i) => { if (seen[i]) return; const c = []; let x = i; while (!seen[x]) { seen[x] = 1; c.push(x + 1); x = p[x]; } out.push(c); }); return out; };
  const cT = (p) => cycles(p).filter((c) => c.length > 1).map((c) => "(" + c.join("\\,") + ")").join("") || "e";
  const fromC = (n, cs) => cs.reduceRight((acc, c) => { const q = range(n); c.forEach((x, i) => { q[x - 1] = c[(i + 1) % c.length] - 1; }); return mulP(q, acc); }, range(n));
  const ordP = (p) => { let k = 1, x = p; while (!x.every((v, i) => v === i)) { x = mulP(p, x); k++; } return k; };
  const sgn = (p) => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) if (p[j] > p[i]) s = -s; return s; };
  const allP = (n) => (n === 0 ? [[]] : allP(n - 1).flatMap((p) => range(n).map((i) => [...p.slice(0, i), n - 1, ...p.slice(i)])));
  const lcmA = (a) => a.reduce((x, y) => f.lcm(x, y), 1);
  /* dihedral group of order 2n: [k,e] = r^k s^e */
  const dih = (n) => ({ el: range(n).flatMap((k) => [[k, 0], [k, 1]]), mul: (a, b) => [f.mod(a[0] + (a[1] ? -b[0] : b[0]), n), (a[1] + b[1]) % 2] });
  const gon = (n, o = {}) => { const V = range(n).map((k) => [100 + 68 * Math.sin((2 * Math.PI * k) / n), 88 - 68 * Math.cos((2 * Math.PI * k) / n)]); return fig.draw(200, 172, [P.poly(V, { c: 1, w: 1.8 }), ...V.map((v, i) => P.dot(v[0], v[1], "", { r: 8, c: o.c ? o.c[i % o.c.length] : 2 }))], "Regular polygon with " + n + " beads"); };

  MQ.add("abstract", {
    /* ------------------------------------------------------------------ */
    groups: {
      guide: {
        ideas: [
          R`A **group** has an associative operation, an identity $e$, and an inverse for every element. It is **abelian** if $ab=ba$ always.`,
          R`**Subgroup test:** $H\subseteq G$ nonempty is a subgroup iff $a,b\in H$ implies $ab^{-1}\in H$. If $H$ is finite, closure under products is enough.`,
          R`The **order** of $g$ is the least $k\ge1$ with $g^k=e$. $g^m=e$ iff $k\mid m$.`,
          R`Groups to know: $\Z_n$, $U(n)=\{a:\gcd(a,n)=1\}$ under multiplication mod $n$, $S_n$, $D_n$ (symmetries of an $n$-gon, order $2n$, $srs=r^{-1}$), $Q_8$, $GL_n(F)$, $SL_n(F)$.`,
          R`$(ab)^{-1}=b^{-1}a^{-1}$. The centre $Z(G)=\{z:zg=gz\ \forall g\}$ is a normal subgroup.`,
        ],
        approach: [
          R`New operation? Check closure, then solve $a*x=a$ for the identity (it may not be $0$ or $1$), then solve for inverses.`,
          R`For a subgroup, test $ab^{-1}$. For a non-subgroup, look for a missing inverse or two elements whose product escapes.`,
          R`To count elements of a given order, sort the group into types (rotations and reflections, cycle types, and so on).`,
          R`For proofs, cancel from the same side on both sides and never swap factors without permission.`,
        ],
        ex: {
          q: R`Show that if $g^2=e$ for every $g\in G$ then $G$ is abelian.`,
          s: [R`$g^2=e$ says every element is its own inverse.`, R`For $a,b\in G$: $ab=(ab)^{-1}=b^{-1}a^{-1}=ba$.`],
          a: R`$G$ is abelian`,
        },
        traps: [
          R`$(ab)^n=a^nb^n$ needs $ab=ba$.`,
          R`The set of elements with $g^2=e$ is not a subgroup in general: in $S_3$, the product of two transpositions is a $3$-cycle.`,
          R`A union of two subgroups is almost never a subgroup.`,
        ],
        fig: fig.draw(220, 170, [P.poly([[40, 30], [140, 30], [140, 130], [40, 130]], { c: 1, fill: true }), P.line(90, 10, 90, 150, { c: 2, dash: true, w: 1.6 }), P.line(20, 80, 160, 80, { c: 2, dash: true, w: 1.6 }), P.line(24, 14, 156, 146, { c: 2, dash: true, w: 1.6 }), P.line(24, 146, 156, 14, { c: 2, dash: true, w: 1.6 }), P.arc(90, 80, 26, 15, 80, { c: 3 }), P.text(112, 48, "r", { c: 3 }), P.text(98, 160, "s", { c: 2 }), P.text(190, 60, "4 rotations", { size: 11 }), P.text(190, 96, "4 reflections", { size: 11 })], "Symmetries of a square"),
        figcap: R`$D_4$: the $8$ symmetries of a square. $r$ has order $4$, and each reflection has order $2$.`,
      },
      qs: [
        (r) => ({
          q: R`Select everything that is a group under the stated operation.`, hint: R`The identity may be an unexpected element. Check inverses last.`,
          ...pool(r, [
            [R`$\{1,3,5,7\}$, multiplication mod $8$`, R`$\{1,3,5,7\}$ mod $8$ is $U(8)$: closed, and each element squares to $1$.`],
            [R`$\{2,4,6,8\}$, multiplication mod $10$`, R`$\{2,4,6,8\}$ mod $10$ is closed with identity $6$: $6\cdot2=12\equiv2$, and so on. Inverses: $2\cdot8\equiv6$, $4\cdot4\equiv6$.`],
            [R`Real $2\times2$ matrices with determinant $1$, multiplication`, R`Determinants multiply, and $\det A=1$ gives $\det A^{-1}=1$, so this is the group $SL_2(\R)$.`],
            [R`$\R\setminus\{-1\}$ with $a*b=a+b+ab$`, R`$1+a*b=(1+a)(1+b)$, so $a\mapsto1+a$ turns this into nonzero reals under multiplication. Identity $0$.`],
            [R`Rotations of the plane about the origin, composition`, R`Rotations about $0$ compose by adding angles, with inverse $-\theta$.`],
          ], [
            [R`$\R$ with $a*b=a+b+ab$`, R`On all of $\R$, $-1$ has no inverse: $-1*b=-1$ for every $b$, never the identity $0$.`],
            [R`$\Z$, subtraction`, R`Subtraction is not associative: $(1-1)-1=-1$ but $1-(1-1)=1$.`],
            [R`Odd integers, addition`, R`Odd plus odd is even, so the odd integers aren't closed under addition.`],
            [R`$\{1,2,3,4,5\}$, multiplication mod $6$`, R`$2\cdot3\equiv0$ mod $6$ leaves the set $\{1,\dots,5\}$.`],
            [R`Nonzero integers, multiplication`, R`In the nonzero integers $2$ has no multiplicative inverse.`],
          ], 2, 2),
        }),
        (r) => {
          if (r.bool()) {
            const c = r.nz(-9, 9); let a; do a = r.nz(-9, 9); while (a === c);
            return {
              q: R`On $\R$ let $a*b=a+b${f.sg(-c)}$. This is a group. Find its identity and the inverse of $${a}$.`, a: [c, 2 * c - a], labels: ["e", `(${a})^{-1}`], v: a + c - c === a && a + (2 * c - a) - c === c,
              hint: R`Solve $a*x=a$ first. The inverse of $${a}$ must give that identity, not $0$.`,
              why: [R`$a*x=a$ means $a+x${f.sg(-c)}=a$, so $x=${c}$. That is the identity.`, R`The inverse $y$ of $${a}$ satisfies $${a}*y=${c}$: $${a}+y${f.sg(-c)}=${c}$.`, R`So $y=${2 * c - a}$.`],
            };
          }
          const k = r.nz(-5, 5), a = r.pick([-4, -3, -2, 2, 3, 4].filter((x) => 1 + k * x !== 0)), n = -a, d = 1 + k * a, y = n / d;
          return {
            q: R`On $\R\setminus\{${f.frac(-1, k)}\}$ let $a*b=a+b${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}ab$. This is a group. Find its identity and the inverse of $${a}$.`, a: ["0", f.fr(n, d)], labels: ["e", `(${a})^{-1}`], v: [0, y].every(Number.isFinite) && Math.abs(a + y + k * a * y) < 1e-12,
            hint: R`Solve $a*x=a$, then set $${a}*y$ equal to that.`,
            why: [R`$a*x=a$ gives $x(1${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}a)=0$, so $x=0$ since $a\ne${f.frac(-1, k)}$.`, R`$${a}*y=0$ means $${a}+y(1${f.sg(k * a)})=0$.`, R`So $y=${f.frac(n, d)}$.`],
          };
        },
        (r) => {
          const n = r.pick([7, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24]), a = r.pick(range(n).filter((x) => x > 1 && x < n - 1 && f.gcd(x, n) === 1)), o = ordMod(a, n), b = pm(a, o - 1, n), L = range(o, 1).map((k) => pm(a, k, n));
          return {
            q: R`In $U(${n})$ (multiplication mod $${n}$), find the order of $${a}$ and its inverse, as a number from $1$ to $${n - 1}$.`, a: [o, b], labels: ["\\text{order}", `${a}^{-1}`], v: (a * b) % n === 1 && phi(n) % o === 0 && divs(o).slice(0, -1).every((d) => pm(a, d, n) !== 1),
            why: [R`Powers of $${a}$ mod $${n}$: $${L.length > 9 ? L.slice(0, 5).join(",\\ ") + ",\\dots,\\ " + L.slice(-2).join(",\\ ") : L.join(",\\ ")}$.`, R`The first $1$ is at exponent $${o}$, so the order is $${o}$. (It divides $|U(${n})|=${phi(n)}$, as it must.)`, R`The power just before gives the inverse: $${a}^{${o - 1}}\equiv${b}$, and $${a}\cdot${b}=${a * b}\equiv1$.`],
          };
        },
        (r) => {
          const n = r.int(3, 14), D = dih(n), two = D.el.filter((x) => !(x[0] === 0 && x[1] === 0) && D.mul(x, x).every((v) => v === 0)).length, z = D.el.filter((x) => D.el.every((y) => String(D.mul(x, y)) === String(D.mul(y, x)))).length;
          return {
            lv: 2, q: R`$D_{${n}}$ is the group of symmetries of a regular $${n}$-gon, of order $${2 * n}$. How many elements of order $2$ does it have, and how big is its centre?`, a: [n % 2 ? n : n + 1, n % 2 ? 1 : 2], labels: ["\\#\\{\\text{order }2\\}", "|Z(D_{" + n + "})|"], v: [two, z],
            hint: R`Every reflection has order $2$. Is there a rotation of order $2$?`,
            why: [R`The $${n}$ reflections $r^ks$ all satisfy $(r^ks)^2=r^kr^{-k}=e$.`, n % 2 ? R`A rotation of order $2$ would need $2\mid${n}$, so there is none: $${n}$ elements of order $2$.` : R`$r^{${n / 2}}$, the half turn, is one more: $${n}+1=${n + 1}$.`, R`$sr^k=r^{-k}s$, so $r^k$ is central iff $r^{2k}=e$. Reflections never commute with $r$.`, n % 2 ? R`With $${n}$ odd, only $e$ works, so $|Z|=1$.` : R`That gives $e$ and $r^{${n / 2}}$, so $|Z|=2$.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5]), t = r.int(0, 3), M = []; for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) for (let c = 0; c < p; c++) for (let d = 0; d < p; d++) M.push([a, b, c, f.mod(a * d - b * c, p)]);
          const gl = (p * p - 1) * (p * p - p), K = [
            [R`GL_2(\F_{${p}})`, gl, M.filter((m) => m[3]).length, [R`First row: any nonzero vector, $${p}^2-1=${p * p - 1}$ choices.`, R`Second row: anything not a multiple of the first, $${p}^2-${p}=${p * p - p}$ choices.`, R`The product is $${gl}$.`]],
            [R`SL_2(\F_{${p}})`, gl / (p - 1), M.filter((m) => m[3] === 1).length, [R`$|GL_2(\F_{${p}})|=(${p}^2-1)(${p}^2-${p})=${gl}$.`, R`$\det$ maps $GL_2$ onto $\F_{${p}}^\times$, which has $${p - 1}$ elements, and $SL_2$ is its kernel.`, R`So $|SL_2|=${gl}/${p - 1}=${gl / (p - 1)}$.`]],
            [R`B=\left\{\begin{pmatrix}a&b\\0&d\end{pmatrix}\right\}\le GL_2(\F_{${p}})`, (p - 1) ** 2 * p, M.filter((m) => m[3] && m[2] === 0).length, [R`Invertible upper triangular means $a\ne0$ and $d\ne0$, with $b$ free.`, R`$(${p - 1})^2\cdot${p}=${(p - 1) ** 2 * p}$.`]],
            [R`\{A\in GL_2(\F_{${p}}):A\tbinom10=\tbinom10\}`, p * (p - 1), M.filter((m, i) => m[3] && m[2] === 0 && Math.floor(i / p ** 3) === 1).length, [R`$A\binom10=\binom10$ fixes the first column, so $A=\begin{pmatrix}1&b\\0&d\end{pmatrix}$ with $d\ne0$.`, R`$b$ has $${p}$ choices and $d$ has $${p - 1}$: $${p * (p - 1)}$.`]],
          ][t];
          return { lv: 2, q: R`How many elements are in the group $${K[0]}$?`, a: K[1], v: K[2], why: K[3] };
        },
        {
          lv: 2, q: R`$H$ and $K$ are subgroups of a group $G$. Select every statement that must be true.`, hint: R`Test with $S_3$ and its subgroups of order $2$.`,
          multi: [[R`$H\cap K$ is a subgroup`, true], [R`$\{g\in G:g^2=e\}$ is a subgroup`, false], [R`$HK=\{hk\}$ is a subgroup`, false], [R`If $H\cup K$ is a subgroup, then $H\subseteq K$ or $K\subseteq H$`, true], [R`$gHg^{-1}$ is a subgroup for every $g\in G$`, true], [R`If every proper subgroup of $G$ is cyclic, then $G$ is cyclic`, false]],
          why: [R`Intersections pass the subgroup test, and $gHg^{-1}$ is the image of $H$ under the automorphism $x\mapsto gxg^{-1}$.`, R`In $S_3$: $(1\,2)(1\,3)$ is a $3$-cycle, so elements with $g^2=e$ aren't closed. With $H=\langle(1\,2)\rangle$, $K=\langle(1\,3)\rangle$, $|HK|=4$ does not divide $6$.`, R`Union: if $h\in H\setminus K$ and $k\in K\setminus H$, then $hk$ is in neither, so a union that is a subgroup must be $H$ or $K$.`, R`$\Z_2\times\Z_2$ and $S_3$ have only cyclic proper subgroups but aren't cyclic.`],
        },
        {
          lv: 2, q: R`"If $a,b\in G$ have finite orders $m,n$, then $ab$ has finite order dividing $\operatorname{lcm}(m,n)$." Which step fails?`, keep: true, ans: 1, hint: R`Try two reflections of the plane in different lines through $0$.`,
          mc: [R`Let $L=\operatorname{lcm}(m,n)$. Then $a^L=e$ and $b^L=e$`, R`$(ab)^L=a^Lb^L$`, R`So if the previous line holds, $(ab)^L=e\cdot e=e$`, R`If $(ab)^L=e$, then the order of $ab$ divides $L$`],
          why: [R`$(ab)^L=abab\cdots ab$, and collecting the $a$s requires $ab=ba$.`, R`The other lines are correct as stated.`, R`Two reflections of order $2$ in lines at angle $\alpha$ compose to a rotation by $2\alpha$. If $\frac\alpha\pi$ is irrational, $ab$ has infinite order.`],
        },
        {
          lv: 2, q: R`$H$ is a nonempty **finite** subset of a group, closed under multiplication. Order the proof that $H$ is a subgroup.`, hint: R`The powers of one element must repeat.`,
          order: [R`Let $a\in H$. By closure $a,a^2,a^3,\dots$ all lie in $H$`, R`$H$ is finite, so $a^i=a^j$ for some $1\le i<j$`, R`Cancel $a^i$: with $k=j-i\ge1$ we get $a^k=e$, so $e\in H$`, R`If $k=1$ then $a^{-1}=e\in H$. Otherwise $a^{-1}=a^{k-1}\in H$`, R`$H$ is closed and contains $e$ and all inverses, so it is a subgroup`],
          why: [R`The pigeonhole step needs the infinite list of powers inside the finite set $H$.`, R`The identity is obtained from a repetition, and the inverse from $a\cdot a^{k-1}=a^k=e$.`, R`Finiteness is essential: the positive integers are closed under $+$ in $\Z$ but not a subgroup.`],
        },
        {
          lv: 2, q: R`Prove that a finite group $G$ of even order contains an element of order $2$.`, hint: R`Pair each element with its inverse.`,
          proof: {
            model: [R`Let $T=\{g\in G:g\ne g^{-1}\}$. If $g\in T$ then $g^{-1}\in T$ and $g^{-1}\ne g$, so $T$ splits into disjoint pairs $\{g,g^{-1}\}$. Hence $|T|$ is even.`, R`So the complement $S=\{g:g=g^{-1}\}=\{g:g^2=e\}$ has $|S|=|G|-|T|$, which is even.`, R`$e\in S$, so $|S|\ge1$. Being even, $|S|\ge2$.`, R`So there is $g\ne e$ with $g^2=e$, and this $g$ has order exactly $2$.`],
            rubric: [R`Pairs elements with their inverses and checks the pairs are disjoint`, R`Concludes the set with $g^2=e$ has even size`, R`Uses $e$ to get a second element`, R`Notes that $g\ne e$, $g^2=e$ means order exactly $2$`],
          },
        },
        {
          lv: 2, q: R`Prove that a group is never the union of two proper subgroups. Show that it can be the union of three.`, hint: R`Take $h\in H\setminus K$ and $k\in K\setminus H$ and look at $hk$.`,
          proof: {
            model: [R`Suppose $G=H\cup K$ with $H,K$ proper. Since $K\ne G$, some $h\notin K$, so $h\in H$. Similarly some $k\notin H$, so $k\in K$.`, R`$hk\in G=H\cup K$. If $hk\in H$, then $k=h^{-1}(hk)\in H$, a contradiction.`, R`If $hk\in K$, then $h=(hk)k^{-1}\in K$, a contradiction. So $G\ne H\cup K$.`, R`Three: in $\Z_2\times\Z_2$ every nonzero element $x$ gives a proper subgroup $\{0,x\}$, and the three of them cover the group.`],
            rubric: [R`Chooses $h\notin K$ and $k\notin H$ and says why they exist`, R`Derives a contradiction in both cases for $hk$`, R`Uses inverses on the correct side`, R`Gives a valid union of three`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    cyclic: {
      guide: {
        ideas: [
          R`$\langle a\rangle=\{a^k:k\in\Z\}$. Every cyclic group is isomorphic to $\Z$ or $\Z_n$.`,
          R`If $|a|=n$, then $|a^k|=\dfrac n{\gcd(n,k)}$. So $\Z_n$ has $\varphi(n)$ generators: the $k$ with $\gcd(k,n)=1$.`,
          R`Every subgroup of a cyclic group is cyclic. $\Z_n$ has **exactly one** subgroup of each order $d\mid n$, namely $\langle\frac nd\rangle$, and $\varphi(d)$ elements of order $d$.`,
          R`$\Z_m\times\Z_n$ is cyclic iff $\gcd(m,n)=1$. The order of $(a,b)$ is $\operatorname{lcm}(|a|,|b|)$.`,
          R`A finite subgroup of the multiplicative group of a field is cyclic. In particular $\F_q^\times\cong\Z_{q-1}$.`,
        ],
        approach: [
          R`Turn "order of $k$ in $\Z_n$" into $\frac n{\gcd(n,k)}$.`,
          R`To count elements of order $d$ in a product, count solutions of $dx=0$ and remove those with smaller order.`,
          R`Solutions of $x^k=e$ in a cyclic group of order $n$: exactly $\gcd(k,n)$.`,
          R`To show a group is not cyclic, find two subgroups of the same finite order, or too many solutions of $x^k=e$.`,
        ],
        ex: {
          q: R`How many elements of order $4$ are in $\Z_4\times\Z_8$?`,
          s: [R`$4(x,y)=0$ has $\gcd(4,4)\cdot\gcd(4,8)=16$ solutions.`, R`$2(x,y)=0$ has $2\cdot2=4$ solutions. These have order $1$ or $2$.`, R`$16-4=12$.`],
          a: R`$12$`,
        },
        traps: [
          R`$|ab|=\operatorname{lcm}(|a|,|b|)$ fails when $\langle a\rangle\cap\langle b\rangle\ne\{e\}$: take $b=a^{-1}$.`,
          R`$\Z_2\times\Z_2\not\cong\Z_4$. The sizes match, but there is no element of order $4$.`,
          R`In additive groups, "$a^k$" means $ka$.`,
        ],
        fig: fig.graph({ "⟨1⟩": [0.5, 0], "⟨2⟩": [0.24, 0.33], "⟨3⟩": [0.76, 0.33], "⟨4⟩": [0.24, 0.67], "⟨6⟩": [0.76, 0.67], "0": [0.5, 1] }, [["⟨1⟩", "⟨2⟩"], ["⟨1⟩", "⟨3⟩"], ["⟨2⟩", "⟨4⟩"], ["⟨2⟩", "⟨6⟩"], ["⟨3⟩", "⟨6⟩"], ["⟨4⟩", "0"], ["⟨6⟩", "0"]], { h: 230, w: 260, alt: "Subgroup lattice of Z12" }),
        figcap: R`Subgroups of $\Z_{12}$: one for each divisor of $12$, with orders $12,6,4,3,2,1$.`,
      },
      qs: [
        (r) => {
          const n = r.pick([12, 15, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60]), k = r.pick(range(n).filter((x) => x > 1 && f.gcd(x, n) > 1 && n % x)), g = f.gcd(n, k); let o = 1; while ((o * k) % n) o++;
          return {
            q: R`Find the order of $${k}$ in $\Z_{${n}}$.`, a: n / g, v: o,
            why: [R`$m\cdot${k}\equiv0\pmod{${n}}$ means $\frac{${n}}{\gcd}$ divides $m$, where $\gcd(${n},${k})=${g}$.`, R`So the order is $\frac{${n}}{${g}}=${n / g}$. It is not $\frac{${n}}{${k}}$, which isn't even an integer.`],
          };
        },
        (r) => {
          const n = r.pick([12, 16, 18, 20, 24, 28, 30, 36, 45, 50, 60, 72]), G = range(n), gen = (k) => new Set(G.map((i) => (i * k) % n)), subs = new Set(G.map((k) => [...gen(k)].sort((a, b) => a - b).join())), q = f.factor(n), t = divs(n).length;
          return {
            q: R`How many generators does $\Z_{${n}}$ have, and how many subgroups?`, a: [phi(n), t], labels: ["\\text{generators}", "\\text{subgroups}"], v: [G.filter((k) => gen(k).size === n).length, subs.size],
            why: [R`$${n}=${q.map(([p, e]) => p + (e > 1 ? "^{" + e + "}" : "")).join("\\cdot")}$. Generators are the $k$ coprime to $${n}$: $\varphi(${n})=${n}${q.map(([p]) => R`\left(1-\frac1{${p}}\right)`).join("")}=${phi(n)}$.`, R`Subgroups correspond to divisors of $${n}$: ${q.length > 1 ? R`$${q.map(([, e]) => e + 1).join("\\cdot")}=${t}$` : R`$${t}$`} of them.`],
          };
        },
        (r) => {
          const [p, e] = r.pick([[2, 1], [2, 2], [3, 1], [2, 3], [5, 1], [3, 2]]), d = p ** e, m = d * r.int(1, 3), n = r.pick([p, d, d * 2, p * 3]), c = (k) => f.gcd(k, m) * f.gcd(k, n), ans = c(d) - c(d / p); let cnt = 0;
          for (let x = 0; x < m; x++) for (let y = 0; y < n; y++) { let k = 1; while ((k * x) % m || (k * y) % n) k++; if (k === d) cnt++; }
          return {
            lv: 2, q: R`How many elements of order $${d}$ are there in $\Z_{${m}}\times\Z_{${n}}$?`, a: ans, v: cnt, hint: R`Count solutions of $${d}x=0$, then remove those of smaller order.`,
            why: [R`$${d}(x,y)=0$ has $\gcd(${d},${m})\cdot\gcd(${d},${n})=${f.gcd(d, m)}\cdot${f.gcd(d, n)}=${c(d)}$ solutions: the elements whose order divides $${d}$.`, e === 1 ? R`Only the identity has order $1$, so subtract $1$.` : R`Those with order dividing $${d / p}$ number $${f.gcd(d / p, m)}\cdot${f.gcd(d / p, n)}=${c(d / p)}$.`, R`$${c(d)}-${c(d / p)}=${ans}$.`],
          };
        },
        (r) => {
          const n = r.pick([36, 48, 60, 72, 84, 90, 100, 120]); let a, b, g; do { a = r.int(6, n - 1); b = r.int(6, n - 1); g = f.gcd(f.gcd(a, b), n); } while (a === b || g === 1 || g === f.gcd(a, n) || g === f.gcd(b, n)); const S = new Set([0]); const st = [0]; while (st.length) { const x = st.pop();[a, b].forEach((y) => { const z = (x + y) % n; if (!S.has(z)) { S.add(z); st.push(z); } }); }
          return {
            lv: 2, q: R`In $\Z_{${n}}$, what is the order of the subgroup $\langle ${a},${b}\rangle$ generated by $${a}$ and $${b}$ together?`, a: n / g, v: S.size, hint: R`The subgroup is cyclic. Which single element generates it?`,
            why: [R`Combinations $${a}x+${b}y+${n}z$ are exactly the multiples of $\gcd(${a},${b},${n})=${g}$.`, R`So $\langle ${a},${b}\rangle=\langle ${g}\rangle$, of order $\frac{${n}}{${g}}=${n / g}$. Each generator alone gives a smaller subgroup.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every group that is cyclic.`, hint: R`Look for an element whose order equals the size of the group, or for too many elements of order $2$.`,
          ...pool(r, [
            [R`$\Z_4\times\Z_9$`, R`$\gcd(4,9)=1$, so $\Z_4\times\Z_9\cong\Z_{36}$.`], [R`$U(9)$`, R`$U(9)$ has order $6$ and $2$ has powers $2,4,8,7,5,1$.`], [R`$\F_{16}^\times$`, R`The multiplicative group of a finite field is cyclic: $\F_{16}^\times\cong\Z_{15}$.`],
            [R`The complex $12$th roots of unity`, R`The $12$th roots of unity are the powers of $e^{2\pi i/12}$.`], [R`A group of order $13$`, R`A group of prime order is generated by any non-identity element.`], [R`$U(14)$`, R`$U(14)$ has order $6$ and $3$ has powers $3,9,13,11,5,1$.`],
          ], [
            [R`$\Z_6\times\Z_4$`, R`In $\Z_6\times\Z_4$ every order divides $\operatorname{lcm}(6,4)=12<24$.`], [R`$U(8)$`, R`In $U(8)=\{1,3,5,7\}$ every square is $1$, so no element has order $4$.`], [R`$(\Q,+)$`, R`In $\Q$, $\langle q\rangle$ never contains $\frac q2$ for $q\neq0$.`],
            [R`$\Z\times\Z$`, R`$\langle(a,b)\rangle$ lies on one line through $0$, so it can't be all of $\Z\times\Z$.`], [R`$U(12)$`, R`In $U(12)=\{1,5,7,11\}$ every square is $1$.`], [R`$S_3$`, R`$S_3$ isn't even abelian.`],
          ], 2, 2),
        }),
        (r) => {
          const p = r.pick([13, 17, 19, 23, 29, 31, 37, 41, 43]), k = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 20]), g = f.gcd(k, p - 1);
          return {
            lv: 2, q: R`How many solutions does $x^{${k}}\equiv1\pmod{${p}}$ have among $1,\dots,${p - 1}$?`, a: g, v: range(p - 1, 1).filter((x) => pm(x, k, p) === 1).length,
            hint: R`$\F_{${p}}^\times$ is cyclic of order $${p - 1}$.`,
            why: [R`Write $x=g^j$ with $g$ a generator of $\F_{${p}}^\times\cong\Z_{${p - 1}}$. Then $x^{${k}}=1$ means $${k}j\equiv0\pmod{${p - 1}}$.`, R`That has $\gcd(${k},${p - 1})=${g}$ solutions $j$.`, g < k ? R`The polynomial $x^{${k}}-1$ has degree $${k}$, but only $${g}$ ${g === 1 ? 'root lies' : 'roots lie'} in $\F_{${p}}$.` : R`Here $${k}\mid${p - 1}$, so $x^{${k}}-1$ has as many roots as its degree allows.`],
          };
        },
        {
          lv: 2, q: R`"In an abelian group, $|ab|=\operatorname{lcm}(|a|,|b|)$." Which step fails?`, keep: true, ans: 3, hint: R`Try $b=a^{-1}$.`,
          mc: [R`Let $m=\operatorname{lcm}(|a|,|b|)$. Since $G$ is abelian, $(ab)^m=a^mb^m=e$`, R`So $|ab|$ divides $m$`, R`Conversely, if $(ab)^k=e$ then $a^k=b^{-k}$`, R`Hence $a^k=e$ and $b^k=e$, so $m$ divides $k$`],
          why: [R`The first three lines are right, so $|ab|$ always **divides** the lcm in an abelian group.`, R`$a^k=b^{-k}$ only says this element lies in $\langle a\rangle\cap\langle b\rangle$. It need not be $e$.`, R`With $b=a^{-1}$, $|ab|=1$. If $\langle a\rangle\cap\langle b\rangle=\{e\}$, for instance when the orders are coprime, the proof does work.`],
        },
        {
          lv: 2, q: R`Order the proof that every subgroup $H$ of $\langle a\rangle$ is cyclic.`, hint: R`Division with remainder by the smallest positive exponent in $H$.`,
          order: [R`If $H=\{e\}$ we are done. Otherwise $H$ contains some $a^k$ with $k>0$ (replace $a^k$ by its inverse if necessary)`, R`Let $d$ be the **least** positive integer with $a^d\in H$`, R`Given any $a^m\in H$, write $m=qd+r$ with $0\le r<d$`, R`Then $a^r=a^m(a^d)^{-q}\in H$`, R`Minimality of $d$ forces $r=0$, so $a^m=(a^d)^q$ and $H=\langle a^d\rangle$`],
          why: [R`The least positive exponent exists only after we know a positive one exists.`, R`$d$ must be chosen before dividing by it.`, R`$a^r\in H$ with $r<d$ would contradict minimality unless $r=0$.`],
        },
        {
          lv: 2, q: R`Prove that $(\Q,+)$ is not cyclic, but every **finitely generated** subgroup of it is cyclic.`, hint: R`Put the generators over a common denominator.`,
          proof: {
            model: [R`Suppose $\Q=\langle q\rangle$. Then $q\ne0$ and $\frac q2\in\Q$, so $\frac q2=nq$ for some $n\in\Z$. That gives $n=\frac12$, a contradiction.`, R`Let $H=\langle q_1,\dots,q_k\rangle$ and let $N$ be a common denominator, so $q_i=\frac{a_i}N$ with $a_i\in\Z$.`, R`Every element of $H$ is $\sum n_iq_i=\frac{\sum n_ia_i}N$, so $H\subseteq\langle\frac1N\rangle$.`, R`$\langle\frac1N\rangle$ is cyclic, and subgroups of cyclic groups are cyclic. So $H$ is cyclic.`],
            rubric: [R`Shows no single $q$ generates $\Q$`, R`Uses a common denominator`, R`Places $H$ inside $\langle1/N\rangle$`, R`Cites that subgroups of cyclic groups are cyclic`],
          },
        },
        {
          lv: 3, q: R`Prove that a finite subgroup $G$ of the multiplicative group of a field is cyclic. You may use $\sum_{d\mid n}\varphi(d)=n$.`, hint: R`For $d\mid n=|G|$, how many elements of order $d$ can there be?`,
          proof: {
            model: [R`Let $n=|G|$ and let $\psi(d)$ be the number of elements of $G$ of order $d$. Orders divide $n$, so $\sum_{d\mid n}\psi(d)=n$.`, R`Suppose $a\in G$ has order $d$. The $d$ elements of $\langle a\rangle$ all satisfy $x^d-1=0$, and this polynomial has at most $d$ roots in a field. So $\langle a\rangle$ is the set of **all** $x\in G$ with $x^d=1$.`, R`Every element of order $d$ therefore lies in $\langle a\rangle\cong\Z_d$, which has $\varphi(d)$ elements of order $d$. So $\psi(d)$ is $0$ or $\varphi(d)$.`, R`Thus $n=\sum_{d\mid n}\psi(d)\le\sum_{d\mid n}\varphi(d)=n$, so $\psi(d)=\varphi(d)$ for every $d\mid n$. In particular $\psi(n)=\varphi(n)\ge1$, so $G$ has an element of order $n$.`],
            rubric: [R`Uses that a degree-$d$ polynomial has at most $d$ roots in a field`, R`Shows $\psi(d)\in\{0,\varphi(d)\}$`, R`Compares the two sums`, R`Concludes $\psi(n)>0$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    perms: {
      guide: {
        ideas: [
          R`Every permutation is a product of disjoint cycles, uniquely up to order. Its order is the lcm of the cycle lengths.`,
          R`A $k$-cycle is a product of $k-1$ transpositions, so its sign is $(-1)^{k-1}$. $A_n=\ker(\operatorname{sgn})$ has order $\frac{n!}2$ and is generated by $3$-cycles.`,
          R`**Conjugation relabels:** $\tau(a_1\,a_2\cdots a_k)\tau^{-1}=(\tau(a_1)\,\tau(a_2)\cdots\tau(a_k))$. So conjugacy classes of $S_n$ are cycle types.`,
          R`The class with $m_k$ cycles of length $k$ has $\dfrac{n!}{\prod_kk^{m_k}m_k!}$ elements.`,
          R`**Burnside:** a finite group $G$ acting on a finite set has $\frac1{|G|}\sum_g|\mathrm{Fix}(g)|$ orbits.`,
        ],
        approach: [
          R`Products: apply the **right** factor first, and trace each number until the cycle closes.`,
          R`Rewrite as disjoint cycles before finding an order, sign or power.`,
          R`Powers of an $n$-cycle: $\sigma^k$ splits into $\gcd(n,k)$ cycles of length $\frac n{\gcd(n,k)}$.`,
          R`Counting colourings up to symmetry: each group element with $c$ cycles on the positions fixes $q^c$ colourings.`,
        ],
        ex: {
          q: R`Write $\sigma=(1\,2\,3)(2\,4)$ in disjoint cycles and find its order and sign.`,
          s: [R`Right factor first: $1\to1\to2$, $2\to4\to4$, $4\to2\to3$, $3\to3\to1$.`, R`$\sigma=(1\,2\,4\,3)$, a $4$-cycle: order $4$, sign $(-1)^3=-1$.`],
          a: R`$(1\,2\,4\,3)$, order $4$, odd`,
        },
        traps: [
          R`The lcm rule needs **disjoint** cycles: $(1\,2)(2\,3)$ has order $3$, not $2$.`,
          R`A cycle of even length is an **odd** permutation.`,
          R`Same cycle type means conjugate in $S_n$, but not always in $A_n$: $(1\,2\,3)$ and $(1\,3\,2)$ are not conjugate in $A_4$.`,
        ],
        fig: fig.graph({ "1": [0.08, 0.1], "2": [0.4, 0.1], "4": [0.4, 0.9], "3": [0.08, 0.9], "5": [0.72, 0.5], "6": [1, 0.5] }, [["1", "2"], ["2", "4"], ["4", "3"], ["3", "1"], ["5", "6"], ["6", "5"]], { directed: true, h: 170, w: 290, alt: "Permutation drawn as arrows in two cycles" }),
        figcap: R`$(1\,2\,4\,3)(5\,6)$ drawn as arrows: order $\operatorname{lcm}(4,2)=4$, sign $(-1)^3(-1)^1=+1$.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 7); let a, b, p; do { a = r.sample(range(n, 1), r.int(3, 4)); b = r.sample(range(n, 1), r.int(2, 4)); p = fromC(n, [a, b]); } while (a.filter((x) => b.includes(x)).length < 1 || cT(p) === "e"); const C = cycles(p), L = C.map((c) => c.length).filter((x) => x > 1);
          return {
            q: R`Let $\sigma=(${a.join("\\,")})(${b.join("\\,")})$ in $S_{${n}}$, with the right cycle applied first. Find the order and the sign ($1$ or $-1$) of $\sigma$.`, a: [lcmA(L), L.reduce((s, x) => (x % 2 ? s : -s), 1)], labels: ["\\text{order}", "\\operatorname{sgn}"], v: [ordP(p), sgn(p)],
            hint: R`The cycles share a number, so first rewrite $\sigma$ in disjoint cycles.`,
            why: [R`Trace each number through the right cycle and then the left: $\sigma=${cT(p)}$.`, R`Disjoint cycle lengths: $${L.join(",\\ ")}$, so the order is ${L.length > 1 ? R`$\operatorname{lcm}(${L.join(",")})=${lcmA(L)}$` : R`$${L[0]}$`}.`, R`Sign: the original cycles have lengths $${a.length}$ and $${b.length}$, giving $(-1)^{${a.length - 1}}(-1)^{${b.length - 1}}=${sgn(p)}$. Signs multiply even when cycles overlap. Orders don't behave that way.`],
          };
        },
        (r) => {
          const n = r.pick([6, 8, 9, 10, 12, 15]), k = r.pick(range(n).filter((x) => x > 1 && f.gcd(x, n) > 1)), g = f.gcd(n, k), q = range(n).map((i) => (i + k) % n), C = cycles(q);
          return {
            q: R`$\sigma$ is ${n === 8 ? 'an' : 'a'} $${n}$-cycle. Into how many disjoint cycles does $\sigma^{${k}}$ split, and how long is each?`, a: [g, n / g], labels: ["\\text{number}", "\\text{length}"], v: [C.length, C[0].length],
            hint: R`$\sigma^{${k}}$ moves each number $${k}$ places around the circle.`,
            why: [R`Label the cycle by $\Z_{${n}}$. Then $\sigma^{${k}}$ is $x\mapsto x+${k}$.`, R`The orbit of $x$ has length equal to the order of $${k}$ in $\Z_{${n}}$: $\frac{${n}}{\gcd(${n},${k})}=${n / g}$.`, R`So there are $\frac{${n}}{${n / g}}=${g}$ cycles.`],
          };
        },
        (r) => {
          const [n, t] = r.pick([[4, [2, 2]], [4, [4]], [4, [3, 1]], [5, [2, 2, 1]], [5, [3, 2]], [5, [3, 1, 1]], [5, [5]], [6, [2, 2, 2]], [6, [3, 3]], [6, [4, 2]], [6, [2, 2, 1, 1]], [6, [3, 2, 1]], [5, [4, 1]]]), m = {}; t.forEach((x) => { m[x] = (m[x] || 0) + 1; }); const Z = Object.entries(m).reduce((s, [k, c]) => s * k ** c * f.fact(c), 1), ans = f.fact(n) / Z, key = t.slice().sort().join();
          return {
            lv: 2, q: R`How many permutations in $S_{${n}}$ have cycle type $(${t.join(",")})$, and how big is the centralizer of one of them?`, a: [ans, Z], labels: ["\\text{class size}", "|C_{S_{" + n + "}}(\\sigma)|"], v: [allP(n).filter((p) => cycles(p).map((c) => c.length).sort().join() === key).length, (() => { let s = 1; const cs = []; t.forEach((x) => { cs.push(range(x, s)); s += x; }); const p = fromC(n, cs); return allP(n).filter((q) => String(mulP(p, q)) === String(mulP(q, p))).length; })()],
            hint: R`Write the numbers $1,\dots,${n}$ into the brackets, then divide by the ways of writing the same permutation.`,
            why: [R`There are $${n}!=${f.fact(n)}$ ways to fill the brackets.`, R`Each permutation is written ${Object.entries(m).map(([k, c]) => R`$${k}^{${c}}\cdot${c}!$`).join(" times ")} $=${Z}$ ways: rotate each cycle, and swap cycles of equal length.`, R`Class size $\frac{${f.fact(n)}}{${Z}}=${ans}$. By orbit-stabilizer the centralizer has order $\frac{${n}!}{${ans}}=${Z}$.`],
          };
        },
        (r) => {
          const m = r.pick([6, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30, 35, 36, 40, 45, 60]), F = f.factor(m), ans = F.reduce((s, [p, e]) => s + p ** e, 0);
          const best = (() => { const D = divs(m).filter((d) => d > 1); let dp = { 1: 0 }; for (let it = 0; it < 4; it++) { const nx = { ...dp }; Object.entries(dp).forEach(([l, s]) => D.forEach((d) => { const L = f.lcm(+l, d); if (!(L in nx) || nx[L] > s + d) nx[L] = s + d; })); dp = nx; } return dp[m]; })();
          return {
            lv: 2, q: R`What is the smallest $n$ such that $S_n$ contains an element of order $${m}$?`, a: ans, v: best, hint: R`You need disjoint cycles whose lengths have lcm $${m}$, using as few numbers as possible.`,
            why: [R`$${m}=${F.map(([p, e]) => p + (e > 1 ? "^" + e : "")).join("\\cdot")}$. For the lcm to be $${m}$, each prime power must divide some cycle length.`, R`One cycle per prime power is cheapest, because $ab\ge a+b$ for $a,b\ge2$.`, R`$n=${F.map(([p, e]) => p ** e).join("+")}=${ans}$. A single $${m}$-cycle would need $n=${m}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.shuffle(range(5)); b = r.shuffle(range(5)); } while (cycles(a).length > 3 || cycles(b).length > 3); const c = mulP(mulP(b, a), invP(b));
          return {
            lv: 2, q: R`In $S_5$ let $\sigma=${cT(a)}$ and $\tau=${cT(b)}$. Let $\rho=\tau\sigma\tau^{-1}$ (right factor first). Find $\rho(1),\dots,\rho(5)$.`, a: c.map((x) => x + 1), labels: range(5, 1).map((i) => `\\rho(${i})`), v: range(5).map((i) => b[a[b.indexOf(i)]] + 1),
            hint: R`Don't multiply it all out: apply $\tau$ to the entries in the cycles of $\sigma$.`,
            why: [R`$\tau$ sends ${range(5).map((i) => `$${i + 1}\\to${b[i] + 1}$`).join(", ")}.`, R`Replace each entry of $\sigma=${cT(a)}$ by its image under $\tau$: $\rho=${cycles(a).filter((x) => x.length > 1).map((x) => "(" + x.map((y) => b[y - 1] + 1).join("\\,") + ")").join("")}$.`, R`So $\rho$ sends $1,\dots,5$ to $${c.map((x) => x + 1).join(",\\ ")}$. The cycle type is unchanged.`],
          };
        },
        (r) => {
          const n = r.int(3, 6), q = r.int(2, 4), D = r.bool(), rot = range(n).map((k) => range(n).map((i) => (i + k) % n)), ref = range(n).map((k) => range(n).map((i) => f.mod(k - i, n))), G = D ? rot.concat(ref) : rot, sum = G.reduce((s, g) => s + q ** cycles(g).length, 0);
          const seen = new Set(); let orb = 0; for (let x = 0; x < q ** n; x++) { const w = range(n).map((i) => Math.floor(x / q ** i) % q); if (seen.has(w.join())) continue; orb++; G.forEach((g) => seen.add(g.map((i) => w[i]).join())); }
          const rs = rot.map((g) => q ** cycles(g).length), rf = ref.map((g) => q ** cycles(g).length);
          return {
            lv: 3, q: R`The $${n}$ beads of this ring are each painted one of $${q}$ colours. How many different rings are there, if two count as the same when ${D ? "a rotation **or reflection**" : "a **rotation** (no flipping)"} turns one into the other?`, a: sum / G.length, v: orb, fig: gon(n, { c: [1, 2, 3, 4].slice(0, q) }),
            hint: R`Burnside: average the number of colourings fixed by each group element.`,
            why: [R`A colouring is fixed by $g$ iff it is constant on the cycles of $g$, so $g$ fixes $${q}^{\#\text{cycles}}$ colourings.`, R`Rotations: $${rs.join("+")}=${rs.reduce((a, b) => a + b)}$.`, ...(D ? [R`Reflections: $${rf.join("+")}=${rf.reduce((a, b) => a + b)}$.`] : []), R`Average: $\frac{${sum}}{${G.length}}=${sum / G.length}$. Simply dividing $${q}^{${n}}$ by $${G.length}$ is wrong because symmetric colourings have small orbits.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`For generation claims, look for a pattern of the square preserved by both generators.`,
          multi: [[R`$S_n$ is generated by $(1\,2)$ and $(1\,2\cdots n)$ for every $n\ge2$`, true], [R`$S_n$ is generated by any transposition together with any $n$-cycle`, false], [R`$A_n$ is generated by its $3$-cycles for $n\ge3$`, true], [R`Elements of $A_n$ with the same cycle type are conjugate in $A_n$`, false], [R`$A_5$ has no normal subgroups except $\{e\}$ and $A_5$`, true]],
          why: [R`Conjugating $(1\,2)$ by powers of the $n$-cycle gives all $(i\ i{+}1)$, and those generate $S_n$.`, R`$(1\,3)$ and $(1\,2\,3\,4)$ are both symmetries of a square, so they only generate a copy of $D_4$, of order $8<24$.`, R`A product of two transpositions is $e$, a $3$-cycle, or $(a\,b)(c\,d)=(a\,b\,c)(b\,c\,d)$, so $3$-cycles generate $A_n$.`, R`$A_4$ has $8$ three-cycles. A single class would have size $8$, which doesn't divide $12$, so they split into two classes.`, R`$A_5$ is simple: its class sizes $1,12,12,15,20$ can't add up to a proper divisor of $60$ that includes the $1$.`],
        },
        {
          lv: 3, q: R`Order the proof that $A_4$ (order $12$) has no subgroup of order $6$.`, hint: R`A subgroup of index $2$ contains every square.`,
          order: [R`Suppose $H\le A_4$ has order $6$. Then $H$ has index $2$, so it is normal`, R`$A_4/H$ has order $2$, so $(gH)^2=H$, that is $g^2\in H$ for every $g\in A_4$`, R`If $c$ is a $3$-cycle then $c=c^4=(c^2)^2$ is a square, so $c\in H$`, R`$A_4$ contains $\frac{4\cdot3\cdot2}3=8$ three-cycles, and all of them lie in $H$`, R`But $|H|=6<8$, a contradiction`],
          why: [R`Normality is needed to form $A_4/H$.`, R`The squaring fact comes from the quotient having order $2$, and is then applied to $3$-cycles.`, R`This is the standard example that the converse of Lagrange's theorem fails.`],
        },
        {
          lv: 2, q: R`Prove $\tau(a_1\,a_2\cdots a_k)\tau^{-1}=(\tau(a_1)\,\tau(a_2)\cdots\tau(a_k))$ in $S_n$, and deduce that the centre of $S_n$ is trivial for $n\ge3$.`, hint: R`Evaluate both sides at $\tau(x)$.`,
          proof: {
            model: [R`Let $\sigma=(a_1\cdots a_k)$ and $\rho=\tau\sigma\tau^{-1}$. Every element of $\{1,\dots,n\}$ is $\tau(x)$ for a unique $x$, and $\rho(\tau(x))=\tau(\sigma(x))$.`, R`If $x=a_i$, then $\rho(\tau(a_i))=\tau(a_{i+1})$, with indices mod $k$. If $x$ is not one of the $a_i$, then $\rho(\tau(x))=\tau(x)$. This is exactly the cycle $(\tau(a_1)\cdots\tau(a_k))$.`, R`Let $\tau\in Z(S_n)$ and $n\ge3$. For distinct $a,b$: $(a\,b)=\tau(a\,b)\tau^{-1}=(\tau(a)\,\tau(b))$, so $\tau(a)\in\{a,b\}$.`, R`Choose $c\ne a,b$. The same argument gives $\tau(a)\in\{a,c\}$. So $\tau(a)=a$. As $a$ was arbitrary, $\tau=e$.`],
            rubric: [R`Evaluates at a general point $\tau(x)$`, R`Handles both points in the cycle and points outside it`, R`Applies the formula with transpositions to a central $\tau$`, R`Uses a third letter, so $n\ge3$ is used`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    cosets: {
      guide: {
        ideas: [
          R`Left cosets $aH$ partition $G$ into pieces of size $|H|$. $aH=bH$ iff $a^{-1}b\in H$. **Lagrange:** $|H|$ divides $|G|$, and $[G:H]=\frac{|G|}{|H|}$.`,
          R`So $|g|$ divides $|G|$ and $g^{|G|}=e$. In $U(n)$ this is Euler: $a^{\varphi(n)}\equiv1\pmod n$.`,
          R`$N$ is **normal** if $gNg^{-1}=N$ for all $g$. Exactly then $(aN)(bN)=abN$ is well defined and $G/N$ is a group.`,
          R`**Orbit-stabilizer:** $|G|=|Gx|\cdot|G_x|$. For conjugation it gives the **class equation** $|G|=|Z(G)|+\sum[G:C_G(x_i)]$.`,
          R`$|HK|=\dfrac{|H||K|}{|H\cap K|}$ for finite subgroups.`,
        ],
        approach: [
          R`To test normality, conjugate generators of $H$ by generators of $G$. Shortcuts: index $2$, kernel of a homomorphism, a union of conjugacy classes.`,
          R`The order of $aN$ in $G/N$ is the least $k$ with $a^k\in N$.`,
          R`For $p$-groups, read the class equation mod $p$.`,
          R`To count, let the group act on something and use $|G|=|\text{orbit}|\cdot|\text{stabilizer}|$.`,
        ],
        ex: {
          q: R`Find the order of $(1,1)+H$ in $(\Z_4\times\Z_6)/H$, where $H=\langle(2,3)\rangle$.`,
          s: [R`$H=\{(0,0),(2,3)\}$.`, R`$k(1,1)=(k,k)\in H$: $(0,0)$ needs $12\mid k$. $(2,3)$ needs $k\equiv2\pmod4$ and $k\equiv3\pmod6$, which have opposite parity, impossible.`, R`So the order is $12$, and the quotient, of order $\frac{24}2=12$, is cyclic.`],
          a: R`$12$`,
        },
        traps: [
          R`The converse of Lagrange fails: $A_4$ has order $12$ but no subgroup of order $6$.`,
          R`Normality is not transitive: $\langle s\rangle\trianglelefteq\{e,s,r^2,sr^2\}\trianglelefteq D_4$, but $\langle s\rangle$ is not normal in $D_4$.`,
          R`$gN=Ng$ as sets does not mean $g$ commutes with each element of $N$.`,
        ],
        fig: fig.draw(300, 130, [P.rect(12, 14, 276, 88, { c: 0 }), ...[1, 2, 3].map((k) => P.line(12 + 69 * k, 14, 12 + 69 * k, 102, { c: 0 })), `<rect x="12" y="14" width="69" height="88" class="s k1 a1"/>`, ...["H", "aH", "bH", "cH"].map((t, i) => P.text(46 + 69 * i, 58, t, { size: 16, c: i ? undefined : 1 })), P.text(150, 118, "G", { size: 15 })], "Group split into four equal cosets"),
        figcap: R`Cosets are disjoint and all the same size, so $|G|=[G:H]\cdot|H|$.`,
      },
      qs: [
        (r) => {
          const n = r.pick([7, 9, 11, 13, 15, 16, 17, 19, 20, 21]), a = r.pick(range(n).filter((x) => x > 1 && x < n - 1 && f.gcd(x, n) === 1)), F = phi(n), e = r.int(2, 3), N = F * r.int(8, 40) + e, b = pm(a, e, n); let x = 1, y = a, k = N; while (k) { if (k % 2) x = (x * y) % n; y = (y * y) % n; k = Math.floor(k / 2); }
          return {
            q: R`Find the remainder of $${a}^{${N}}$ when divided by $${n}$.`, a: b, v: x, hint: R`Lagrange's theorem in $U(${n})$ gives $a^{\varphi(${n})}\equiv1$.`,
            why: [R`$\gcd(${a},${n})=1$ and $|U(${n})|=\varphi(${n})=${F}$, so $${a}^{${F}}\equiv1\pmod{${n}}$.`, R`$${N}=${F}\cdot${(N - e) / F}+${e}$, so $${a}^{${N}}\equiv${a}^{${e}}=${a ** e}$.`, R`$${a ** e}\equiv${b}\pmod{${n}}$.`],
          };
        },
        (r) => {
          let m, n, h, g, H, k; do { m = r.pick([2, 3, 4, 6, 8]); n = r.pick([4, 6, 8, 9, 10, 12]); h = [r.int(0, m - 1), r.int(1, n - 1)]; g = [1, r.int(0, n - 1)]; H = new Set(); let x = [0, 0]; do { H.add(x.join()); x = [(x[0] + h[0]) % m, (x[1] + h[1]) % n]; } while (x[0] || x[1]); k = 1; while (!H.has([(k * g[0]) % m, (k * g[1]) % n].join())) k++; } while (H.size < 2 || H.size > 6 || k < 2);
          const seen = new Set(); let c = 0; for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) { if (seen.has(a + "," + b)) continue; c++; H.forEach((s) => { const [u, w] = s.split(",").map(Number); seen.add(((a + u) % m) + "," + ((b + w) % n)); }); }
          const hit = [(k * g[0]) % m, (k * g[1]) % n];
          return {
            lv: 2, q: R`Let $G=\Z_{${m}}\times\Z_{${n}}$ and $H=\langle(${h})\rangle$. Find $|G/H|$ and the order of the coset $(${g})+H$ in $G/H$.`, a: [(m * n) / H.size, k], labels: ["|G/H|", "\\text{order}"], v: [c, (() => { let s = [...H], t = 1, cur = g; const key = (z) => [...H].map((q) => { const [u, w] = q.split(",").map(Number); return ((z[0] + u) % m) + "," + ((z[1] + w) % n); }).sort().join("|"); const e = key([0, 0]); while (key(cur) !== e) { cur = [(cur[0] + g[0]) % m, (cur[1] + g[1]) % n]; t++; } return t; })()],
            hint: R`The order of the coset is the first $k$ with $k(${g})\in H$.`,
            why: [R`$H=\{${[...H].map((s) => "(" + s + ")").join(",")}\}$ has $${H.size}$ elements, so $|G/H|=\frac{${m * n}}{${H.size}}=${(m * n) / H.size}$.`, R`The multiples of $(${g})$ first land in $H$ at $k=${k}$: $${k}(${g})=(${hit})$.`, R`So the coset has order $${k}$. ${(() => { let t = 1; while ((t * g[0]) % m || (t * g[1]) % n) t++; return t === k ? R`Here that is also the order of $(${g})$ in $G$.` : R`In $G$ itself $(${g})$ has the larger order $${t}$.`; })()}`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`\langle(1\,2)\rangle`, "S_3", 0, R`$(1\,3)(1\,2)(1\,3)^{-1}=(3\,2)$, which is not in the subgroup.`], [R`\langle r\rangle`, "D_{10}", 1, R`$\langle r\rangle$ has order $10$ in a group of order $20$, so index $2$, and index $2$ subgroups are normal.`],
            [R`\langle s\rangle`, "D_4", 0, R`$rsr^{-1}=r^2s\notin\{e,s\}$.`], [R`SL_n(\R)`, R`GL_n(\R)`, 1, R`It is the kernel of $\det:GL_n(\R)\to\R^\times$, and kernels are normal.`],
            [R`\{\text{upper triangular}\}`, R`GL_2(\R)`, 0, R`Conjugating $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ by the swap $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ gives a lower triangular matrix.`], [R`\{e,(1\,2)(3\,4),(1\,3)(2\,4),(1\,4)(2\,3)\}`, "S_4", 1, R`It is $e$ together with the whole conjugacy class of type $(2,2)$. A union of classes that is a subgroup is normal.`],
            [R`\langle(1\,2\,3\,4)\rangle`, "S_4", 0, R`Conjugating by $(1\,2)$ gives $(2\,1\,3\,4)$, which is not a power of $(1\,2\,3\,4)$.`], [R`\langle i\rangle`, "Q_8", 1, R`$|\langle i\rangle|=4$ has index $2$. (In fact every subgroup of $Q_8$ is normal.)`],
            [R`\{\text{diagonal}\}`, R`GL_2(\R)`, 0, R`$\begin{pmatrix}1&1\\0&1\end{pmatrix}\begin{pmatrix}1&0\\0&2\end{pmatrix}\begin{pmatrix}1&1\\0&1\end{pmatrix}^{-1}=\begin{pmatrix}1&1\\0&2\end{pmatrix}$ is not diagonal.`], [R`\{\text{nonzero scalar matrices}\}`, R`GL_n(\R)`, 1, R`Scalar matrices commute with everything, so $gzg^{-1}=z$. The centre is always normal.`],
          ]);
          return { q: R`Is $H=${c[0]}$ a normal subgroup of $G=${c[1]}$?`, mc: ["Normal", "Not normal"], keep: true, ans: c[2] ? 0 : 1, hint: R`Conjugate an element of $H$ by something outside $H$, or find a structural reason.`, why: [c[3], c[2] ? R`So $gHg^{-1}=H$ for all $g\in G$.` : R`One failed conjugate is enough: $H$ is not normal.`] };
        },
        (r) => {
          const [nm, V, E, F] = r.pick([["tetrahedron", 4, 6, 4], ["cube", 8, 12, 6], ["octahedron", 6, 12, 8], ["dodecahedron", 20, 30, 12], ["icosahedron", 12, 30, 20]]), [w, k] = r.pick([["vertex", V], ["edge", E], ["face", F]]), G = 2 * E;
          return {
            q: R`The rotation group of a regular ${nm} ($${V}$ vertices, $${E}$ edges, $${F}$ faces) acts transitively on its ${w === "vertex" ? "vertices" : w + "s"}. The group has order $${G}$. How many rotations keep a given ${w} in place (as a set)?`, a: G / k, v: w === "edge" ? 2 : w === "vertex" ? (2 * E) / V : (2 * E) / F,
            why: [R`Orbit-stabilizer: $|G|=|\text{orbit}|\cdot|\text{stabilizer}|$, and the orbit is all $${k}$ ${w === "vertex" ? "vertices" : w + "s"}.`, R`So the stabilizer has order $\frac{${G}}{${k}}=${G / k}$${w === "edge" ? ": the identity and the half turn about the axis through the edge's midpoint." : w === "face" ? ": the rotations of that face, one for each of its edges." : ": rotations about the axis through it, one for each edge meeting there."}`],
          };
        },
        (r) => {
          const n = r.int(3, 16), D = dih(n), seen = new Set(); let c = 0; const inv = (x) => D.el.find((y) => D.mul(x, y).every((v) => v === 0)); D.el.forEach((x) => { if (seen.has(x.join())) return; c++; D.el.forEach((g) => seen.add(D.mul(D.mul(g, x), inv(g)).join())); });
          return {
            lv: 3, q: R`How many conjugacy classes does the dihedral group $D_{${n}}$ of order $${2 * n}$ have?`, a: n % 2 ? (n + 3) / 2 : (n + 6) / 2, v: c, hint: R`$sr^ks^{-1}=r^{-k}$ and $r\,(r^ks)\,r^{-1}=r^{k+2}s$.`,
            why: n % 2 ? [R`Rotations: $\{e\}$ alone, and pairs $\{r^k,r^{-k}\}$: $1+\frac{${n - 1}}2=${(n + 1) / 2}$ classes.`, R`Reflections: conjugating by $r$ changes $k$ by $2$, and $${n}$ is odd, so every $k$ is reached: $1$ class.`, R`Total $${(n + 3) / 2}$.`]
              : [R`Rotations: $\{e\}$ and $\{r^{${n / 2}}\}$ alone, the rest in pairs $\{r^k,r^{-k}\}$: $2+\frac{${n - 2}}2=${(n + 2) / 2}$ classes.`, R`Reflections $r^ks$: conjugation changes $k$ by an even number, and $${n}$ is even, so even and odd $k$ stay apart: $2$ classes.`, R`Total $${(n + 6) / 2}$.`],
          };
        },
        {
          lv: 2, q: R`Select every statement that is true for all finite groups $G$.`, hint: R`Keep $A_4$, $D_4$ and $Q_8$ in mind.`,
          multi: [[R`If $d$ divides $|G|$ then $G$ has a subgroup of order $d$`, false], [R`If $[G:H]=2$ then $H$ is normal`, true], [R`If $N\trianglelefteq H$ and $H\trianglelefteq G$ then $N\trianglelefteq G$`, false], [R`If $G/Z(G)$ is cyclic then $G$ is abelian`, true], [R`If every subgroup of $G$ is normal then $G$ is abelian`, false], [R`If $|G|=p^2$ with $p$ prime then $G$ is abelian`, true]],
          why: [R`$A_4$ has no subgroup of order $6$.`, R`Index $2$: the only cosets are $H$ and its complement, so left and right cosets agree.`, R`In $D_4$, $\langle s\rangle\trianglelefteq\{e,s,r^2,r^2s\}\trianglelefteq D_4$ but $rsr^{-1}=r^2s\ne s$.`, R`If $G/Z=\langle gZ\rangle$, every element is $g^iz$, and these commute. Combined with a nontrivial centre this settles order $p^2$.`, R`In $Q_8$ every subgroup is normal, yet $ij=-ji$.`],
        },
        {
          lv: 2, q: R`"For any subgroup $H$, $(aH)(bH)=abH$ is well defined." Let $a'=ah$, $b'=bh'$ with $h,h'\in H$. Which step fails?`, keep: true, ans: 1, hint: R`Which factors were moved past each other?`,
          mc: [R`$a'b'=(ah)(bh')=a(hb)h'$`, R`$a(hb)h'=a(bh)h'=ab(hh')$`, R`$hh'\in H$, so if the previous line holds, $a'b'\in abH$`, R`If $a'b'\in abH$ then $a'b'H=abH$`],
          why: [R`$hb=bh$ is not available. What is needed is the weaker $hb=bh''$ for **some** $h''\in H$, i.e. $b^{-1}hb\in H$.`, R`That is precisely normality, and with it $a'b'=ab(h''h')\in abH$.`, R`In $S_3$ with $H=\langle(1\,2)\rangle$ the product of cosets really does depend on the representatives.`],
        },
        {
          lv: 3, q: R`$|G|=p^2$, $p$ prime. Order the proof that $G$ is abelian.`, hint: R`First show the centre is nontrivial.`,
          order: [R`Write the class equation $p^2=|Z(G)|+\sum_i[G:C_G(x_i)]$, over the conjugacy classes with more than one element`, R`Each index $[G:C_G(x_i)]$ is greater than $1$ and divides $p^2$, so $p$ divides it`, R`Hence $p\mid|Z(G)|$, so $|Z(G)|$ is $p$ or $p^2$`, R`If $|Z(G)|=p$, then $G/Z(G)$ has order $p$ and is cyclic, which forces $G$ to be abelian, so $Z(G)=G$, contradicting $|Z(G)|=p$`, R`Therefore $|Z(G)|=p^2$ and $G$ is abelian`],
          why: [R`The sum is over non-central classes, so every term is bigger than $1$. That is what makes it divisible by $p$.`, R`Only then can you read off $p\mid|Z(G)|$, leaving two cases.`, R`The last case is eliminated by the lemma "$G/Z(G)$ cyclic implies $G$ abelian".`],
        },
        {
          lv: 2, q: R`Prove: if $G/Z(G)$ is cyclic, then $G$ is abelian.`, hint: R`Write every element of $G$ using a generator of the quotient.`,
          proof: {
            model: [R`Let $Z=Z(G)$ and $G/Z=\langle gZ\rangle$.`, R`Let $x,y\in G$. Then $xZ=g^mZ$ and $yZ=g^nZ$ for some integers $m,n$, so $x=g^mz$ and $y=g^nw$ with $z,w\in Z$.`, R`Since $z,w$ commute with everything, $xy=g^mzg^nw=g^{m+n}zw$ and $yx=g^nwg^mz=g^{n+m}wz=g^{m+n}zw$.`, R`So $xy=yx$ for all $x,y$, and $G$ is abelian. (Then $Z=G$, so in fact $G/Z$ is trivial.)`],
            rubric: [R`Uses a generator $gZ$ of the quotient`, R`Writes arbitrary elements as $g^mz$ with $z$ central`, R`Moves central elements and powers of $g$ correctly`, R`Concludes $xy=yx$`],
          },
        },
        {
          lv: 3, q: R`Let $G$ be finite, $p$ the **smallest** prime dividing $|G|$, and $H\le G$ with $[G:H]=p$. Prove $H$ is normal.`, hint: R`Let $G$ act on the $p$ cosets of $H$ and study the kernel.`,
          proof: {
            model: [R`$G$ acts on the set of left cosets $G/H$ by $g\cdot aH=gaH$, giving a homomorphism $\phi:G\to S_p$. Let $K=\ker\phi$, a normal subgroup.`, R`If $g\in K$ then $gH=H$, so $g\in H$. Thus $K\le H$.`, R`$G/K$ is isomorphic to a subgroup of $S_p$, so $[G:K]$ divides $p!$. Also $[G:K]=[G:H][H:K]=p[H:K]$, so $[H:K]$ divides $(p-1)!$.`, R`$[H:K]$ divides $|G|$, so every prime factor of it is at least $p$. But every prime factor of $(p-1)!$ is less than $p$. Hence $[H:K]=1$.`, R`So $H=K$ is the kernel of a homomorphism and is normal.`],
            rubric: [R`Uses the action on cosets and its kernel $K$`, R`Shows $K\subseteq H$`, R`Gets $[H:K]\mid(p-1)!$ from the embedding in $S_p$`, R`Uses minimality of $p$ to force $[H:K]=1$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    homs: {
      guide: {
        ideas: [
          R`$\phi:G\to H$ is a homomorphism if $\phi(ab)=\phi(a)\phi(b)$. $\ker\phi$ is normal in $G$, $\im\phi$ is a subgroup of $H$, and $\phi$ is injective iff $\ker\phi=\{e\}$.`,
          R`**First isomorphism theorem:** $G/\ker\phi\cong\im\phi$. So $|G|=|\ker\phi||\im\phi|$.`,
          R`**Second:** $HN/N\cong H/(H\cap N)$ if $N\trianglelefteq G$. **Third:** $(G/N)/(M/N)\cong G/M$. **Correspondence:** subgroups of $G/N$ are $H/N$ with $N\le H\le G$.`,
          R`A homomorphism is determined by its values on generators. Those values must satisfy the relations: from $\Z_m$, $1\mapsto h$ is allowed iff $h^m=e$.`,
          R`If $M,N\trianglelefteq G$, $M\cap N=\{e\}$ and $MN=G$, then $G\cong M\times N$.`,
        ],
        approach: [
          R`To identify $G/N$, find a homomorphism onto a familiar group with kernel exactly $N$.`,
          R`To count homomorphisms, list possible images of generators and check the relations.`,
          R`If a map is defined on cosets or classes, check it is well defined before anything else.`,
          R`Use orders: $|\phi(g)|$ divides $|g|$, and $|\im\phi|$ divides both $|G|$ and $|H|$ when these are finite.`,
        ],
        ex: {
          q: R`Show $\R/\Z\cong S^1$, the circle group $\{z\in\C:|z|=1\}$.`,
          s: [R`$\phi(x)=e^{2\pi ix}$ satisfies $\phi(x+y)=\phi(x)\phi(y)$ and maps $\R$ onto $S^1$.`, R`$\ker\phi=\{x:e^{2\pi ix}=1\}=\Z$.`, R`The first isomorphism theorem finishes it.`],
          a: R`$\R/\Z\cong S^1$ via $x+\Z\mapsto e^{2\pi ix}$`,
          fig: fig.cd([["R", "S^1"], ["R/Z", ""]], [[0, 0, 0, 1, "φ"], [0, 0, 1, 0, "π"], [1, 0, 0, 1, "≅", { c: 2 }]], { alt: "First isomorphism theorem triangle" }),
        },
        traps: [
          R`$x\mapsto x$ from $\Z_6$ to $\Z_4$ is not well defined, since $6\equiv0$ in $\Z_6$ but not in $\Z_4$.`,
          R`$G/N\cong H$ does not imply $G\cong N\times H$: compare $\Z_4$ and $\Z_2\times\Z_2$.`,
          R`Images of normal subgroups are normal in $\im\phi$, not necessarily in $H$.`,
        ],
      },
      qs: [
        (r) => {
          const n = r.int(4, 24), m = r.pick([n * r.int(1, 3), r.int(4, 30), r.int(4, 30)]), g = f.gcd(m, n), H = range(n).filter((h) => (m * h) % n === 0), on = H.filter((h) => new Set(range(m).map((i) => (i * h) % n)).size === n).length;
          return {
            q: R`How many homomorphisms $\Z_{${m}}\to\Z_{${n}}$ are there, and how many of them are onto?`, a: [g, m % n ? 0 : phi(n)], labels: ["\\text{all}", "\\text{onto}"], v: [H.length, on],
            hint: R`A homomorphism is determined by $h=\phi(1)$. What must $h$ satisfy?`,
            why: [R`$\phi(1)=h$ is allowed iff $${m}h\equiv0\pmod{${n}}$, which has $\gcd(${m},${n})=${g}$ solutions.`, m % n ? R`The image has order dividing $\gcd(${m},${n})=${g}<${n}$, so none is onto.` : R`It is onto iff $h$ generates $\Z_{${n}}$, and all $\varphi(${n})=${phi(n)}$ generators are allowed because $${n}\mid${m}$.`],
          };
        },
        (r) => {
          let n, m, k; do { n = r.int(6, 40); m = r.int(6, 40); k = r.int(2, m - 1); } while ((k * n) % m || f.gcd(k, m) === 1); const im = m / f.gcd(k, m), ker = n / im;
          return {
            q: R`$\phi:\Z_{${n}}\to\Z_{${m}}$, $\phi(x)=${k}x$, is a well-defined homomorphism. Find $|\im\phi|$ and $|\ker\phi|$.`, a: [im, ker], labels: ["|\\operatorname{im}\\phi|", "|\\ker\\phi|"], v: [new Set(range(n).map((x) => (k * x) % m)).size, range(n).filter((x) => (k * x) % m === 0).length],
            why: [R`$\im\phi=\langle${k}\rangle\le\Z_{${m}}$ has order $\frac{${m}}{\gcd(${m},${k})}=${im}$.`, R`$|\ker\phi|=\frac{|\Z_{${n}}|}{|\im\phi|}=\frac{${n}}{${im}}=${ker}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 3), a = r.int(2, 12), b = r.int(2, 12), c = r.int(2, 12), n = r.int(3, 9), S3 = allP(3), pw3 = (p, k) => range(k).reduce((x) => mulP(p, x), range(3)), id = (p) => p.every((v, i) => v === i);
          const K = [
            () => [R`\Z_{${a}}\times\Z_{${b}}\to\Z_{${c}}`, f.gcd(a, c) * f.gcd(b, c), range(c).filter((h) => (a * h) % c === 0).length * range(c).filter((h) => (b * h) % c === 0).length, [R`Choose the images $h,k$ of $(1,0)$ and $(0,1)$ independently. $\Z_{${c}}$ is abelian, so the only conditions are $${a}h=0$ and $${b}k=0$.`, R`These have $\gcd(${a},${c})=${f.gcd(a, c)}$ and $\gcd(${b},${c})=${f.gcd(b, c)}$ solutions.`, R`Multiply: $${f.gcd(a, c) * f.gcd(b, c)}$.`]],
            () => [R`S_{${n}}\to\Z_{${c}}`, c % 2 ? 1 : 2, range(c).filter((h) => (2 * h) % c === 0).length, [R`All transpositions are conjugate and $\Z_{${c}}$ is abelian, so they all have the same image $h$, with $2h=0$. Transpositions generate $S_{${n}}$, so $h$ determines $\phi$.`, c % 2 ? R`$${c}$ is odd, so $h=0$ and only the trivial map exists.` : R`$h=0$ gives the trivial map and $h=${c / 2}$ gives the sign map. Both are homomorphisms, so there are $2$.`]],
            () => [R`D_{${n}}\to\{\pm1\}`, n % 2 ? 2 : 4, [1, -1].flatMap((x) => [1, -1].map((y) => x ** n === 1 && y * x * y === 1 / x)).filter(Boolean).length, [R`$D_{${n}}$ is generated by $r,s$ with $r^{${n}}=s^2=e$, $srs=r^{-1}$. Let $x,y=\pm1$ be the images. $y^2=1$ and $yxy=x=x^{-1}$ hold automatically.`, n % 2 ? R`$x^{${n}}=1$ with $${n}$ odd forces $x=1$, so only $y$ is free: $2$ maps.` : R`$x^{${n}}=1$ is automatic as $${n}$ is even, so $x$ and $y$ are free: $4$ maps.`]],
            () => [R`\Z_{${a}}\to S_3`, 1 + (a % 2 ? 0 : 3) + (a % 3 ? 0 : 2), S3.filter((p) => id(pw3(p, a))).length, [R`$\phi$ is determined by $\phi(1)=\sigma$, which must satisfy $\sigma^{${a}}=e$.`, R`$S_3$ has $1$ identity, $3$ elements of order $2$ and $2$ of order $3$.`, R`${a % 2 ? "Order $2$ is not allowed" : "Order $2$ is allowed"} and ${a % 3 ? "order $3$ is not allowed" : "order $3$ is allowed"}, because orders must divide $${a}$: total $${1 + (a % 2 ? 0 : 3) + (a % 3 ? 0 : 2)}$.`]],
          ][t]();
          return { lv: 2, q: R`How many homomorphisms $${K[0]}$ are there?`, a: K[1], v: K[2], hint: R`Decide where the generators can go.`, why: K[3] };
        },
        (r) => {
          const n = r.int(2, 7), O = ["$\\R$ (addition)", "$\\R_{>0}$ (multiplication)", "$S^1$", "$\\C^\\times$", "$\\{\\pm1\\}$", "$\\Z$", "$\\R^\\times$"];
          const c = r.pick([
            [R`\R/\Z`, 2, R`$x\mapsto e^{2\pi ix}$ maps $\R$ onto $S^1$ with kernel $\Z$.`, [0, 5, 6]], [R`\C^\times/S^1`, 1, R`$z\mapsto|z|$ maps $\C^\times$ onto $\R_{>0}$ with kernel $S^1$.`, [2, 3, 6]], [R`GL_{${n}}(\R)/SL_{${n}}(\R)`, 6, R`$\det$ maps $GL_{${n}}(\R)$ onto $\R^\times$ with kernel $SL_{${n}}(\R)$. Negative determinants occur, so the image isn't just $\R_{>0}$.`, [1, 4, 3]],
            [R`\C^\times/\{z:z^{${n}}=1\}`, 3, R`$z\mapsto z^{${n}}$ maps $\C^\times$ **onto** itself with kernel the $${n}$th roots of unity. A quotient by a nontrivial subgroup can be isomorphic to the whole group.`, [5, 1, 6]], [R`S_{${n + 1}}/A_{${n + 1}}`, 4, R`The sign map is onto $\{\pm1\}$ with kernel $A_{${n + 1}}$.`, [5, 2, 3]],
            [R`\R^\times/\R_{>0}`, 4, R`$x\mapsto\frac x{|x|}$ maps $\R^\times$ onto $\{\pm1\}$ with kernel $\R_{>0}$.`, [1, 2, 5]], [R`(\Z\times\Z)/\langle(1,${n})\rangle`, 5, R`$(x,y)\mapsto y-${n}x$ maps $\Z\times\Z$ onto $\Z$ with kernel $\langle(1,${n})\rangle$.`, [4, 2, 0]], [R`\C/\R`, 0, R`$z\mapsto\operatorname{Im}z$ maps $\C$ onto $\R$ (addition) with kernel $\R$.`, [2, 3, 5]],
          ]);
          return { lv: 2, q: R`Which group is $${c[0]}$ isomorphic to?`, mc: [O[c[1]], ...c[3].filter((i) => !(c[1] === 0 && i === 1) && !(c[1] === 1 && i === 0)).map((i) => O[i])], hint: R`Find a homomorphism out of the big group whose kernel is the subgroup.`, why: [c[2], R`The first isomorphism theorem says the quotient is isomorphic to the image. To rule out the rest, count elements of finite order: only the identity in $\R$, $\R_{>0}$ and $\Z$, just $\pm1$ in $\R^\times$, and all roots of unity in $S^1$ and $\C^\times$. $\Z$ is cyclic, unlike $\R$.`] };
        },
        (r) => {
          let a, b, c, d, D, g; do { [a, b, c, d] = range(4).map(() => r.nz(-6, 6)); D = Math.abs(a * d - b * c); g = [a, b, c, d].reduce((x, y) => (x || y ? f.gcd(x, y) : 0)); } while (D < 2 || D > 60 || [a, b].every((x) => !x) || [c, d].every((x) => !x) || (a === 0 && c === 0));
          let N = 1; const inL = (x, y) => { const s = (x * d - y * c) / (a * d - b * c), t = (a * y - b * x) / (a * d - b * c); return Number.isInteger(s) && Number.isInteger(t); }; while (!inL(N, 0) || !inL(0, N)) N++;
          return {
            lv: 3, q: R`$(\Z\times\Z)/\langle(${a},${b}),(${c},${d})\rangle\cong\Z_{d_1}\times\Z_{d_2}$ with $d_1\mid d_2$. Find $d_1$ and $d_2$.`, a: [g, D / g], labels: ["d_1", "d_2"], v: [D / N, N],
            hint: R`The order of the quotient is $|\det|$. $d_1$ is the gcd of all the entries.`,
            why: [R`Row and column operations on $\begin{pmatrix}${a}&${b}\\${c}&${d}\end{pmatrix}$ change bases without changing the quotient, and lead to $\operatorname{diag}(d_1,d_2)$ with $d_1\mid d_2$.`, R`They preserve the gcd of the entries, so $d_1=${g}$, and the size of the determinant, so $d_1d_2=|${f.par(a)}\cdot${f.par(d)}-${f.par(b)}\cdot${f.par(c)}|=${D}$.`, R`Hence $d_2=${D / g}$${g === 1 ? ", and the quotient is cyclic" : ", and the quotient is not cyclic"}.`],
          };
        },
        {
          lv: 2, q: R`$\phi:G\to H$ is a homomorphism of finite groups. Select every statement that must be true.`, hint: R`For the false ones, look at inclusions, and at groups of order $4$ and $8$.`,
          multi: [[R`$|\phi(g)|$ divides $|g|$ for every $g\in G$`, true], [R`If $N\trianglelefteq G$ then $\phi(N)\trianglelefteq H$`, false], [R`If $M\trianglelefteq H$ then $\phi^{-1}(M)\trianglelefteq G$`, true], [R`If $G$ is cyclic then $\phi(G)$ is cyclic`, true], [R`If $\phi$ is onto with kernel $K$ then $G\cong K\times H$`, false], [R`If $M,N\trianglelefteq G$ and $G/M\cong G/N$ then $M\cong N$`, false]],
          why: [R`$\phi(g)^{|g|}=\phi(e)=e$, so $|\phi(g)|$ divides $|g|$. Images of generators generate the image.`, R`The inclusion of $\langle(1\,2)\rangle$ in $S_3$ sends a normal subgroup to one that isn't normal. It is normal only in the image.`, R`$\phi^{-1}(M)$ is the kernel of $G\to H\to H/M$, so it is normal.`, R`$\Z_4\to\Z_2$ has kernel $\Z_2$, but $\Z_4\not\cong\Z_2\times\Z_2$.`, R`In $\Z_4\times\Z_2$ the subgroups $\langle(1,0)\rangle\cong\Z_4$ and $\langle(2,0),(0,1)\rangle\cong\Z_2\times\Z_2$ both have quotient $\Z_2$.`],
        },
        {
          q: R`"Define $\phi:\Z_6\to\Z_4$ by $\phi([x]_6)=[x]_4$. Then $\Z_4$ is a quotient of $\Z_6$." Which step fails first?`, keep: true, ans: 0, hint: R`$[0]_6=[6]_6$.`,
          mc: [R`$\phi$ is a well-defined function on $\Z_6$`, R`If $\phi$ is well defined, $\phi([x]+[y])=[x+y]_4=\phi([x])+\phi([y])$`, R`$\phi$ is onto, since every class in $\Z_4$ is $[x]_4$ for some $x$`, R`If $\phi$ is an onto homomorphism then $\Z_4\cong\Z_6/\ker\phi$`],
          why: [R`$[0]_6=[6]_6$ but $[0]_4\ne[6]_4=[2]_4$. The formula gives two values for the same input.`, R`The later steps are conditional and fine in themselves.`, R`The conclusion is impossible anyway: $4$ doesn't divide $6$. $[x]_m\mapsto[x]_n$ is well defined exactly when $n\mid m$.`],
        },
        {
          lv: 2, q: R`$\phi:G\to H$ is a homomorphism with kernel $K$. Order the proof that $G/K\cong\phi(G)$.`, hint: R`You can't use a map before knowing it is well defined.`,
          order: [R`Try to define $\bar\phi:G/K\to\phi(G)$ by $\bar\phi(gK)=\phi(g)$`, R`If $gK=g'K$ then $g'=gk$ with $k\in K$, so $\phi(g')=\phi(g)\phi(k)=\phi(g)$. So $\bar\phi$ is well defined`, R`$\bar\phi(gK\cdot g'K)=\phi(gg')=\phi(g)\phi(g')$, so this function $\bar\phi$ is a homomorphism`, R`Because $\bar\phi$ is a homomorphism, injectivity follows from its kernel: $\phi(g)=e$ gives $g\in K$, so $gK=K$`, R`$\bar\phi$ is also onto $\phi(G)$ by construction, so this injective homomorphism is an isomorphism`],
          why: [R`Well-definedness is checked right after the formula, since a formula on representatives might depend on the choice.`, R`Testing injectivity through the kernel is legitimate only for homomorphisms.`, R`Surjectivity is onto $\phi(G)$, not onto $H$.`],
        },
        {
          lv: 2, q: R`Let $M,N\trianglelefteq G$ with $M\cap N=\{e\}$ and $MN=G$. Prove $G\cong M\times N$.`, hint: R`Show elements of $M$ commute with elements of $N$ by looking at $mnm^{-1}n^{-1}$.`,
          proof: {
            model: [R`Let $m\in M$, $n\in N$ and $c=mnm^{-1}n^{-1}$. Then $c=(mnm^{-1})n^{-1}\in N$ since $N$ is normal, and $c=m(nm^{-1}n^{-1})\in M$ since $M$ is normal. So $c\in M\cap N=\{e\}$ and $mn=nm$.`, R`Define $\phi:M\times N\to G$ by $\phi(m,n)=mn$. Then $\phi((m,n)(m',n'))=mm'nn'=mnm'n'=\phi(m,n)\phi(m',n')$, using $m'n=nm'$. So $\phi$ is a homomorphism.`, R`Injective: $mn=e$ gives $m=n^{-1}\in M\cap N$, so $m=n=e$.`, R`Onto: $G=MN$. So $\phi$ is an isomorphism.`],
            rubric: [R`Shows the commutator lies in both $M$ and $N$ using normality of each`, R`Defines $\phi(m,n)=mn$ and checks the homomorphism property`, R`Uses $M\cap N=\{e\}$ for injectivity`, R`Uses $MN=G$ for surjectivity`],
          },
        },
        {
          lv: 3, q: R`Let $H\le G$ have finite index $n$ ($G$ may be infinite). Prove there is $N\trianglelefteq G$ with $N\le H$ and $[G:N]$ dividing $n!$. Deduce that an infinite simple group has no proper subgroup of finite index.`, hint: R`$G$ permutes the $n$ cosets of $H$.`,
          proof: {
            model: [R`$G$ acts on the $n$ left cosets of $H$ by left multiplication: $g\cdot aH=gaH$. This is a homomorphism $\phi:G\to S_n$. Let $N=\ker\phi\trianglelefteq G$.`, R`If $g\in N$ then $g$ fixes the coset $H$, so $gH=H$ and $g\in H$. Thus $N\le H$.`, R`By the first isomorphism theorem $G/N\cong\phi(G)\le S_n$, so by Lagrange $[G:N]=|\phi(G)|$ divides $n!$.`, R`Let $G$ be infinite and simple with a proper subgroup $H$ of finite index. The $N$ above is normal, so $N=\{e\}$ or $N=G$. $N\le H\ne G$ excludes $N=G$. $N=\{e\}$ gives $|G|=[G:N]\le n!$, contradicting that $G$ is infinite.`],
            rubric: [R`Sets up the action on cosets as a homomorphism to $S_n$`, R`Shows the kernel lies in $H$`, R`Applies the first isomorphism theorem and Lagrange`, R`Handles both possibilities for $N$ in the simple case`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    rings: {
      guide: {
        ideas: [
          R`Rings here are commutative with $1$ unless stated. $a$ is a **unit** if $ab=1$ for some $b$, and a **zero divisor** if $ab=0$ for some $b\ne0$. A **domain** has no zero divisors except $0$ (and $1\ne0$).`,
          R`An **ideal** $I$ is an additive subgroup with $RI\subseteq I$. Ideals are exactly the kernels of ring homomorphisms, and $R/\ker\phi\cong\im\phi$.`,
          R`$I$ is **prime** iff $R/I$ is a domain, **maximal** iff $R/I$ is a field. So maximal implies prime.`,
          R`**Chinese remainder theorem:** if $I+J=R$ then $I\cap J=IJ$ and $R/IJ\cong R/I\times R/J$.`,
          R`Finite domains are fields. An ideal containing a unit is the whole ring.`,
        ],
        approach: [
          R`To decide if $I$ is prime or maximal, identify $R/I$ by setting generators to $0$ one at a time.`,
          R`In $\Z_n$, use the factorization of $n$: units are coprime to $n$, nilpotents are multiples of every prime factor.`,
          R`To count idempotents, units or solutions mod $n$, split by the CRT and multiply.`,
          R`To show an element is in an ideal, write it as a combination. To show it isn't, pass to the quotient.`,
        ],
        ex: {
          q: R`Is $(x^2+1,\,5)$ maximal in $\Z[x]$? Is $(x^2+1,\,3)$?`,
          s: [R`$\Z[x]/(5,x^2+1)\cong\F_5[x]/(x^2+1)$, and $x^2+1=(x-2)(x-3)$ over $\F_5$, so there are zero divisors: not even prime.`, R`Over $\F_3$, $x^2+1$ has no root, so it is irreducible and the quotient is a field with $9$ elements: maximal.`],
          a: R`No; yes`,
        },
        traps: [
          R`$a^2=a$ gives $a=0$ or $1$ only in a domain. In $\Z_6$, $3^2=3$.`,
          R`Preimages of prime ideals are prime, but preimages of maximal ideals need not be maximal: $(0)\subset\Q$ pulls back to $(0)\subset\Z$.`,
          R`$IJ\subseteq I\cap J$, with equality not guaranteed: $I=J=(2)$ in $\Z$.`,
        ],
        fig: fig.graph({ "Z": [0.5, 0], "(2)": [0.2, 0.36], "(3)": [0.8, 0.36], "(4)": [0.2, 0.72], "(6)": [0.8, 0.72], "(12)": [0.5, 1] }, [["Z", "(2)"], ["Z", "(3)"], ["(2)", "(4)"], ["(2)", "(6)"], ["(3)", "(6)"], ["(4)", "(12)"], ["(6)", "(12)"]], { w: 250, h: 210, alt: "Ideals of Z containing 12" }),
        figcap: R`Ideals of $\Z$ containing $(12)$ match ideals of $\Z_{12}$. The maximal ones, $(2)$ and $(3)$, sit just below $\Z$.`,
      },
      qs: [
        (r) => {
          const a = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30]), b = r.pick(range(40, 4).filter((x) => x !== a && f.gcd(x, a) > 1 && x % a && a % x)), g = f.gcd(a, b), l = f.lcm(a, b); let m = 1; while (m % a || m % b) m++; let t = 1; const S = new Set(); for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) if (a * i + b * j > 0) S.add(a * i + b * j); t = Math.min(...S);
          return {
            q: R`In $\Z$ let $I=(${a})$ and $J=(${b})$. Find positive generators of $I+J$, $I\cap J$ and $IJ$.`, a: [g, l, a * b], labels: ["I+J", "I\\cap J", "IJ"], v: [t, m, a * b],
            why: [R`$I+J=\{${a}x+${b}y\}=(\gcd(${a},${b}))=(${g})$, by Bezout.`, R`$I\cap J$ is the common multiples: $(\operatorname{lcm}(${a},${b}))=(${l})$.`, R`$IJ=(${a}\cdot${b})=(${a * b})$, strictly smaller than $I\cap J$ because the ideals aren't comaximal.`],
          };
        },
        (r) => {
          const n = r.pick([8, 12, 16, 18, 20, 24, 27, 28, 36, 40, 45, 48, 50, 54, 60, 72]), F = f.factor(n), rad = F.reduce((s, [p]) => s * p, 1), G = range(n);
          return {
            q: R`In the ring $\Z_{${n}}$, how many units are there, and how many nilpotent elements (including $0$)?`, a: [phi(n), n / rad], labels: ["\\text{units}", "\\text{nilpotents}"], v: [G.filter((x) => G.some((y) => (x * y) % n === 1)).length, G.filter((x) => pm(x, 8, n) === 0).length],
            hint: R`$x$ is nilpotent iff every prime factor of $${n}$ divides $x$.`,
            why: [R`$${n}=${F.map(([p, e]) => p + (e > 1 ? "^{" + e + "}" : "")).join("\\cdot")}$.`, R`Units are the classes coprime to $${n}$: $\varphi(${n})=${phi(n)}$.`, R`$x^k\equiv0$ for some $k$ iff ${F.length > 1 ? R`$${F.map((q) => q[0]).join("\\cdot")}=${rad}$` : R`$${rad}$`} divides $x$, which gives $\frac{${n}}{${rad}}=${n / rad}$ classes.`],
          };
        },
        (r) => {
          const m = r.pick([3, 4, 5, 7, 8, 9]), n = r.pick([5, 7, 9, 11, 13].filter((x) => f.gcd(x, m) === 1 && x !== m)), b = r.int(1, n - 1), a = r.pick(range(m).filter((y) => y && y !== b % m)), x = range(m * n).find((y) => y % m === a && y % n === b), inv = range(m).find((k) => (k * n) % m === 1), k0 = f.mod((a - b) * inv, m);
          return {
            q: R`Find the unique $x$ with $0\le x<${m * n}$, $x\equiv${a}\pmod{${m}}$ and $x\equiv${b}\pmod{${n}}$.`, a: b + n * k0, v: x, hint: R`Write $x=${b}+${n}k$ and substitute in the other congruence.`,
            why: [R`$\gcd(${m},${n})=1$, so by the CRT $\Z_{${m * n}}\cong\Z_{${m}}\times\Z_{${n}}$ and there is exactly one solution.`, R`$x=${b}+${n}k\equiv${a}\pmod{${m}}$ gives $${n % m === 1 ? '' : n % m}k\equiv${f.mod(a - b, m)}\pmod{${m}}$, so $k\equiv${k0}$.`, R`$x=${b}+${n}\cdot${k0}=${b + n * k0}$.`],
          };
        },
        (r) => {
          const n = r.pick([6, 10, 12, 15, 20, 21, 30, 36, 42, 45, 60, 66, 70, 84, 90, 105]), F = f.factor(n), w = F.length, E = range(n).filter((x) => (x * x) % n === x), x = E[2];
          return {
            lv: 2, q: R`How many idempotents ($x^2=x$) does the ring $\Z_{${n}}$ have?`, a: 2 ** w, v: E.length, hint: R`In $\Z_{p^k}$ the only idempotents are $0$ and $1$. Use the CRT.`,
            why: [R`$\Z_{${n}}\cong${F.map(([p, e]) => `\\Z_{${p ** e}}`).join("\\times")}$ by the CRT.`, R`In $\Z_{p^k}$, $x(x-1)=0$ with $x$ and $x-1$ coprime forces $x=0$ or $1$.`, R`So each of the $${w}$ coordinates is $0$ or $1$: $2^{${w}}=${2 ** w}$ idempotents. A nontrivial one is $${x}$: $${x}^2=${x * x}\equiv${x}$.`],
          };
        },
        (r) => {
          const O = ["Maximal", "Prime but not maximal", "Not prime"], p = r.pick([3, 7, 11, 19]), q = r.pick([5, 13, 17, 29]), s = range(q).find((x) => (x * x + 1) % q === 0);
          const c = r.pick([
            [R`(x)`, R`\Z[x]`, 1, R`$\Z[x]/(x)\cong\Z$, a domain but not a field.`], [R`(${p},\,x)`, R`\Z[x]`, 0, R`$\Z[x]/(${p},x)\cong\F_{${p}}$, a field.`], [R`(x^2+1)`, R`\R[x]`, 0, R`$\R[x]/(x^2+1)\cong\C$, a field.`], [R`(x^2+1)`, R`\C[x]`, 2, R`$x^2+1=(x-i)(x+i)$, a product of two elements outside the ideal.`],
            [R`(x^2+1)`, R`\Z[x]`, 1, R`$\Z[x]/(x^2+1)\cong\Z[i]$, a domain in which $2$ is not a unit.`], [R`(${q},\,x^2+1)`, R`\Z[x]`, 2, R`The quotient is $\F_{${q}}[x]/(x^2+1)$, and $x^2+1=(x-${s})(x+${s})$ over $\F_{${q}}$ since $${s}^2\equiv-1$. It has zero divisors.`], [R`(${p},\,x^2+1)`, R`\Z[x]`, 0, R`$-1$ is not a square mod $${p}$ (as $${p}\equiv3\pmod4$), so $x^2+1$ is irreducible over $\F_{${p}}$ and the quotient is a field with $${p * p}$ elements.`],
            [R`(x)`, R`\Q[x,y]`, 1, R`$\Q[x,y]/(x)\cong\Q[y]$, a domain but not a field.`], [R`(x,\,y-${p})`, R`\Q[x,y]`, 0, R`Evaluating at $(0,${p})$ gives $\Q[x,y]/(x,y-${p})\cong\Q$, a field.`], [R`(xy)`, R`\Q[x,y]`, 2, R`$xy$ is in the ideal but neither $x$ nor $y$ is.`], [R`(4,\,x)`, R`\Z[x]`, 2, R`The quotient is $\Z_4$, where $2\cdot2=0$.`], [R`(x^2-${p})`, R`\Q[x]`, 0, R`$x^2-${p}$ has no rational root, so it is irreducible, and $\Q[x]/(x^2-${p})\cong\Q(\sqrt{${p}})$.`],
          ]);
          return { lv: 2, q: R`What kind of ideal is $I=${c[0]}$ in $${c[1]}$?`, mc: O, keep: true, ans: c[2], hint: R`Identify the quotient ring: field, domain, or neither?`, why: [c[3], ["A field quotient means $I$ is maximal.", "So $I$ is prime but not maximal.", "The quotient is not a domain, so $I$ is not prime."][c[2]]] };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]), t = p === 2 ? 2 : p % 4 === 1 ? 1 : 0, M = p <= 13 ? (() => { const E = range(p).flatMap((a) => range(p).map((b) => [a, b])), m = (u, v) => [f.mod(u[0] * v[0] - u[1] * v[1], p), (u[0] * v[1] + u[1] * v[0]) % p], nz = (u) => u[0] || u[1]; const nil = E.some((u) => nz(u) && !nz(m(u, u))), zd = E.some((u) => nz(u) && E.some((v) => nz(v) && !nz(m(u, v)))); return (nil ? 2 : zd ? 1 : 0) === t; })() : true, s = range(p).find((x) => x && (x * x + 1) % p === 0);
          return {
            lv: 3, q: R`Which describes the ring $\Z[i]/(${p})$?`, mc: [R`A field with $${p * p}$ elements`, R`Isomorphic to $\F_{${p}}\times\F_{${p}}$`, R`It has a nonzero nilpotent element`], keep: true, ans: t, v: M, hint: R`$\Z[i]/(${p})\cong\F_{${p}}[x]/(x^2+1)$. How does $x^2+1$ factor mod $${p}$?`,
            why: [R`$\Z[i]/(${p})\cong\Z[x]/(${p},x^2+1)\cong\F_{${p}}[x]/(x^2+1)$, with $${p * p}$ elements.`, [R`$${p}\equiv3\pmod4$, so $-1$ is not a square mod $${p}$, $x^2+1$ is irreducible, and the quotient is a field.`, R`$${p}\equiv1\pmod4$ and $${s}^2\equiv-1$, so $x^2+1=(x-${s})(x+${s})$ with distinct coprime factors. The CRT gives $\F_{${p}}\times\F_{${p}}$.`, R`$x^2+1=(x+1)^2$ over $\F_2$, so $x+1$ is nonzero with square $0$. In $\Z[i]$: $(1+i)^2=2i\in(2)$.`][t]],
          };
        },
        {
          lv: 2, q: R`$R$ is a commutative ring with $1\ne0$. Select every statement that must be true.`, hint: R`Test with $\Z$, $\Z[x]$ and the inclusion $\Z\subset\Q$.`,
          multi: [[R`Every maximal ideal is prime`, true], [R`Every nonzero prime ideal is maximal`, false], [R`If $R$ is finite, every prime ideal is maximal`, true], [R`If $\phi:R\to S$ is a ring homomorphism and $M\subset S$ is maximal, then $\phi^{-1}(M)$ is maximal`, false], [R`If $u$ is a unit and $n$ is nilpotent, then $u+n$ is a unit`, true], [R`If $I$ and $J$ are ideals then $I\cup J$ is an ideal`, false]],
          why: [R`Fields are domains, so maximal implies prime. $(x)\subset\Z[x]$ is prime but not maximal.`, R`If $R$ is finite and $I$ is prime, $R/I$ is a finite domain, hence a field.`, R`$\Z\hookrightarrow\Q$ pulls the maximal ideal $(0)$ back to $(0)$, which isn't maximal in $\Z$.`, R`$u+n=u(1+m)$ with $m=u^{-1}n$ nilpotent, and $(1+m)^{-1}=1-m+m^2-\cdots$ is a finite sum.`, R`$(2)\cup(3)$ in $\Z$ contains $2$ and $3$ but not $5$.`],
        },
        {
          lv: 2, q: R`Order the proof that a finite integral domain $R$ is a field.`, hint: R`Multiplication by a fixed nonzero element is injective.`,
          order: [R`Fix $a\in R$ with $a\ne0$, and consider $\mu:R\to R$, $\mu(x)=ax$`, R`If $\mu(x)=\mu(y)$ then $a(x-y)=0$, and $R$ is a domain with $a\ne0$, so $x=y$. Thus $\mu$ is injective`, R`$R$ is finite, so this injective map from $R$ to itself is also surjective`, R`Hence $ax=1$ for some $x\in R$, so $a$ is a unit, and $R$ is a field`],
          why: [R`The absence of zero divisors gives injectivity, and finiteness upgrades it to surjectivity.`, R`Surjectivity is applied to the particular target $1$.`, R`$\Z$ shows finiteness is needed: multiplication by $2$ is injective but misses $1$.`],
        },
        {
          lv: 2, q: R`Let $R$ be a commutative ring with $1$ such that for every $x\in R$ there is $n>1$ with $x^n=x$. Prove every prime ideal of $R$ is maximal.`, hint: R`Work in the domain $R/P$.`,
          proof: {
            model: [R`Let $P$ be prime and $D=R/P$, an integral domain. It inherits the property: each $\bar x\in D$ satisfies $\bar x^n=\bar x$ for some $n>1$.`, R`Let $\bar x\ne0$ in $D$. Then $\bar x(\bar x^{n-1}-1)=0$, and $D$ is a domain, so $\bar x^{n-1}=1$.`, R`If $n=2$, $\bar x=1$ is a unit. If $n>2$, $\bar x\cdot\bar x^{n-2}=1$. In either case $\bar x$ is a unit.`, R`So $D=R/P$ is a field and $P$ is maximal.`],
            rubric: [R`Passes to the quotient and uses that it is a domain`, R`Factors $\bar x^n-\bar x$ and cancels $\bar x$`, R`Exhibits an inverse`, R`Uses the criterion: $R/P$ a field iff $P$ maximal`],
          },
        },
        {
          lv: 3, q: R`Let $R=C[0,1]$, the ring of continuous real functions on $[0,1]$. Prove every maximal ideal has the form $M_c=\{g\in R:g(c)=0\}$ for some $c\in[0,1]$, and that each $M_c$ is maximal.`, hint: R`If $M$ is in no $M_c$, use compactness to build a function in $M$ that is never zero.`,
          proof: {
            model: [R`Evaluation $g\mapsto g(c)$ is a ring homomorphism of $R$ onto the field $\R$ with kernel $M_c$. So $R/M_c\cong\R$ and $M_c$ is maximal.`, R`Let $M$ be maximal and suppose $M\not\subseteq M_c$ for every $c$. Then for each $c$ there is $g_c\in M$ with $g_c(c)\ne0$, and by continuity $g_c\ne0$ on an open neighbourhood $U_c$ of $c$.`, R`By compactness $[0,1]=U_{c_1}\cup\dots\cup U_{c_n}$. Let $h=g_{c_1}^2+\dots+g_{c_n}^2\in M$. At every point some $g_{c_i}\ne0$, so $h>0$ on $[0,1]$.`, R`Then $\frac1h\in R$, so $1=\frac1h\cdot h\in M$ and $M=R$, a contradiction.`, R`So $M\subseteq M_c$ for some $c$. $M$ is maximal and $M_c\ne R$, so $M=M_c$.`],
            rubric: [R`Shows $M_c$ is maximal through evaluation`, R`Finds, for each $c$, an element of $M$ nonzero near $c$`, R`Uses compactness and a sum of squares to get a positive function in $M$`, R`Concludes $M\subseteq M_c$ and then equality by maximality`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    polyrings: {
      guide: {
        ideas: [
          R`$F[x]$, $F$ a field, has division with remainder, so it is a Euclidean domain, hence a PID, hence a UFD. $g(a)=0$ iff $(x-a)\mid g$, so a degree $n$ polynomial has at most $n$ roots.`,
          R`In a domain, prime $\Rightarrow$ irreducible. In a UFD they coincide. In a PID, for $p\ne0$, $(p)$ is maximal iff $p$ is irreducible. Fields $\subset$ ED $\subset$ PID $\subset$ UFD $\subset$ domains, all strict.`,
          R`**Gauss:** if $R$ is a UFD so is $R[x]$. A primitive integer polynomial is irreducible over $\Z$ iff it is irreducible over $\Q$.`,
          R`**Eisenstein:** if $p$ divides every coefficient except the leading one and $p^2\nmid a_0$, then the polynomial is irreducible over $\Q$.`,
          R`**Rational roots:** $\frac rs$ in lowest terms is a root of an integer polynomial only if $r\mid a_0$ and $s\mid a_n$.`,
        ],
        approach: [
          R`Degree $2$ or $3$ over a field: irreducible iff no roots. For degree $4$ and up, also rule out products of quadratics.`,
          R`Over $\Q$: try rational roots, Eisenstein (perhaps after $x\to x+1$), then reduction mod a prime not dividing the leading coefficient.`,
          R`Irreducible mod one good prime $\Rightarrow$ irreducible over $\Q$. The converse fails.`,
          R`In $\Z[i]$ or $\Z[\sqrt d]$, use the norm: it is multiplicative, and units have norm $\pm1$.`,
        ],
        ex: {
          q: R`Show $x^4+x^3+x^2+x+1$ is irreducible over $\Q$.`,
          s: [R`It equals $\frac{x^5-1}{x-1}$. Put $x=y+1$: $\frac{(y+1)^5-1}y=y^4+5y^3+10y^2+10y+5$.`, R`Eisenstein at $p=5$: $5$ divides every lower coefficient, and $25\nmid5$.`, R`A factorization in $x$ would give one in $y$, so the original is irreducible.`],
          a: R`Irreducible`,
        },
        traps: [
          R`"No roots" doesn't mean irreducible in degree $4$: $x^4+4=(x^2+2x+2)(x^2-2x+2)$.`,
          R`Irreducible is not prime in general: in $\Z[\sqrt{-5}]$, $2\mid(1+\sqrt{-5})(1-\sqrt{-5})$ but divides neither factor.`,
          R`$\Z[x]$ and $F[x,y]$ are UFDs but not PIDs: $(2,x)$ and $(x,y)$ are not principal.`,
        ],
        fig: fig.draw(320, 170, [["domains", 152, 78, 4], ["UFD", 118, 58, 3], ["PID", 84, 40, 2], ["ED", 48, 22, 1]].map(([t, a, b, c]) => P.ellipse(160, 86, a, b, { c, fill: c === 1 }) + (t === "ED" ? P.text(160, 86, t, { size: 13 }) : P.text(160, 86 - b + 10, t, { size: 12, c }))), "Nested classes of rings"),
        figcap: R`$\Z[\sqrt{-5}]$ is a domain but no UFD. $\Z[x]$ is a UFD but no PID. $\Z[\frac{1+\sqrt{-19}}2]$ is a PID but not Euclidean.`,
      },
      qs: [
        (r) => {
          let a, b; do { a = r.int(-3, 3); b = r.int(-3, 3); } while (a >= b); const n = r.int(4, 9), A = a ** n, B = b ** n, m = (B - A) / (b - a), c = A - m * a; let p = [1, ...Array(n).fill(0)]; const d = [1, -a - b, a * b]; for (let i = 0; i + 2 < p.length; i++) { const q = p[i]; p[i] -= q; p[i + 1] -= q * d[1]; p[i + 2] -= q * d[2]; } const [m2, c2] = p.slice(-2);
          return {
            q: R`Find the remainder $mx+c$ when $x^{${n}}$ is divided by $${f.poly(d)}$.`, a: [m, c], labels: ["m", "c"], v: [m2, c2], hint: R`The divisor has roots $${a}$ and $${b}$. Evaluate $x^{${n}}=(\cdots)q(x)+mx+c$ there.`,
            why: [R`$${f.poly(d)}=${a ? `(x${f.sg(-a)})` : "x"}${b ? `(x${f.sg(-b)})` : "\\cdot x"}$. Evaluating at the roots kills the quotient term.`, R`$${a === 1 ? "" : a === -1 ? "-" : a === 0 ? "0\\cdot " : a}m+c=${A}$ and $${b === 1 ? "" : b === -1 ? "-" : b === 0 ? "0\\cdot " : b}m+c=${B}$.`, R`Subtract: $${b - a === 1 ? "" : b - a}m=${B - A}$, so $m=${m}$ and $c=${c}$.`],
          };
        },
        (r) => {
          const p = r.pick([5, 7, 11]), s = r.int(1, p - 1), sq = new Set(range(p).map((x) => (x * x) % p)), irr = r.bool(); let b, c; do { b = r.int(0, p - 1); c = r.int(1, p - 1); } while (sq.has(f.mod(b * b - 4 * c, p)) === irr); const C = f.polyMul([1, -s], [1, b, c]).map((x) => f.mod(x, p)), ev = (x) => C.reduce((o, k) => (o * x + k) % p, 0), rt = range(p).filter((x) => ev(x) === 0), D = f.mod(b * b - 4 * c, p);
          return {
            q: R`Find all roots in $\F_{${p}}$ of $${f.poly(C)}$. Give numbers from $0$ to $${p - 1}$, each once.`, set: rt, v: rt.every((x) => [s, ...range(p).filter((y) => (y * y + b * y + c) % p === 0)].includes(x)) && rt.includes(s),
            hint: R`There are only $${p}$ candidates. Once you find a root, divide it out.`,
            why: [R`Testing values, $x=${s}$ is a root, and dividing gives $(x-${s})(${f.poly([1, b, c])})$ over $\F_{${p}}$.`, R`The quadratic has discriminant $${b}^2-4\cdot${c}\equiv${D}$, which is ${sq.has(D) ? "a square" : "not a square"} mod $${p}$ (squares: $${[...sq].sort((x, y) => x - y).join(",")}$).`, sq.has(D) ? R`So the quadratic splits, and the set of roots is $\{${rt.join(",")}\}$.` : R`So the quadratic is irreducible and the only root is $${s}$.`],
          };
        },
        (r) => {
          const q = r.int(2, 5), p = r.pick(range(19, -9).filter((x) => x && f.gcd(x, q) === 1)), c = r.pick([1, 2, 3, 5, 6, 7, -2, -3, -5, -6, -7]), C = f.polyMul([q, -p], [1, 0, c]);
          return {
            q: R`Find all **rational** roots of $${f.poly(C)}$.`, set: [f.fr(p, q)], v: [p / q].every((x) => Math.abs(f.polyV(C, x)) < 1e-9) && (c > 0 || !Number.isInteger(Math.sqrt(-c))), hint: R`Candidates are $\pm\frac{\text{divisor of }${Math.abs(p * c)}}{\text{divisor of }${q}}$. Grouping in pairs is faster.`,
            why: [R`Group: $x^2(${f.poly([q, -p])})${c < 0 ? "-" : "+"}${Math.abs(c) === 1 ? "" : Math.abs(c)}(${f.poly([q, -p])})=(${f.poly([q, -p])})(x^2${f.sg(c)})$.`, R`$${f.poly([q, -p])}=0$ gives $x=${f.frac(p, q)}$.`, c > 0 ? R`$x^2=${-c}$ has no real solutions, so this is the only rational root.` : R`$x^2=${-c}$ gives $\pm\sqrt{${-c}}$, which are irrational, so this is the only rational root.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), n = r.pick([4, 5, 6]), u = r.nz(-2, 2), w = r.pick([1, -1, ...(p > 2 ? [2, -2] : [3, -3])]), k = r.int(1, 2), m = r.int(2, 4), s = r.pick([-2, -1, 1, 2]), C = f.polyMul([1, -s], [1, 0, r.int(1, 3), r.nz(-3, 3)]);
          return {
            lv: 2, q: R`Which polynomial is irreducible over $\Q$?`, mc: [R`$${f.poly([1, ...Array(n - 2).fill(0), p * u, p * w])}$`, R`$${f.poly([1, 0, 0, 0, 4 * k ** 4])}$`, R`$${f.poly([1, 0, 0, 0, -m * m])}$`, R`$${f.poly(C)}$`],
            hint: R`Test Eisenstein and small integer roots. A quartic can also split into two quadratics.`,
            why: [R`$${f.poly([1, ...Array(n - 2).fill(0), p * u, p * w])}$ is Eisenstein at $p=${p}$: it divides the lower coefficients, and $${p * p}\nmid${p * w}$.`, R`$x^4+${4 * k ** 4}=(x^2+${2 * k}x+${2 * k * k})(x^2-${2 * k}x+${2 * k * k})$. It has no real roots and still factors.`, R`$x^4-${m * m}=(x^2-${m})(x^2+${m})$.`, R`$${f.poly(C)}$ has the root $${s}$.`],
          };
        },
        (r) => {
          const [q, n] = r.pick([[2, 3], [2, 4], [2, 5], [2, 6], [2, 8], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [7, 2], [8, 2], [9, 2], [11, 2]]), ans = divs(n).reduce((s, d) => s + mu(d) * q ** (n / d), 0) / n;
          let chk; if (f.isPrime(q) && q ** n <= 400) { const red = new Set(), mon = (k) => range(q ** k).map((x) => [1, ...range(k).map((i) => Math.floor(x / q ** i) % q)]); for (let a = 1; 2 * a <= n; a++) mon(a).forEach((g) => mon(n - a).forEach((h) => red.add(f.polyMul(g, h).map((x) => x % q).join()))); chk = q ** n - red.size; } else { const N = {}; divs(n).forEach((d) => { N[d] = (q ** d - divs(d).slice(0, -1).reduce((s, e) => s + e * N[e], 0)) / d; }); chk = N[n]; }
          return {
            lv: 3, q: R`How many monic irreducible polynomials of degree $${n}$ are there over $\F_{${q}}$?`, a: ans, v: chk, hint: R`Every element of $\F_{${q}^{${n}}}$ that lies in no smaller field containing $\F_{${q}}$ has a minimal polynomial of degree $${n}$.`,
            why: [R`$x^{${q}^{${n}}}-x$ is the product of all monic irreducibles of degree dividing $${n}$, each once.`, R`The elements of $\F_{${q}^{${n}}}$ of degree exactly $${n}$ number $${divs(n).filter((d) => mu(d)).map((d, i) => (mu(d) < 0 ? "-" : i ? "+" : "") + q + (n / d > 1 ? "^{" + n / d + "}" : "")).join("")}=${ans * n}$.`, R`Each polynomial has $${n}$ distinct roots, so there are $\frac{${ans * n}}{${n}}=${ans}$.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every ring that is a principal ideal domain.`, hint: R`A PID is a UFD in which nonzero primes are maximal. Find a non-principal ideal or a broken factorization in the others.`,
          ...pool(r, [
            [R`$\Z[i]$`, R`$\Z[i]$ is Euclidean for the norm $a^2+b^2$.`], [R`$\Q[x]$`, R`$\Q[x]$ is Euclidean for degree, as $\Q$ is a field.`], [R`$\F_2[x]$`, R`$\F_2[x]$ is Euclidean for degree.`], [R`$\Z[\sqrt{-2}]$`, R`$\Z[\sqrt{-2}]$ is Euclidean for $a^2+2b^2$: rounding leaves a remainder of relative norm at most $\frac14+\frac24<1$.`], [R`$\Z_{(5)}=\{\frac ab:5\nmid b\}$`, R`In $\Z_{(5)}$ every nonzero element is a unit times a power of $5$, so the ideals are $(5^k)$ and $0$.`],
          ], [
            [R`$\Z[x]$`, R`$(2,x)\subset\Z[x]$ is not principal: a generator would divide $2$ and $x$, so be $\pm1$, but $1\notin(2,x)$.`], [R`$\Q[x,y]$`, R`$(x,y)\subset\Q[x,y]$ is not principal, and $(x)$ is prime but not maximal.`], [R`$\Z[\sqrt{-5}]$`, R`In $\Z[\sqrt{-5}]$, $6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})$ breaks unique factorization.`], [R`$\Z[\sqrt{-3}]$`, R`In $\Z[\sqrt{-3}]$, $4=2\cdot2=(1+\sqrt{-3})(1-\sqrt{-3})$ with all factors irreducible (no element has norm $2$).`], [R`$\Z\times\Z$`, R`$\Z\times\Z$ has zero divisors, $(1,0)(0,1)=0$, so it isn't a domain at all.`],
          ], 2, 2),
        }),
        (r) => {
          const n = r.pick([6, 10, 12, 15, 18, 20, 21, 25, 26, 30, 34, 35, 39, 45, 50, 52, 63, 65, 70, 75, 85, 90, 98]), F = f.factor(n), ans = F.reduce((s, [p, e]) => s + (p % 4 === 3 ? e : 2 * e), 0);
          let z = [n, 0], c = 0, N = n * n; for (let g = 2; g <= n * n && N > 1; g++) for (let a = 0; a * a <= g; a++) { const b = Math.round(Math.sqrt(g - a * a)); if (a * a + b * b !== g) continue; for (;;) { const x = z[0] * a + z[1] * b, y = z[1] * a - z[0] * b; if (x % g || y % g || N < g) break; z = [x / g, y / g]; N /= g; c++; } }
          return {
            lv: 3, q: R`Factor $${n}$ into irreducibles in $\Z[i]$. How many irreducible factors are there, counted with multiplicity and ignoring units?`, a: ans, v: c, hint: R`Primes $\equiv3\pmod4$ stay prime. What happens to $2$ and to primes $\equiv1\pmod4$?`,
            why: [R`$${n}=${F.map(([p, e]) => p + (e > 1 ? "^{" + e + "}" : "")).join("\\cdot")}$ in $\Z$.`, R`In $\Z[i]$: ${F.map(([p]) => (p === 2 ? R`$2=-i(1+i)^2$` : p % 4 === 3 ? R`$${p}$ stays irreducible (it is $3$ mod $4$, so no element has norm $${p}$)` : (() => { const a = range(p, 1).find((x) => Number.isInteger(Math.sqrt(p - x * x))), b = Math.sqrt(p - a * a); return R`$${p}=(${a}+${b === 1 ? "" : b}i)(${a}-${b === 1 ? "" : b}i)$`; })())).join("; ")}.`, R`Counting with multiplicity: $${F.map(([p, e]) => (p % 4 === 3 ? e : 2 * e)).join("+")}${F.length > 1 ? "=" + ans : ""}$.`],
          };
        },
        {
          lv: 3, q: R`"$x^4+1$ is reducible over $\Q$." It is a fact that $x^4+1$ factors modulo **every** prime. Which step fails?`, keep: true, ans: 3, hint: R`Is the implication being used in the right direction?`,
          mc: [R`By Gauss's lemma, a factorization of $x^4+1$ over $\Q$ would give one over $\Z$ with factors of the same degrees`, R`Reducing a factorization over $\Z$ mod $p$ gives a factorization over $\F_p$`, R`So if $x^4+1$ were irreducible mod some prime, it would be irreducible over $\Q$`, R`Since $x^4+1$ factors mod every prime, it factors over $\Q$`],
          why: [R`Lines one to three are the standard reduction criterion, correctly stated.`, R`The last line uses its converse. The factorizations mod different primes have different shapes and need not come from a single one over $\Z$.`, R`$(x+1)^4+1=x^4+4x^3+6x^2+4x+2$ is Eisenstein at $2$, so $x^4+1$ is irreducible over $\Q$.`],
        },
        {
          lv: 3, q: R`$g=a_nx^n+\dots+a_0\in\Z[x]$ with $n\geq1$, $p\mid a_i$ for $i<n$, $p\nmid a_n$, $p^2\nmid a_0$. Order the proof that $g$ is irreducible over $\Q$.`, hint: R`Reduce a hypothetical factorization mod $p$.`,
          order: [R`If $g$ factors over $\Q$ into lower degrees, Gauss's lemma gives $g=hk$ with $h,k\in\Z[x]$ of positive degrees`, R`Reduce mod $p$: $\bar h\,\bar k=\bar g=\bar a_nx^n$ in $\F_p[x]$, with $\bar a_n\ne0$`, R`By unique factorization in $\F_p[x]$, $\bar h=bx^r$ and $\bar k=cx^s$, with $r=\deg h\ge1$ and $s=\deg k\ge1$`, R`So $p$ divides both constant terms $h(0)$ and $k(0)$`, R`Then $p^2\mid h(0)k(0)=a_0$, contradicting the hypothesis`],
          why: [R`Reduction mod $p$ needs integer coefficients, so Gauss's lemma comes first.`, R`The degrees don't drop mod $p$ because $p\nmid a_n$. This ensures $r,s\ge1$, so both constant terms vanish mod $p$.`, R`The condition $p^2\nmid a_0$ is used only in the last line.`],
        },
        {
          lv: 2, q: R`Prove that in a PID $R$ every nonzero prime ideal is maximal. Use this to show $\Z[x]$ is not a PID.`, hint: R`Let $(p)\subseteq(a)$ and write $p=ab$.`,
          proof: {
            model: [R`Let $P=(p)$ be prime with $p\ne0$, and let $I=(a)$ be an ideal with $P\subseteq I$. Then $p=ab$ for some $b\in R$.`, R`$P$ is prime and $ab\in P$, so $a\in P$ or $b\in P$. If $a\in P$, then $I\subseteq P$, so $I=P$.`, R`If $b\in P$, write $b=pc$. Then $p=ab=apc$, so $p(1-ac)=0$. $R$ is a domain and $p\ne0$, so $ac=1$. So $a$ is a unit and $I=R$.`, R`Hence nothing lies strictly between $P$ and $R$, and $P\ne R$ as it is prime. So $P$ is maximal.`, R`In $\Z[x]$, $(x)\ne0$ is prime since $\Z[x]/(x)\cong\Z$ is a domain, but it isn't maximal since $\Z$ is not a field. So $\Z[x]$ is not a PID.`],
            rubric: [R`Takes an arbitrary ideal containing $(p)$ and uses that it is principal`, R`Handles both cases from primeness`, R`Cancels $p$ using the domain property and $p\ne0$`, R`Gives a nonzero, non-maximal prime of $\Z[x]$`],
          },
        },
        {
          lv: 3, q: R`Let $a_1,\dots,a_n$ ($n\ge1$) be distinct integers. Prove that $g(x)=(x-a_1)\cdots(x-a_n)-1$ is irreducible over $\Q$.`, hint: R`If $g=hk$ over $\Z$, what are $h(a_i)$ and $k(a_i)$? Consider $h+k$.`,
          proof: {
            model: [R`Suppose $g$ is reducible. It is monic with integer coefficients, so by Gauss's lemma $g=hk$ with $h,k\in\Z[x]$ monic of degrees between $1$ and $n-1$.`, R`For each $i$, $h(a_i)k(a_i)=g(a_i)=-1$ with integer factors, so $\{h(a_i),k(a_i)\}=\{1,-1\}$ and $h(a_i)+k(a_i)=0$.`, R`$h+k$ has degree at most $n-1$ but has the $n$ distinct roots $a_1,\dots,a_n$. So $h+k=0$ and $k=-h$.`, R`Then $g=-h^2$ has leading coefficient $-1$, but $g$ is monic. Contradiction. So $g$ is irreducible.`],
            rubric: [R`Invokes Gauss's lemma to get integer factors`, R`Deduces $h(a_i)=-k(a_i)=\pm1$`, R`Counts roots of $h+k$ against its degree`, R`Contradiction through the leading coefficient`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    fields: {
      guide: {
        ideas: [
          R`$[K:F]=\dim_FK$. **Tower law:** $[L:F]=[L:K][K:F]$. If $\alpha$ is algebraic with minimal polynomial $m$ of degree $n$, then $F(\alpha)\cong F[x]/(m)$ has basis $1,\alpha,\dots,\alpha^{n-1}$.`,
          R`The **minimal polynomial** is the unique monic irreducible polynomial with root $\alpha$. It divides every polynomial over $F$ vanishing at $\alpha$.`,
          R`For each prime power $q=p^n$ there is exactly one field $\F_q$ up to isomorphism: the roots of $x^q-x$. $\F_q^\times$ is cyclic, and $x\mapsto x^p$ is an automorphism.`,
          R`$\F_{p^m}\subseteq\F_{p^n}$ iff $m\mid n$.`,
          R`A real number constructible with ruler and compass has degree a power of $2$ over $\Q$. A regular $n$-gon is constructible iff $\varphi(n)$ is a power of $2$.`,
        ],
        approach: [
          R`Minimal polynomial: isolate radicals, square or cube until coefficients are in $F$, then check irreducibility or degree.`,
          R`Degree of $F(\alpha,\beta)$: it is at most the product, and divisible by each degree. Coprime degrees force the product.`,
          R`Inverses in $F[x]/(m)$: extended Euclid, or solve a small linear system.`,
          R`Finite fields: use $x^{q-1}=1$ and the divisor lattice of $n$.`,
        ],
        ex: {
          q: R`Find $[\Q(\sqrt2,\sqrt[3]2):\Q]$.`,
          s: [R`$x^2-2$ and $x^3-2$ are irreducible (Eisenstein), so the degree is divisible by $2$ and by $3$, hence by $6$.`, R`It is at most $2\cdot3=6$.`],
          a: R`$6$, and the field equals $\Q(\sqrt[6]2)$`,
        },
        traps: [
          R`$\F_4\not\cong\Z_4$, and $\F_4\not\subset\F_8$ although $4\mid8$.`,
          R`Degrees don't simply multiply: $[\Q(\sqrt2,\sqrt8):\Q]=2$.`,
          R`In characteristic $p$, $(a+b)^p=a^p+b^p$. That is a theorem there and an error everywhere else.`,
        ],
        fig: fig.graph({ "2¹²": [0.5, 0], "2⁶": [0.22, 0.33], "2⁴": [0.78, 0.33], "2³": [0.22, 0.67], "2²": [0.78, 0.67], "2": [0.5, 1] }, [["2¹²", "2⁶"], ["2¹²", "2⁴"], ["2⁶", "2³"], ["2⁶", "2²"], ["2⁴", "2²"], ["2³", "2"], ["2²", "2"]], { w: 260, h: 230, alt: "Subfields of the field with 4096 elements" }),
        figcap: R`Subfields of $\F_{2^{12}}$, labelled by size. They match the divisors of $12$.`,
      },
      qs: [
        (r) => {
          const p = r.pick([2, 3, 5, 7, 11]), q = r.pick([2, 3, 5, 7, 11, 13].filter((x) => x !== p)), m = r.int(2, 6), n = r.pick(range(6, 2).filter((x) => x !== m)), l = r.pick([3, 5, 7]), N = r.pick([5, 7, 8, 9, 10, 12, 15, 16, 20, 24]), g = f.gcd(m, n), rt = (k) => (k === 2 ? R`\sqrt{${p}}` : R`\sqrt[${k}]{${p}}`);
          const c = r.pick([
            [R`\Q(${rt(m)},\,${rt(n)})`, f.lcm(m, n), [R`$x^k-${p}$ is Eisenstein at $${p}$, so the two generators have degrees $${m}$ and $${n}$, and $\operatorname{lcm}(${m},${n})=${f.lcm(m, n)}$ divides the degree.`, R`Both generators are powers of $\sqrt[${f.lcm(m, n)}]{${p}}$, so the degree is at most $${f.lcm(m, n)}$.`, R`It equals $${f.lcm(m, n)}$${g > 1 ? ", less than the product $" + m * n + "$" : ""}.`]],
            [R`\Q(\sqrt{${p}},\,\sqrt{${q}},\,\sqrt{${p * q}})`, 4, [R`$[\Q(\sqrt{${p}}):\Q]=2$, and $\sqrt{${q}}\notin\Q(\sqrt{${p}})$: squaring $\sqrt{${q}}=a+b\sqrt{${p}}$ forces $a=0$ or $b=0$, both impossible.`, R`So $[\Q(\sqrt{${p}},\sqrt{${q}}):\Q]=4$.`, R`$\sqrt{${p * q}}=\sqrt{${p}}\sqrt{${q}}$ is already there and adds nothing.`]],
            [R`\text{the splitting field of }x^{${l}}-${p}`, l * (l - 1), [R`The roots are $\sqrt[${l}]{${p}}\,\zeta^k$ with $\zeta=e^{2\pi i/${l}}$, so the splitting field is $\Q(\sqrt[${l}]{${p}},\zeta)$.`, R`The generators have degrees $${l}$ and $\varphi(${l})=${l - 1}$, which are coprime.`, R`So the degree is $${l}\cdot${l - 1}=${l * (l - 1)}$.`]],
            [R`\Q(e^{2\pi i/${N}})`, phi(N), [R`The minimal polynomial of a primitive $${N}$th root of unity is the cyclotomic polynomial $\Phi_{${N}}$, of degree $\varphi(${N})$.`, R`$\varphi(${N})=${phi(N)}$. $x^{${N}}-1$ itself is reducible, so $${N}$ is not the degree.`]],
          ]);
          return { q: R`Find the degree over $\Q$ of $${c[0]}$.`, a: c[1], hint: R`Find the degree of each generator, then bound the total from both sides.`, why: c[2] };
        },
        (r) => {
          const t = r.int(0, 2), a = r.pick([2, 3, 5, 6, 7]), b = r.pick([2, 3, 5, 7, 10, 11].filter((x) => x !== a && !Number.isInteger(Math.sqrt(x * a)))), s = r.nz(-4, 4), k = r.int(1, 3), c = r.pick([2, 3, 5, 7]);
          const K = [
            { n: R`\sqrt{${a}}+\sqrt{${b}}`, v: Math.sqrt(a) + Math.sqrt(b), c: [1, 0, -2 * (a + b), 0, (a - b) ** 2], w: [R`Let $\alpha=\sqrt{${a}}+\sqrt{${b}}$. Then $\alpha^2=${a + b}+2\sqrt{${a * b}}$.`, R`$(\alpha^2-${a + b})^2=${4 * a * b}$, so $\alpha^4-${2 * (a + b)}\alpha^2+${(a - b) ** 2}=0$.`, R`$\frac{${b - a}}{\alpha}=\sqrt{${b}}-\sqrt{${a}}$, so $\Q(\alpha)=\Q(\sqrt{${a}},\sqrt{${b}})$ has degree $4$. Hence this quartic is minimal.`] },
            { n: R`${s}${k === 1 ? "+" : "+" + k}\sqrt{${a}}`, v: s + k * Math.sqrt(a), c: [1, -2 * s, s * s - k * k * a], w: [R`Let $\alpha$ be the number. Then $(\alpha${f.sg(-s)})^2=${k * k * a}$.`, R`Expand: $${f.poly([1, -2 * s, s * s - k * k * a], "\\alpha ")}=0$.`, R`$\alpha$ is irrational, so degree $2$ is minimal.`] },
            { n: R`${s}+\sqrt[3]{${c}}`, v: s + Math.cbrt(c), c: [1, -3 * s, 3 * s * s, -(s ** 3) - c], w: [R`Let $\alpha$ be the number. Then $(\alpha${f.sg(-s)})^3=${c}$.`, R`Expand: $${f.poly([1, -3 * s, 3 * s * s, -(s ** 3) - c], "\\alpha ")}=0$.`, R`$\Q(\alpha)=\Q(\sqrt[3]{${c}})$ has degree $3$, so this cubic is minimal.`] },
          ][t];
          return { lv: 2, q: R`Find the minimal polynomial over $\Q$, in the variable $x$, of $${K.n}$.`, a: f.polyA(K.c), v: Math.abs(f.polyV(K.c, K.v)) < 1e-8, hint: R`Isolate a radical and raise to a power. Then confirm the degree.`, why: K.w };
        },
        (r) => {
          let c, k; do { c = r.pick([2, 3, 4, 5, 6, 7]); k = r.nz(-3, 3); } while (c - k ** 3 === 0); const N = c - k ** 3, A = Math.cbrt(c);
          return {
            lv: 2, q: R`Let $\alpha=\sqrt[3]{${c}}$. Write $\dfrac1{\alpha${f.sg(-k)}}=p+q\alpha+s\alpha^2$ with rational $p,q,s$.`, a: [f.fr(k * k, N), f.fr(k, N), f.fr(1, N)], labels: ["p", "q", "s"], v: Math.abs((k * k + k * A + A * A) / N - 1 / (A - k)) < 1e-9,
            hint: R`Use $\alpha^3-k^3=(\alpha-k)(\alpha^2+k\alpha+k^2)$.`,
            why: [R`$(\alpha${f.sg(-k)})(\alpha^2${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}\alpha+${k * k})=\alpha^3${f.sg(-(k ** 3))}=${c}${f.sg(-(k ** 3))}=${N}$.`, R`Divide by $${N}$: the inverse is $\frac{\alpha^2${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}\alpha+${k * k}}{${N}}$.`, R`The basis $1,\alpha,\alpha^2$ makes the coefficients unique: $p=${f.frac(k * k, N)}$, $q=${f.frac(k, N)}$, $s=${f.frac(1, N)}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 5, 7]), sq = new Set(range(p).map((x) => (x * x) % p)); let b, c; do { b = r.int(0, p - 1); c = r.int(1, p - 1); } while (sq.has(f.mod(b * b - 4 * c, p))); const mu2 = (u, v) => [f.mod(u[0] * v[0] - c * u[1] * v[1], p), f.mod(u[0] * v[1] + u[1] * v[0] - b * u[1] * v[1], p)], u = [r.int(0, p - 1), r.int(1, p - 1)], w = [r.int(1, p - 1), r.int(1, p - 1)], P1 = mu2(u, w), inv = range(p * p).map((i) => [i % p, Math.floor(i / p)]).find((x) => { const z = mu2(u, x); return z[0] === 1 && z[1] === 0; }), L = (z) => f.lc([z[1], z[0]], ["\\alpha", ""]), nv = f.mod(u[0] * u[0] - b * u[0] * u[1] + c * u[1] * u[1], p), red = f.lc([f.mod(-b, p), f.mod(-c, p)], ["\\alpha", ""]);
          return {
            lv: 2, q: R`In $\F_{${p * p}}=\F_{${p}}[x]/(${f.poly([1, b, c])})$ let $\alpha$ be the class of $x$. Write $(${L(u)})(${L(w)})=m\alpha+n$ and $(${L(u)})^{-1}=s\alpha+t$, with entries from $0$ to $${p - 1}$.`, a: [P1[1], P1[0], inv[1], inv[0]], labels: ["m", "n", "s", "t"], v: (() => { const q = f.polyMul([u[1], u[0]], [w[1], w[0]]), k = q[0], m = f.mod(q[1] - k * b, p), n = f.mod(q[2] - k * c, p), z = mu2(inv, u); return m === P1[1] && n === P1[0] && z[0] === 1 && z[1] === 0; })(),
            hint: R`$\alpha^2=${red}$ mod $${p}$.`,
            why: [R`From $${f.poly([1, b, c], "\\alpha ")}=0$ we get $\alpha^2=${red}$ in $\F_{${p}}$.`, R`Expand: $${f.lc([u[1] * w[1], u[1] * w[0] + u[0] * w[1], u[0] * w[0]], ["\\alpha^2", "\\alpha", ""])}$, which reduces to $${L(P1)}$.`, R`For the inverse solve $(${L(u)})(s\alpha+t)=1$, two linear equations mod $${p}$, giving $${L(inv)}$. Check: $(${L(u)})(${L(inv)})=1$.`],
          };
        },
        (r) => {
          const [p, n] = r.pick([[2, 4], [2, 6], [2, 8], [2, 12], [3, 4], [3, 6], [5, 4], [2, 10], [3, 2], [5, 2], [7, 2], [2, 9], [3, 3], [5, 3], [2, 5]]), D = divs(n), E = D.reduce((s, d) => s + mu(d) * p ** (n / d), 0), C = {}; D.forEach((d) => { C[d] = p ** d - divs(d).slice(0, -1).reduce((s, e) => s + C[e], 0); });
          return {
            lv: 2, q: R`Let $K=\F_{${p}^{${n}}}$. How many subfields does $K$ have (including $K$), and how many $\alpha\in K$ satisfy $\F_{${p}}(\alpha)=K$?`, a: [D.length, E], labels: ["\\text{subfields}", "\\text{generators }\\alpha"], v: [D.length, C[n]], hint: R`$\alpha$ generates $K$ iff it lies in no proper subfield. Use inclusion-exclusion over the maximal ones.`,
            why: [R`Subfields are $\F_{${p}^d}$ for $d\mid${n}$: $d=${D.join(",")}$, so $${D.length}$.`, R`The maximal proper subfields have $${f.factor(n).map(([q]) => p + (n / q > 1 ? "^{" + n / q + "}" : "")).join("$ and $")}$ elements.`, R`Remove their union: $${D.filter((d) => mu(d)).map((d, i) => (mu(d) < 0 ? "-" : i ? "+" : "") + p + (n / d > 1 ? "^{" + n / d + "}" : "")).join("")}=${E}$.`],
          };
        },
        (r) => {
          const n = r.pick([5, 7, 8, 9, 11, 12, 13, 15, 16]), p = r.pick([2, 3, 5, 7, 11, 13].filter((x) => n % x)), o = ordMod(p % n, n), F = phi(n);
          let d = 1; while ((BigInt(p) ** BigInt(d) - 1n) % BigInt(n) !== 0n) d++;
          return {
            lv: 3, q: R`Let $\zeta$ be a primitive $${n}$th root of unity in an extension of $\F_{${p}}$. Find $[\F_{${p}}(\zeta):\F_{${p}}]$, and the number of irreducible factors of the cyclotomic polynomial $\Phi_{${n}}$ over $\F_{${p}}$.`, a: [o, F / o], labels: ["\\text{degree}", "\\text{factors}"], v: [d, F / d], hint: R`$\F_{${p}^d}$ contains $\zeta$ iff $${n}$ divides $${p}^d-1$.`,
            why: [R`$\F_{${p}^d}^\times$ is cyclic of order $${p}^d-1$, so it contains an element of order $${n}$ iff $${p}^d\equiv1\pmod{${n}}$.`, R`The least such $d$ is the order of $${p % n}$ in $U(${n})$, which is $${o}$.`, R`Every root of $\Phi_{${n}}$ is a primitive $${n}$th root, so all factors have degree $${o}$: $\frac{\varphi(${n})}{${o}}=\frac{${F}}{${o}}=${F / o}$ factors.`],
          };
        },
        (r) => {
          const n = r.int(3, 40), F = phi(n), ok = (F & (F - 1)) === 0, fm = f.factor(n).every(([p, e]) => p === 2 || (e === 1 && [3, 5, 17].includes(p)));
          return {
            lv: 2, q: R`Can a regular $${n}$-gon be constructed with ruler and compass?`, mc: ["Yes", "No"], keep: true, ans: ok ? 0 : 1, v: ok === fm, hint: R`Compute $\varphi(${n})$.`,
            why: [R`The $${n}$-gon is constructible iff $\cos\frac{2\pi}{${n}}$ is, and this holds iff $\varphi(${n})$ is a power of $2$.`, R`$\varphi(${n})=${F}$, which is ${ok ? "a power of $2$, so the construction is possible" : "not a power of $2$, so $\\cos\\frac{2\\pi}{" + n + "}$ has degree $" + F / 2 + "$ over $\\Q$, not a power of $2$, and the construction is impossible"}.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`For containments of finite fields, compare exponents, not sizes.`,
          multi: [[R`$\F_4$ is isomorphic to a subfield of $\F_8$`, false], [R`$\F_4$ is isomorphic to a subfield of $\F_{16}$`, true], [R`Every element of $\F_{27}$ has a unique cube root in $\F_{27}$`, true], [R`If $[K:F]$ is prime, the only fields $E$ with $F\subseteq E\subseteq K$ are $F$ and $K$`, true], [R`Some finite field is algebraically closed`, false], [R`If $\alpha$ and $\beta$ have degrees $m$ and $n$ over $F$, then $\alpha+\beta$ has degree $mn$`, false]],
          why: [R`$4=2^2$, $8=2^3$, $16=2^4$: $2\nmid3$ but $2\mid4$. Also $\F_8^\times$ has order $7$, so it has no element of order $3$.`, R`$x\mapsto x^3$ is the Frobenius map in characteristic $3$, a bijection on $\F_{27}$.`, R`By the tower law $[E:F]$ divides the prime $[K:F]$.`, R`In $\F_q$ the polynomial $1+\prod_{a\in\F_q}(x-a)$ has no root.`, R`$\sqrt2+(-\sqrt2)=0$ has degree $1$.`],
        },
        {
          lv: 2, q: R`"If $\alpha,\beta$ have degrees $m,n$ over $\Q$, then $[\Q(\alpha,\beta):\Q]=mn$." Which step fails?`, keep: true, ans: 1, hint: R`Try $\alpha=\sqrt[3]2$ and $\beta=\sqrt[3]2\,e^{2\pi i/3}$.`,
          mc: [R`$[\Q(\alpha):\Q]=m$, and $\beta$ is a root of an irreducible polynomial $g\in\Q[x]$ of degree $n$`, R`$g$ is irreducible, so it is the minimal polynomial of $\beta$ over $\Q(\alpha)$ and $[\Q(\alpha,\beta):\Q(\alpha)]=n$`, R`The tower law gives $[\Q(\alpha,\beta):\Q]=[\Q(\alpha,\beta):\Q(\alpha)]\cdot[\Q(\alpha):\Q]$`],
          why: [R`$g$ is irreducible over $\Q$, but may factor over the larger field $\Q(\alpha)$. Then $\beta$ has smaller degree over $\Q(\alpha)$.`, R`With $\alpha=\sqrt[3]2$, $x^3-2=(x-\alpha)(x^2+\alpha x+\alpha^2)$, so $\beta=\alpha e^{2\pi i/3}$ has degree $2$ over $\Q(\alpha)$ and the total is $6$, not $9$.`, R`The tower law itself is fine. If $\gcd(m,n)=1$, the conclusion is true for another reason: both $m$ and $n$ divide the degree.`],
        },
        {
          lv: 3, q: R`Let $q=p^n$. Order the proof that a field with exactly $q$ elements exists.`, hint: R`Use the splitting field of $x^q-x$ over $\F_p$.`,
          order: [R`Let $L$ be a splitting field of $g(x)=x^q-x$ over $\F_p$, and $K\subseteq L$ the set of roots of $g$`, R`$g'(x)=qx^{q-1}-1=-1$ is coprime to $g$, so $g$ has no repeated roots and $|K|=q$`, R`$(a\pm b)^q=a^q\pm b^q$ and $(ab^{-1})^q=a^q(b^q)^{-1}$ in characteristic $p$, so this set $K$ of $q$ elements is closed under the field operations`, R`Hence $K$ is a subfield of $L$ with exactly $q$ elements`],
          why: [R`$K$ must be defined before it can be counted or shown closed.`, R`The derivative test counts the elements. The Frobenius identity shows closure, and the last line combines the two.`, R`In fact $K=L$, because $L$ is generated by the roots of $g$.`],
        },
        {
          lv: 2, q: R`Let $\alpha$ be algebraic over $F$ with $[F(\alpha):F]$ odd. Prove $F(\alpha^2)=F(\alpha)$.`, hint: R`What can $[F(\alpha):F(\alpha^2)]$ be?`,
          proof: {
            model: [R`$\alpha^2\in F(\alpha)$, so $F\subseteq F(\alpha^2)\subseteq F(\alpha)$.`, R`$\alpha$ is a root of $x^2-\alpha^2\in F(\alpha^2)[x]$, so $[F(\alpha):F(\alpha^2)]\le2$.`, R`By the tower law $[F(\alpha):F]=[F(\alpha):F(\alpha^2)]\cdot[F(\alpha^2):F]$ is odd, so $[F(\alpha):F(\alpha^2)]$ is odd.`, R`The only odd possibility is $1$. So $F(\alpha)=F(\alpha^2)$.`],
            rubric: [R`Identifies the chain of fields`, R`Bounds the top degree by $2$ with an explicit polynomial`, R`Uses the tower law and parity`, R`Concludes degree $1$ means equality`],
          },
        },
        {
          lv: 3, q: R`Let $p$ be prime and $a\in\F_p$, $a\ne0$. Prove $g(x)=x^p-x-a$ is irreducible over $\F_p$.`, hint: R`If $\beta$ is a root, so is $\beta+1$. Look at the sum of the roots of a factor.`,
          proof: {
            model: [R`Let $\beta$ be a root of $g$ in some extension. For $c\in\F_p$, $(\beta+c)^p-(\beta+c)-a=\beta^p+c^p-\beta-c-a=c^p-c=0$. So $\beta,\beta+1,\dots,\beta+p-1$ are $p$ distinct roots, hence all of them.`, R`Suppose $g=hk$ over $\F_p$ with $h$ monic and $1\le d=\deg h\le p-1$. Then $h=\prod_{c\in S}(x-\beta-c)$ for a set $S\subset\F_p$ with $|S|=d$.`, R`The coefficient of $x^{d-1}$ in $h$ is $-\sum_{c\in S}(\beta+c)=-d\beta-\sum_{c\in S}c$, and it lies in $\F_p$. So $d\beta\in\F_p$.`, R`Since $1\le d<p$, $d$ is invertible in $\F_p$, so $\beta\in\F_p$. But then $\beta^p=\beta$ and $g(\beta)=-a\ne0$, a contradiction. So $g$ is irreducible.`],
            rubric: [R`Finds all roots $\beta+c$ using Frobenius and $c^p=c$`, R`Writes a proper factor in terms of these roots`, R`Uses the second coefficient to get $\beta\in\F_p$`, R`Contradiction with $a\ne0$`],
          },
        },
      ],
    },
  });
})();
