/* Graduate Algebra */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  /* lattice picture: nodes {id:[x,y,label]}, edges [[upper, lower, label]] */
  const lat = (w, h, nodes, edges, alt) => fig.draw(w, h, [
    ...edges.map(([a, b, l, q]) => { const A = nodes[a], B = nodes[b], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.min(0.4, 13 / Math.abs(dy || 99)); return P.line(A[0] + dx * t, A[1] + dy * t, B[0] - dx * t, B[1] - dy * t, { c: 1, w: 1.6, label: l, size: 12, ...(q || {}) }); }),
    ...Object.values(nodes).map((n) => P.text(n[0], n[1], n[2], { size: 14, ...(n[3] || {}) })),
  ], alt || "Lattice diagram");
  const permCache = {};
  const perms = (n) => permCache[n] || (permCache[n] = n === 1 ? [[0]] : perms(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])));
  const comp = (a, b) => b.map((x) => a[x]);
  const inv = (a) => { const o = []; a.forEach((x, i) => { o[x] = i; }); return o; };
  const ctype = (p) => { const s = Array(p.length), o = []; p.forEach((_, i) => { let l = 0, j = i; while (!s[j]) { s[j] = 1; j = p[j]; l++; } if (l) o.push(l); }); return o.sort((a, b) => b - a); };
  const fromType = (t) => { const p = []; let k = 0; t.forEach((l) => { for (let i = 0; i < l; i++) p[k + i] = k + ((i + 1) % l); k += l; }); return p; };
  const cyc = (t) => { let k = 1, o = ""; t.forEach((l) => { if (l > 1) o += "(" + Array.from({ length: l }, (_, i) => k + i).join(R`\,`) + ")"; k += l; }); return o; };
  const even = (p) => ctype(p).reduce((s, l) => s + l - 1, 0) % 2 === 0;
  /* dihedral group of order 2n: (k,e) = rho^k s^e */
  const dih = (n) => { const els = []; for (let e = 0; e < 2; e++) for (let k = 0; k < n; k++) els.push(k + n * e); return { els, mul: (a, b) => { const k = a % n, e = a >= n ? 1 : 0, l = b % n, g = b >= n ? 1 : 0; return f.mod(k + (e ? -l : l), n) + n * ((e + g) % 2); } }; };
  const gInv = (G, a) => G.els.find((b) => G.mul(a, b) === 0);
  const gen = (G, S) => { const H = new Set([0]); let q = [0]; while (q.length) { const n = []; q.forEach((h) => S.forEach((s) => { const x = G.mul(h, s); if (!H.has(x)) { H.add(x); n.push(x); } })); q = n; } return H; };
  const divs = (n) => { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; };
  const parts = (n, m = n) => (n === 0 ? [[]] : Array.from({ length: Math.min(n, m) }, (_, i) => Math.min(n, m) - i).flatMap((k) => parts(n - k, k).map((p) => [k, ...p])));
  const facTex = (n) => f.factor(n).map(([p, e]) => (e > 1 ? p + "^{" + e + "}" : p)).join(R`\cdot`);
  const phi = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (f.gcd(i, n) === 1) c++; return c; };
  const isSq = (n) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  const mob = (n) => { const F = f.factor(n); return F.some((x) => x[1] > 1) ? 0 : F.length % 2 ? -1 : 1; };
  const ratRoot = (cs) => { const c = Math.abs(cs[cs.length - 1]); if (c === 0) return true; return divs(c).some((d) => f.polyV(cs, d) === 0 || f.polyV(cs, -d) === 0); };
  const sqCub = [];
  for (let p = -39; p < 0; p++) for (let q = 1; q <= 60; q++) if (isSq(-4 * p ** 3 - 27 * q * q) && !ratRoot([1, 0, p, q])) sqCub.push([p, q]);

  MQ.add("gradalgebra", {
    /* ============================================================ */
    actions: {
      guide: {
        ideas: [
          R`**Orbit-stabilizer.** If $G$ acts on $X$, then $gG_x\mapsto gx$ is a bijection $G/G_x\to Gx$. For $G$ finite, $|Gx|=|G|/|G_x|$. Along an orbit stabilizers are conjugate: $G_{gx}=gG_xg^{-1}$.`,
          R`**Class equation** ($G$ finite). $|G|=|Z(G)|+\sum_i [G:C_G(g_i)]$, one $g_i$ from each conjugacy class of size greater than $1$. Every term divides $|G|$.`,
          R`**$p$-group fixed points.** If a finite $p$-group $P$ acts on a finite set $X$, then $|X|\equiv|X^P|\pmod p$. Hence a nontrivial finite $p$-group has nontrivial centre.`,
          R`**Burnside.** The number of orbits is $\frac1{|G|}\sum_{g\in G}|X^g|$.`,
          R`**Coset action.** If $[G:H]=n$, then $G\to\operatorname{Sym}(G/H)\cong S_n$ has kernel $\bigcap_g gHg^{-1}$, the largest normal subgroup of $G$ inside $H$.`,
        ],
        approach: [
          R`Pick the set before anything else: elements (conjugation), cosets of a subgroup, subgroups of a given order, or a Sylow set.`,
          R`Counting question: turn it into orbits. Compute the stabilizer, since it is usually easier than the orbit.`,
          R`"Show $G$ is not simple": act on $G/H$ with $[G:H]=n$ small. If $|G|\nmid n!$ the kernel is a nontrivial proper normal subgroup.`,
          R`$p$-group question: use $|X|\equiv|X^P|\pmod p$ with $X=G$, a normal subgroup $N$, or $G/H$.`,
        ],
        ex: [{
          q: R`$H\le G$ is a subgroup of a finite group with $[G:H]=p$, the smallest prime dividing $|G|$. Show $H\trianglelefteq G$.`,
          s: [R`Let $K$ be the kernel of $G\to\operatorname{Sym}(G/H)\cong S_p$. Then $K\le H$.`, R`$[G:K]$ divides $p!$ and $|G|$. No prime below $p$ divides $|G|$, so $[G:K]$ divides $p$.`, R`$[G:K]=[G:H][H:K]=p\,[H:K]$, so $[H:K]=1$.`],
          a: R`$H=K$, a kernel, so $H$ is normal.`,
        }],
        traps: [
          R`$G/Z(G)$ **cyclic** forces $G$ abelian. $G/Z(G)$ *abelian* does not: for $D_4$ the quotient is $C_2\times C_2$.`,
          R`Conjugacy classes of $A_n$ are not always those of $S_n$. A class of even permutations splits in two exactly when its cycle lengths are odd and distinct.`,
          R`The stabilizer depends on the point. Only its conjugacy class is attached to the orbit.`,
        ],
        fig: fig.draw(320, 150, [
          P.ellipse(80, 75, 66, 62, { c: 0 }), ...[0, 1, 2].map((i) => P.line(80 - [52, 66, 52][i], 45 + i * 30, 80 + [52, 66, 52][i], 45 + i * 30, { c: 1, w: 1.4 })),
          P.text(80, 28, "G_x", { c: 1 }), P.text(80, 60, "gG_x"), P.text(80, 90, "hG_x"), P.text(80, 120, "kG_x"),
          ...[28, 60, 90, 120].map((y, i) => P.arrow(160, y, 240, y, { c: 2, w: 1.5 })), P.dot(252, 28, "x", { c: 2, dx: 14, dy: 0 }), P.dot(252, 60, "gx", { c: 2, dx: 17, dy: 0 }), P.dot(252, 90, "hx", { c: 2, dx: 17, dy: 0 }), P.dot(252, 120, "kx", { c: 2, dx: 17, dy: 0 }),
        ], "Cosets of the stabilizer correspond to points of the orbit"),
        figcap: R`Each coset of $G_x$ sends $x$ to one point of the orbit.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 6), t = r.pick(parts(n).filter((p) => p[0] > 1)), p = fromType(t);
          const m = {}; t.forEach((l) => { m[l] = (m[l] || 0) + 1; });
          const z = Object.entries(m).reduce((s, [l, k]) => s * l ** k * f.fact(k), 1);
          return {
            q: R`How many elements of $S_{${n}}$ commute with $\sigma=${cyc(t)}$?`, a: z, v: perms(n).filter((g) => comp(g, p).join() === comp(p, g).join()).length,
            hint: R`The centralizer is the stabilizer of $\sigma$ under conjugation. Count the conjugacy class, or permute equal cycles and rotate each one.`,
            why: [R`Elements commuting with $\sigma$ form $C(\sigma)$, the stabilizer of $\sigma$ under conjugation. Such an element permutes cycles of equal length and rotates them.`, R`With $m_l$ cycles of length $l$ (fixed points count as $l=1$), $|C(\sigma)|=\prod_l l^{m_l}\,m_l!$.`, R`Here that is $${Object.entries(m).map(([l, k]) => `${l}^{${k}}\\cdot ${k}!`).join(R`\cdot`)}=${z}$. So the class of $\sigma$ has $${n}!/${z}=${f.fact(n) / z}$ elements.`],
          };
        },
        (r) => {
          const n = r.int(3, 6), k = r.int(2, n > 5 ? 3 : 4), s = Array.from({ length: n }, (_, i) => f.gcd(i, n)), tot = s.reduce((a, g) => a + k ** g, 0);
          const brute = () => { const seen = new Set(); let c = 0; for (let x = 0; x < k ** n; x++) { if (seen.has(x)) continue; c++; let y = x; do { seen.add(y); y = Math.floor(y / k) + (y % k) * k ** (n - 1); } while (y !== x); } return c; };
          return {
            q: R`A necklace has $${n}$ beads, each one of $${k}$ colours. Two necklaces are the same if a rotation takes one to the other (no flips). How many necklaces are there?`,
            a: tot / n, v: brute(), hint: R`Use Burnside: average the number of colourings fixed by each rotation in $C_{${n}}$.`,
            why: [R`Rotation by $j$ splits the beads into $\gcd(j,${n})$ cycles, so it fixes $${k}^{\gcd(j,${n})}$ colourings.`, R`For $j=0,\dots,${n - 1}$ the gcds are $${s.join(",")}$, so the fixed counts add to $${s.map((g) => k + "^{" + g + "}").join("+")}=${tot}$.`, R`Burnside: $${tot}/${n}=${tot / n}$ orbits.`],
          };
        },
        (r) => {
          const n = r.int(3, 14), odd = n % 2 === 1, G = dih(n);
          const seen = new Set(); let c = 0;
          G.els.forEach((x) => { if (seen.has(x)) return; c++; G.els.forEach((g) => seen.add(G.mul(G.mul(g, x), gInv(G, g)))); });
          return {
            q: R`How many conjugacy classes does the dihedral group $D_{${n}}$ of order $${2 * n}$ have?`, a: odd ? (n + 3) / 2 : n / 2 + 3, v: c,
            hint: R`Conjugating by a reflection inverts every rotation. Treat rotations and reflections separately.`,
            why: odd ? [R`A rotation $\rho^k$ is conjugate only to $\rho^{\pm k}$. As $${n}$ is odd, only the identity is its own inverse, giving $1+\frac{${n - 1}}2=${(n + 1) / 2}$ classes of rotations.`, R`$\rho^i s\rho^{-i}=\rho^{2i}s$, and $2$ is invertible mod $${n}$, so all reflections form one class.`, R`Total: $${(n + 1) / 2}+1=${(n + 3) / 2}$.`]
              : [R`$\rho^k$ is conjugate only to $\rho^{\pm k}$. Both $1$ and $\rho^{${n / 2}}$ are central, and the other $${n - 2}$ rotations pair up: $2+${(n - 2) / 2}=${n / 2 + 1}$ classes.`, R`$\rho^i s\rho^{-i}=\rho^{2i}s$, and $${n}$ is even, so reflections $\rho^ks$ split by the parity of $k$: $2$ classes.`, R`Total: $${n / 2 + 1}+2=${n / 2 + 3}$.`],
          };
        },
        (r) => {
          const t = r.pick([[5], [3, 1, 1], [2, 2, 1], [3, 1], [2, 2], [5, 1], [3, 3], [4, 2], [3, 1, 1, 1], [2, 2, 1, 1]]), n = t.reduce((a, b) => a + b, 0), p = fromType(t);
          const m = {}; t.forEach((l) => { m[l] = (m[l] || 0) + 1; });
          const cl = f.fact(n) / Object.entries(m).reduce((s, [l, k]) => s * l ** k * f.fact(k), 1), sp = t.every((l) => l % 2) && new Set(t).size === t.length;
          const brute = new Set(perms(n).filter(even).map((g) => comp(comp(g, p), inv(g)).join())).size;
          return {
            lv: 2, q: R`How many elements are in the conjugacy class of $${cyc(t)}$ **in the alternating group** $A_{${n}}$?`, a: sp ? cl / 2 : cl, v: brute,
            hint: R`Find the class size in $S_{${n}}$, then decide whether some odd permutation commutes with the element.`,
            why: [R`In $S_{${n}}$ the class has $${cl}$ elements. The $A_{${n}}$-class has size $|A_{${n}}|/|C_{S_{${n}}}(\sigma)\cap A_{${n}}|$, so it is all of it or half of it.`, sp ? R`The cycle lengths (with fixed points) are $${t.join(",")}$: odd and distinct. Then $C(\sigma)$ is generated by the cycles themselves, all even, so no odd permutation commutes with $\sigma$ and the class splits.` : R`The cycle lengths are $${t.join(",")}$. ${t.some((l) => l % 2 === 0) ? "A cycle of even length is itself an odd permutation commuting with" : "Swapping two cycles of equal odd length is an odd permutation commuting with"} $\sigma$, so the class does not split.`, R`Class size in $A_{${n}}$: $${sp ? cl / 2 : cl}$.`],
          };
        },
        (r) => {
          const [N, a] = r.pick([[60, 5], [168, 7], [360, 6], [504, 7], [660, 11], [1092, 13], [2448, 17], [2520, 7], [5616, 13]]);
          let k = 2; while ((f.fact(k) / 2) % N) k++;
          return {
            lv: 2, q: R`$G$ is a simple group of order $${N}=${facTex(N)}$ with a proper subgroup of index $n>1$. What is the smallest $n$ allowed by the embedding $G\hookrightarrow A_n$?`, a, v: k,
            hint: R`Act on the cosets. The kernel is a proper normal subgroup, so it is trivial, and $|G|$ divides $n!/2$.`,
            why: [R`$G$ acts transitively on the $n$ cosets. The kernel is normal and proper, hence trivial, so $G\hookrightarrow S_n$. $G\cap A_n$ is normal of index at most $2$, so $G\le A_n$.`, R`So $${N}\mid n!/2$. For $n=${a - 1}$, $\frac{${a - 1}!}2=${f.fact(a - 1) / 2}$ is not a multiple of $${N}$.`, R`$\frac{${a}!}{2}$ is a multiple, so $n\ge${a}$.${N === 504 ? " (This is only a bound: the true minimum for this group is $9$.)" : ""}`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), e = r.int(2, 4), n = r.int(10, 60) * 1 + (p === 2 ? 1 : 0), m = n % p;
          return {
            q: R`A group of order $${p}^{${e}}$ acts on a set with $${n}$ elements. What is the smallest number of fixed points the action can have?`, a: m, v: (() => { for (let k = 0; ; k++) { for (let t = k; t <= n; t += p) if (t === n) return k; } })(),
            why: [R`Every orbit size is a power of $${p}$, so non-fixed points come in orbits of size divisible by $${p}$. Hence the number of fixed points is $\equiv${n}\pmod{${p}}$.`, R`$${n}\equiv${m}\pmod{${p}}$, so there are at least $${m}$ fixed points.`, R`This is attained: the group has a subgroup of index $${p}$, and $${(n - m) / p}$ orbits of size $${p}$ cover the remaining $${n - m}$ points. The minimum is $${m}$.`],
          };
        },
        {
          lv: 2, q: R`Claim: every group of order $p^3$ is abelian. Where does this argument first fail?`,
          mc: [R`$Z(G)\ne1$, by the class equation.`, R`So $G/Z(G)$ has order $1$, $p$ or $p^2$.`, R`Groups of those orders are abelian, so $G/Z(G)$ is abelian.`, R`Since $G/Z(G)$ is abelian, $G$ is abelian.`], keep: true, ans: 3,
          hint: R`The claim is false: $D_4$ has order $2^3$. Run the argument on $D_4$.`,
          why: [R`The first three steps are right: $p$-groups have nontrivial centre and groups of order $p^2$ are abelian.`, R`The last step needs $G/Z(G)$ **cyclic**. For $D_4$, $G/Z(G)\cong C_2\times C_2$ is abelian but $D_4$ is not.`, R`In fact $|G/Z(G)|=p$ never happens, since that quotient would be cyclic. A nonabelian $G$ of order $p^3$ has $|Z(G)|=p$.`],
        },
        {
          lv: 2, q: R`A finite group $G$ acts transitively on a set $X$ with $|X|=n>1$. Which statements must hold?`,
          multi: [[R`$n$ divides $|G|$`, true], [R`Some $g\in G$ has no fixed points`, true], [R`All point stabilizers are conjugate in $G$`, true], [R`If $G$ is abelian and the action is faithful, then $|G|=n$`, true], [R`If $N\trianglelefteq G$ then $N$ acts transitively on $X$`, false], [R`Some $g\in G$ acts as an $n$-cycle`, false]],
          hint: R`For the second one, use Burnside's count of orbits and remember what the identity fixes.`,
          why: [R`Orbit-stabilizer gives $n\mid|G|$ and conjugate stabilizers. If every $g$ had a fixed point, the average of $|X^g|$ would exceed $1$, because the identity fixes $n>1$ points. Burnside says it equals $1$.`, R`If $G$ is abelian, conjugate stabilizers are equal, so each acts trivially. Faithful then means they are trivial and $|G|=n$.`, R`The trivial subgroup is normal and not transitive. $C_2\times C_2$ acting on itself is transitive with no $4$-cycle.`],
        },
        {
          lv: 3, q: R`Let $P$ be a finite $p$-group and $1\ne N\trianglelefteq P$. Prove that $N\cap Z(P)\ne1$.`,
          hint: R`Let $P$ act on $N$ by conjugation and count fixed points mod $p$.`,
          proof: {
            model: [R`Since $N$ is normal, $P$ acts on the set $N$ by conjugation: $g\cdot n=gng^{-1}$.`, R`By orbit-stabilizer each orbit has size dividing $|P|$, so it is $1$ or a multiple of $p$. Therefore $|N|\equiv|N^P|\pmod p$.`, R`A fixed point is an $n\in N$ with $gng^{-1}=n$ for all $g\in P$, that is, $N^P=N\cap Z(P)$.`, R`$|N|$ divides $|P|$ and $|N|>1$, so $p$ divides $|N|$. Hence $p$ divides $|N\cap Z(P)|$.`, R`The identity is in $N\cap Z(P)$, so this set is nonempty and has at least $p$ elements. Thus $N\cap Z(P)\neq1$.`],
            rubric: [R`Uses the conjugation action on $N$, and says why normality makes it well defined`, R`Orbit sizes are $1$ or divisible by $p$, so $|N|\equiv|N^P|$ mod $p$`, R`Identifies fixed points with $N\cap Z(P)$`, R`Uses that the identity is fixed, so the count is a nonzero multiple of $p$`],
          },
        },
      ],
    },

    /* ============================================================ */
    sylow: {
      guide: {
        ideas: [
          R`Let $|G|=p^am$ with $p\nmid m$. A **Sylow $p$-subgroup** is a subgroup of order $p^a$. They exist, every $p$-subgroup lies in one, and any two are conjugate.`,
          R`$n_p=[G:N_G(P)]$, so $n_p\mid m$, and $n_p\equiv1\pmod p$. The Sylow $p$-subgroup is normal exactly when $n_p=1$.`,
          R`If $P\cap Q=1$ for distinct Sylows (automatic when $a=1$), there are $n_p(p^a-1)$ nonidentity elements in them.`,
          R`**Frattini argument.** If $N\trianglelefteq G$ is finite and $P$ is a Sylow $p$-subgroup of $N$, then $G=N\,N_G(P)$.`,
          R`**Semidirect products.** If $N\trianglelefteq G$, $NH=G$ and $N\cap H=1$, then $G\cong N\rtimes_\varphi H$ with $\varphi:H\to\Aut(N)$. This finishes most classifications.`,
        ],
        approach: [
          R`Factor $|G|$ and list the allowed $n_p$ for each prime, starting with the largest.`,
          R`If no $n_p$ is forced to be $1$, count elements for primes that divide $|G|$ exactly once.`,
          R`Still stuck? Act on the $n_p$ Sylow subgroups: $G\to S_{n_p}$. If $|G|\nmid n_p!$, the kernel is nontrivial.`,
          R`To classify, find a normal Sylow $N$ and a complement $H$, then list homomorphisms $H\to\Aut(N)$ up to equivalence.`,
        ],
        ex: [{
          q: R`Show that no group of order $36$ is simple.`,
          s: [R`$n_3\mid4$ and $n_3\equiv1\pmod3$, so $n_3\in\{1,4\}$. If $n_3=1$ we are done.`, R`If $n_3=4$, conjugation on the four Sylow $3$-subgroups gives $\varphi:G\to S_4$ with transitive, so nontrivial, image.`, R`$|G|=36>24=|S_4|$, so $\ker\varphi\ne1$. It is also not $G$.`],
          a: R`$\ker\varphi$ is a proper nontrivial normal subgroup.`,
        }],
        traps: [
          R`Distinct Sylow subgroups of order $p^a$ with $a>1$ may overlap. In $C_3\times A_4$ the four Sylow $3$-subgroups all share the $C_3$.`,
          R`The conditions on $n_p$ are necessary, not sufficient. A listed value may not occur in any group of that order.`,
          R`$n_p$ divides $m=|G|/p^a$, which is stronger than dividing $|G|$.`,
        ],
        fig: fig.draw(300, 160, [
          ...[0, 60, 120, 180, 240, 300].map((a) => { const q = (t, d) => [(90 + d * Math.cos(((a + t) * Math.PI) / 180)).toFixed(1), (80 + d * Math.sin(((a + t) * Math.PI) / 180)).toFixed(1)].join(" "); return P.path(`M90 80C${q(-32, 95)} ${q(32, 95)} 90 80`, { c: 1, w: 1.5, fill: true }) + [[-9, 40], [9, 40], [-7, 55], [7, 55]].map(([t, d]) => { const [x, y] = q(t, d).split(" "); return P.dot(+x, +y, "", { r: 2.5 }); }).join(""); }),
          P.dot(90, 80, "", { c: 2 }), P.text(232, 50, "A_5 with p = 5", { size: 13 }), P.text(232, 72, "6 · 4 = 24 elements", { size: 13 }), P.text(232, 94, "of order 5", { size: 13 }),
        ], "Sylow subgroups of prime order meeting only in the identity"),
        figcap: R`When $p\,\|\,|G|$, distinct Sylow $p$-subgroups meet only in $1$. Each petal is one of the six in $A_5$.`,
      },
      qs: [
        (r) => {
          const [n, p] = r.pick([[12, 2], [12, 3], [24, 3], [60, 5], [60, 3], [84, 7], [105, 5], [105, 7], [120, 5], [168, 7], [30, 3], [132, 11], [132, 3], [90, 5], [40, 2], [80, 2], [112, 7], [150, 5], [72, 3], [48, 3], [56, 2], [56, 7], [280, 7], [252, 7]]);
          const e = f.factor(n).find((x) => x[0] === p)[1], m = n / p ** e, S = divs(m).filter((d) => d % p === 1);
          const B = []; for (let k = 1; k <= m; k += p) if (Number.isInteger(m / k)) B.push(k);
          return {
            q: R`$|G|=${n}$. List every value of $n_{${p}}$ allowed by Sylow's theorems.`, set: S, v: B, hint: R`$n_{${p}}$ divides the part of $${n}$ prime to $${p}$, and is $1$ mod $${p}$.`,
            why: [R`$${n}=${p}^{${e}}\cdot${m}$, so $n_{${p}}$ divides $${m}$.`, R`Divisors of $${m}$: $${divs(m).join(",")}$.`, R`Keep those that are $1$ mod $${p}$: $${S.join(",")}$.${S.length === 1 ? ` So the Sylow $${p}$-subgroup is always normal.` : ""}`],
          };
        },
        (r) => {
          const [N, p, k, rest] = r.pick([[56, 7, 8, "Only $8$ elements remain, so they form the unique Sylow $2$-subgroup. Either way a Sylow subgroup is normal."], [30, 5, 6, "Only $6$ elements remain, too few for $n_3=10$, so $n_3=1$."], [30, 3, 10, "Only $10$ elements remain, too few for $n_5=6$, so $n_5=1$."], [132, 11, 12, "Only $12$ elements remain. If $n_3\\ge4$ there are at least $8$ of order $3$, leaving at most $4$, so $n_2=1$."], [12, 3, 4, "Only $4$ elements remain, so they form the unique Sylow $2$-subgroup."], [105, 7, 15, "Only $15$ elements remain, too few for $n_5=21$, so $n_5=1$."], [105, 5, 21, "Only $21$ elements remain, too few for $n_7=15$, so $n_7=1$."], [351, 13, 27, "Only $27$ elements remain, so they form the unique Sylow $3$-subgroup."]]);
          return {
            q: R`Suppose $|G|=${N}=${facTex(N)}$ and $n_{${p}}=${k}$. How many elements of order $${p}$ must $G$ have?`, a: k * (p - 1), v: (() => { const s = new Set(); for (let i = 0; i < k; i++) for (let j = 1; j < p; j++) s.add(i + "," + j); return s.size; })(),
            hint: R`Two different subgroups of prime order meet only in the identity.`,
            why: [R`Sylow $${p}$-subgroups have order $${p}$, and distinct ones intersect trivially. Every element of order $${p}$ lies in exactly one.`, R`$${k}\cdot(${p}-1)=${k * (p - 1)}$.`, rest],
          };
        },
        (r) => {
          const [p, n] = r.pick([[3, 3], [3, 4], [3, 5], [5, 5], [5, 6], [5, 7], [7, 7], [5, 8], [7, 8]]), els = (f.binom(n, p) * f.fact(p - 1));
          const bruteEls = n <= 7 ? perms(n).filter((g) => { const t = ctype(g); return t[0] === p && t[1] !== p && t.slice(1).every((x) => x === 1); }).length : f.fact(n) / (p * f.fact(n - p));
          return {
            lv: 2, q: R`How many Sylow $${p}$-subgroups does $S_{${n}}$ have?`, a: els / (p - 1), v: bruteEls / (p - 1), hint: R`$${p}$ divides $${n}!$ exactly once. Count $${p}$-cycles.`,
            why: [R`$${p}\,\|\,${n}!$, so Sylow $${p}$-subgroups are cyclic of order $${p}$, generated by a $${p}$-cycle.`, R`Number of $${p}$-cycles: $\binom{${n}}{${p}}(${p}-1)!=${els}$.`, R`Each subgroup contains $${p - 1}$ of them, so there are $${els}/${p - 1}=${els / (p - 1)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), p = n === 2 ? r.pick([2, 3, 5, 7, 11]) : n === 3 ? r.pick([2, 3, 5]) : 2;
          const flag = Array.from({ length: n }, (_, i) => (p ** (i + 1) - 1) / (p - 1)).reduce((a, b) => a * b, 1);
          const G = Array.from({ length: n }, (_, i) => p ** n - p ** i).reduce((a, b) => a * b, 1), B = (p - 1) ** n * p ** (n * (n - 1) / 2);
          return {
            lv: 2, q: R`For $G=GL_{${n}}(\F_{${p}})$, find the order of a Sylow $${p}$-subgroup $U$ and the number $n_{${p}}$ of them.`, a: [p ** (n * (n - 1) / 2), flag], labels: ["|U|", "n_{" + p + "}"], v: [(() => { let g = G, k = 1; while (g % p === 0) { g /= p; k *= p; } return k; })(), G / B],
            hint: R`Upper triangular matrices with $1$s on the diagonal form a Sylow $${p}$-subgroup. Its normalizer is all invertible upper triangular matrices.`,
            why: [R`$|G|=\prod_{i=0}^{${n - 1}}(${p}^{${n}}-${p}^i)=${G}$. The power of $${p}$ in it is $${p}^{0+1+\dots+${n - 1}}=${p ** (n * (n - 1) / 2)}$, the order of the unitriangular group $U$.`, R`$N_G(U)$ is the group $B$ of invertible upper triangular matrices, of order $${p - 1}^{${n}}\cdot${p ** (n * (n - 1) / 2)}=${B}$.`, R`$n_{${p}}=|G|/|B|=${G}/${B}=${flag}$, the number of complete flags in $\F_{${p}}^{${n}}$.`],
          };
        },
        (r) => {
          const pr = [2, 3, 5, 7], p = r.pick(pr), q = r.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43].filter((x) => x > p)), yes = q % p === 1;
          let c = 0; for (let k = 2; k < q; k++) { let x = 1; for (let i = 0; i < p; i++) x = (x * k) % q; if (x === 1) c++; }
          return {
            lv: 2, q: R`How many groups of order $${p * q}=${p}\cdot${q}$ are there up to isomorphism?`, a: yes ? 2 : 1, v: 1 + c / (p - 1),
            hint: R`The Sylow $${q}$-subgroup is normal, so $G\cong C_{${q}}\rtimes C_{${p}}$. Does $\Aut(C_{${q}})$ have an element of order $${p}$?`,
            why: [R`$n_{${q}}$ divides $${p}<${q}$ and is $1$ mod $${q}$, so $n_{${q}}=1$ and $G\cong C_{${q}}\rtimes_\varphi C_{${p}}$ with $\varphi:C_{${p}}\to\Aut(C_{${q}})\cong C_{${q - 1}}$.`, yes ? R`$${p}\mid${q - 1}$, so nontrivial $\varphi$ exist. All have the same image, the unique subgroup of order $${p}$, so they differ by an automorphism of $C_{${p}}$ and give one nonabelian group.` : R`$${p}\nmid${q - 1}$, so $\varphi$ is trivial.`, yes ? R`With the cyclic group that makes $2$.` : R`Only the cyclic group $C_{${p * q}}$: the answer is $1$.`],
          };
        },
        {
          lv: 2, q: R`Let $|G|=p^2q$ with primes $p<q$. Order the steps showing that $G$ has a normal Sylow subgroup.`,
          order: [R`Sylow: $n_q$ divides $p^2$ and $n_q\equiv1\pmod q$.`, R`$n_q=p$ is impossible because $1<p<q$. So $n_q=1$ or $n_q=p^2$.`, R`If $n_q=1$ we are done, so suppose $n_q=p^2$.`, R`The $p^2$ subgroups of order $q$ meet pairwise in $1$, giving $p^2(q-1)$ elements of order $q$.`, R`Only $p^2$ elements are left, so they make up the one and only Sylow $p$-subgroup.`],
          why: [R`The congruence and divisibility give three candidates $1,p,p^2$, and $p<q$ removes the middle one.`, R`Trivial intersections hold because $q$ divides $|G|$ exactly once. That makes the count $p^2(q-1)$ exact.`, R`$p^2q-p^2(q-1)=p^2$, exactly enough for one subgroup of order $p^2$, so $n_p=1$.`],
        },
        {
          lv: 2, q: R`Claim: if $|G|=36$ and $n_3=4$, then the Sylow $2$-subgroup is normal. Where does this argument first fail?`,
          mc: [R`Each Sylow $3$-subgroup has order $9$.`, R`The four of them meet pairwise in $1$, so they contain $4\cdot8=32$ nonidentity elements.`, R`That leaves $36-32=4$ elements.`, R`A Sylow $2$-subgroup has $4$ elements, so it is those $4$ and is unique.`], keep: true, ans: 1,
          hint: R`Trivial intersection is automatic for subgroups of prime order. What is the order here?`,
          why: [R`Subgroups of order $9$ can meet in a subgroup of order $3$.`, R`In $C_3\times A_4$, of order $36$, the Sylow $3$-subgroups are $C_3\times Q$ with $Q$ one of the four subgroups of order $3$ in $A_4$. They all contain $C_3\times1$.`, R`The later steps are consequences of the bad count in step 2.`],
        },
        {
          lv: 2, q: R`$G$ is finite, $P$ is a Sylow $p$-subgroup, $N\trianglelefteq G$. Which statements are always true?`,
          multi: [[R`$P\cap N$ is a Sylow $p$-subgroup of $N$`, true], [R`$PN/N$ is a Sylow $p$-subgroup of $G/N$`, true], [R`$N_G(N_G(P))=N_G(P)$`, true], [R`For every subgroup $H\le G$, $P\cap H$ is a Sylow $p$-subgroup of $H$`, false], [R`If $p^k$ divides $|G|$, then $G$ has an element of order $p^k$`, false]],
          hint: R`For the false ones, try $S_3$ with two different subgroups of order $2$.`,
          why: [R`$|PN|=|P||N|/|P\cap N|$, so $[N:P\cap N]=[PN:P]$ is prime to $p$. Likewise $[G:PN]$ is prime to $p$.`, R`$P$ is the only Sylow $p$-subgroup of $N_G(P)$, so anything normalizing $N_G(P)$ normalizes $P$.`, R`In $S_3$, $P=\langle(1\,2)\rangle$ and $H=\langle(1\,3)\rangle$ meet trivially. And $C_2\times C_2$ has no element of order $4$.`],
        },
        {
          lv: 3, q: R`(Frattini argument) $G$ is finite, $N\trianglelefteq G$, and $P$ is a Sylow $p$-subgroup of $N$. Prove $G=N\,N_G(P)$.`,
          hint: R`Take $g\in G$ and compare $gPg^{-1}$ with $P$ inside $N$.`,
          proof: {
            model: [R`Let $g\in G$. Since $N$ is normal, $gPg^{-1}\le gNg^{-1}=N$.`, R`$|gPg^{-1}|=|P|$, so $gPg^{-1}$ is also a Sylow $p$-subgroup of $N$.`, R`Sylow's second theorem applied to $N$ gives $n\in N$ with $gPg^{-1}=nPn^{-1}$.`, R`Then $(n^{-1}g)P(n^{-1}g)^{-1}=P$, that is, $n^{-1}g\in N_G(P)$.`, R`So $g=n\cdot(n^{-1}g)\in N\,N_G(P)$. As $g$ was arbitrary, $G=N\,N_G(P)$.`],
            rubric: [R`Uses normality of $N$ to see $gPg^{-1}\le N$`, R`Notes $gPg^{-1}$ is Sylow **in $N$**`, R`Applies conjugacy of Sylow subgroups inside $N$, so the conjugating element lies in $N$`, R`Concludes $n^{-1}g\in N_G(P)$ and writes $g$ as the product`],
          },
        },
      ],
    },

    /* ============================================================ */
    solvable: {
      guide: {
        ideas: [
          R`**Solvable:** the derived series $G^{(0)}=G$, $G^{(i+1)}=[G^{(i)},G^{(i)}]$ reaches $1$. For $N\trianglelefteq G$: $G$ is solvable if and only if $N$ and $G/N$ both are.`,
          R`**Nilpotent:** the lower central series $\gamma_1=G$, $\gamma_{i+1}=[G,\gamma_i]$ reaches $1$. The class is the least $c$ with $\gamma_{c+1}=1$. Nilpotent implies solvable.`,
          R`For **finite** $G$ these are equivalent: nilpotent; every Sylow subgroup is normal; $G$ is the direct product of its Sylow subgroups; $H<N_G(H)$ for every $H<G$.`,
          R`**Free group** $F(S)$: every map $S\to G$ to a group extends uniquely to a homomorphism $F(S)\to G$. Subgroups of free groups are free (Nielsen-Schreier).`,
          R`**Schreier index formula:** if $H\le F_n$ has finite index $m$, then $H$ is free of rank $1+m(n-1)$.`,
        ],
        approach: [
          R`To show solvable: find a normal subgroup $N$ with $N$ and $G/N$ solvable (a normal Sylow is the usual choice), or quote Burnside for $|G|=p^aq^b$.`,
          R`To show not nilpotent: find a non-normal Sylow subgroup, a trivial centre, or elements of coprime order that do not commute.`,
          R`For $G=\langle S\mid R\rangle$, a map out of $G$ is a choice of images for $S$ that satisfies $R$. Build a map onto a known group to bound $|G|$ from below.`,
          R`Abelianize a presentation first: it becomes a relation matrix over $\Z$.`,
        ],
        ex: [{
          q: R`Find the derived series and lower central series of $S_4$. Is $S_4$ solvable? Nilpotent?`,
          s: [R`Derived: $S_4\supset A_4\supset V_4\supset1$, with quotients $C_2$, $C_3$, $V_4$.`, R`Lower central: $\gamma_2=[S_4,S_4]=A_4$. $[S_4,A_4]\trianglelefteq S_4$ is a nontrivial subgroup of $A_4$.`, R`It is not $V_4$, since $A_4/V_4$ is not central in $S_4/V_4\cong S_3$. So $\gamma_3=A_4=\gamma_4=\cdots$.`],
          a: R`Solvable of derived length $3$, not nilpotent.`,
        }],
        traps: [
          R`$N$ and $G/N$ nilpotent does **not** give $G$ nilpotent: take $C_3\trianglelefteq S_3$. It does if $N\le Z(G)$.`,
          R`A subgroup of a finitely generated group may need infinitely many generators: $[F_2,F_2]$ is free of infinite rank.`,
          R`Finite-index subgroups of free groups have **larger** rank, not smaller (when $n\ge2$ and $m\ge2$).`,
        ],
        fig: lat(280, 190, { a: [140, 16, "S_4"], b: [140, 66, "A_4"], c: [140, 116, "V_4"], d: [140, 166, "1"] }, [["a", "b", "C_2", { off: -18 }], ["b", "c", "C_3", { off: -18 }], ["c", "d", "V_4", { off: -18 }]], "Derived series of S4"),
        figcap: R`The derived series of $S_4$ with its abelian quotients.`,
      },
      qs: [
        (r) => {
          const n = r.int(3, 15), G = dih(n), com = new Set(); G.els.forEach((a) => G.els.forEach((b) => com.add(G.mul(G.mul(a, b), G.mul(gInv(G, a), gInv(G, b))))));
          const a = n % 2 ? 2 : 4;
          return {
            q: R`Let $D_{${n}}$ be the dihedral group of order $${2 * n}$. What is the order of its abelianization $D_{${n}}/[D_{${n}},D_{${n}}]$?`, a, v: (2 * n) / gen(G, [...com]).size,
            hint: R`Abelianize $\langle\rho,s\mid\rho^{${n}},s^2,s\rho s^{-1}\rho\rangle$.`,
            why: [R`In the abelianization $s\rho s^{-1}=\rho$, so the relation $s\rho s^{-1}=\rho^{-1}$ becomes $\rho^2=1$.`, n % 2 ? R`Together with $\rho^{${n}}=1$ and $${n}$ odd, this gives $\rho=1$.` : R`$\rho^{${n}}=1$ then follows, as $${n}$ is even.`, n % 2 ? R`What's left is $\langle s\rangle\cong C_2$, of order $2$.` : R`What's left is $\langle\rho\rangle\times\langle s\rangle\cong C_2\times C_2$, of order $4$.`],
          };
        },
        (r) => {
          const n = r.int(2, 6), m = r.int(2, 9);
          return {
            q: R`$H$ is a subgroup of index $${m}$ in the free group $F_{${n}}$ on $${n}$ generators. What is the rank of $H$?`, a: 1 + m * (n - 1), v: m * n - (m - 1),
            hint: R`$H$ is the fundamental group of an $${m}$-sheeted cover of a wedge of $${n}$ circles. Count its vertices and edges.`,
            why: [R`An $${m}$-sheeted cover of a wedge of $${n}$ circles is a connected graph with $${m}$ vertices and $${m * n}$ edges.`, R`A maximal tree uses $${m - 1}$ edges. Each of the other $${m * n}-${m - 1}$ edges gives one free generator.`, R`Rank $=${m * n}-${m - 1}=${1 + m * (n - 1)}$, matching $1+m(n-1)$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), p = r.pick(n > 3 ? [2, 3] : [2, 3, 5, 7]), a = (p ** n - 1) / (p - 1);
          return {
            lv: 2, q: R`How many **normal** subgroups of index $${p}$ does the free group $F_{${n}}$ have?`, a, v: (() => { const L = new Set(); for (let x = 1; x < p ** n; x++) { const v = Array.from({ length: n }, (_, i) => Math.floor(x / p ** i) % p); let best = null; for (let c = 1; c < p; c++) { const k = v.map((y) => (y * c) % p).join(); if (best === null || k < best) best = k; } L.add(best); } return L.size; })(),
            hint: R`They are the kernels of surjections $F_{${n}}\to\Z/${p}$. When do two surjections have the same kernel?`,
            why: [R`A normal subgroup of index $${p}$ is the kernel of a surjection $F_{${n}}\to\Z/${p}$.`, R`By the universal property, homomorphisms correspond to choices of $${n}$ images: $${p}^{${n}}$ in all, and $${p ** n - 1}$ are nonzero, hence surjective.`, R`Two have the same kernel exactly when they differ by one of the $${p - 1}$ automorphisms of $\Z/${p}$. So there are $${p ** n - 1}/${p - 1}=${a}$.`],
          };
        },
        (r) => {
          let a, b, c, d, D; do { a = r.int(1, 6); b = r.nz(-5, 5); c = r.nz(-5, 5); d = r.int(1, 6); D = Math.abs(a * d - b * c); } while (D < 2 || D > 40);
          const pw = (v, k) => (k === 1 ? v : v + "^{" + k + "}");
          return {
            lv: 2, q: R`$G=\langle x,y\mid ${pw("x", a)}${pw("y", b)}=1,\ ${pw("x", c)}${pw("y", d)}=1\rangle$. What is the order of the abelianization $G^{ab}$?`, a: D, v: (() => { let k = 0; for (let u = 0; u < D; u++) for (let w = 0; w < D; w++) if ((a * u + b * w) % D === 0 && (c * u + d * w) % D === 0) k++; return k; })(),
            hint: R`$G^{ab}$ is $\Z^2$ modulo the lattice spanned by the rows of the exponent matrix.`,
            why: [R`$G^{ab}=\Z^2/\langle(${a},${b}),(${c},${d})\rangle$.`, R`The index of a full-rank lattice in $\Z^2$ is the absolute value of the determinant.`, R`$\left|${a}\cdot${d}-${f.par(b)}\cdot${f.par(c)}\right|=${D}$.`],
          };
        },
        (r) => {
          const m = r.int(3, 8), uni = r.bool(0.45), n = r.int(3, 7), p = r.pick([2, 3, 5, 7]);
          if (uni) return {
            lv: 2, q: R`What is the nilpotency class of the group of $${n}\times${n}$ upper triangular matrices over $\F_{${p}}$ with $1$s on the diagonal?`, a: n - 1, v: (() => { let k = 1, c = 0; while (k < n) { k++; c++; } return c; })(),
            hint: R`$\gamma_k$ consists of the matrices whose first $k-1$ superdiagonals vanish.`,
            why: [R`The commutator of $1+aE_{ij}$ and $1+bE_{jl}$ is $1+abE_{il}$, which lies further from the diagonal.`, R`So $\gamma_k$ is the set of matrices in the group with zeros on the first $k-1$ superdiagonals.`, R`There are $${n - 1}$ superdiagonals: $\gamma_{${n - 1}}$ is the corner entry, not trivial, and $\gamma_{${n}}=1$. The class is $${n - 1}$.`],
          };
          const N = 2 ** (m - 1), G = dih(N);
          const cls = () => { let H = new Set(G.els), c = 0; while (H.size > 1) { const C = []; G.els.filter((x) => x === 1 || x === N).forEach((g) => H.forEach((h) => C.push(G.mul(G.mul(g, h), G.mul(gInv(G, g), gInv(G, h)))))); H = gen(G, C); c++; } return c; };
          return {
            lv: 2, q: R`What is the nilpotency class of the dihedral group of order $${2 * N}=2^{${m}}$?`, a: m - 1, v: cls(),
            hint: R`$[s,\rho^k]=\rho^{-2k}$. How fast does the lower central series shrink?`,
            why: [R`Let $\rho$ have order $${N}=2^{${m - 1}}$. $\gamma_2=\langle\rho^2\rangle$, since $[s,\rho]=\rho^{-2}$.`, R`$[s,\rho^{2k}]=\rho^{-4k}$, so $\gamma_{i+1}=\langle\rho^{2^i}\rangle$ for $i\ge1$.`, R`This is trivial first when $2^i=2^{${m - 1}}$, so $\gamma_{${m}}=1$ and the class is $${m - 1}$.`],
          };
        },
        {
          lv: 2, q: R`Which of these groups are **solvable**?`,
          multi: [[R`Every group of order $2^3\cdot5^2$`, true], [R`Invertible upper triangular $n\times n$ matrices over a field`, true], [R`Every finite $p$-group`, true], [R`$GL_2(\F_5)$`, false], [R`The free group $F_2$`, false], [R`$S_4\times S_3$`, true]],
          hint: R`Look for a simple nonabelian quotient or subgroup in each one.`,
          why: [R`$2^35^2$ has only two primes (Burnside). Upper triangular matrices map onto the abelian diagonal group, and the unitriangular kernel is nilpotent. $p$-groups are nilpotent, and products of solvable groups are solvable.`, R`$GL_2(\F_5)\ge SL_2(\F_5)$, which maps onto $PSL_2(\F_5)\cong A_5$, a nonabelian simple group.`, R`$F_2$ maps onto every $2$-generated group, including $A_5$.`],
        },
        {
          lv: 2, q: R`$G$ is finite and $H<N_G(H)$ for every proper subgroup $H$. Order the steps showing every Sylow subgroup $P$ is normal.`,
          order: [R`Let $N=N_G(P)$. Since $P\trianglelefteq N$, $P$ is the only Sylow $p$-subgroup of $N$.`, R`So $P$ is characteristic in $N$: every automorphism of $N$ preserves $P$.`, R`If $g$ normalizes $N$, conjugation by $g$ is an automorphism of $N$, so $gPg^{-1}=P$. Hence $N_G(N)=N$.`, R`If $N$ were proper, the hypothesis would give $N<N_G(N)$, a contradiction.`, R`So $N=G$, which says $P\trianglelefteq G$.`],
          why: [R`Normal Sylow subgroups are unique, and unique subgroups of their order are characteristic.`, R`Characteristic in $N$ turns "normalizes $N$" into "normalizes $P$", giving the general fact $N_G(N_G(P))=N_G(P)$.`, R`Only then does the normalizer condition apply, and it forces $N_G(P)=G$.`],
        },
        {
          lv: 2, q: R`For which property is this statement **false**: "if $N\trianglelefteq G$ and both $N$ and $G/N$ have it, then $G$ has it"?`,
          mc: [R`Nilpotent`, R`Solvable`, R`Finite`, R`Finitely generated`],
          hint: R`Test each with $C_3\trianglelefteq S_3$.`,
          why: [R`$C_3\trianglelefteq S_3$ and $S_3/C_3\cong C_2$ are abelian, hence nilpotent. But $Z(S_3)=1$, so $S_3$ is not nilpotent.`, R`Solvable: join the two derived series. Finite: $|G|=|N||G/N|$. Finitely generated: generators of $N$ with lifts of generators of $G/N$.`],
        },
        {
          lv: 3, q: R`Let $N\trianglelefteq G$ with $N$ and $G/N$ solvable. Prove $G$ is solvable. Deduce that every finite $p$-group is solvable.`,
          hint: R`Push the derived series of $G$ into $G/N$. For $p$-groups, use the centre and induction.`,
          proof: {
            model: [R`Let $\pi:G\to G/N$. For any surjection, $\pi([A,A])=[\pi(A),\pi(A)]$, so by induction $\pi(G^{(i)})=(G/N)^{(i)}$.`, R`$G/N$ is solvable, so $(G/N)^{(k)}=1$ for some $k$. Hence $G^{(k)}\le N$.`, R`Taking derived subgroups preserves inclusions, so $G^{(k+j)}=(G^{(k)})^{(j)}\le N^{(j)}$ for all $j$.`, R`$N$ is solvable, so $N^{(l)}=1$ for some $l$, and $G^{(k+l)}=1$. So $G$ is solvable.`, R`Let $P$ be a finite $p$-group and induct on $|P|$. $P=1$ is clear. Otherwise $Z(P)\ne1$, so $P/Z(P)$ is a $p$-group of smaller order, solvable by induction. $Z(P)$ is abelian, so solvable. By the first part $P$ is solvable.`],
            rubric: [R`Shows $\pi(G^{(i)})=(G/N)^{(i)}$, or builds a series with abelian quotients by the correspondence theorem`, R`Deduces $G^{(k)}\le N$`, R`Continues down to $1$ using solvability of $N$`, R`For $p$-groups: induction on order with the nontrivial centre`],
          },
        },
      ],
    },

    /* ============================================================ */
    ringsg: {
      guide: {
        ideas: [
          R`Euclidean domain $\Rightarrow$ PID $\Rightarrow$ UFD $\Rightarrow$ integrally closed domain. None of these reverse: $\Z[\frac{1+\sqrt{-19}}2]$, $\Z[x]$ and $\Z[\sqrt{-5}]$ are counterexamples in order.`,
          R`Prime elements of a domain are irreducible. A domain is a UFD if and only if nonzero nonunits factor into irreducibles and every irreducible is prime.`,
          R`**Gauss.** If $R$ is a UFD with fraction field $K$, so is $R[x]$. A primitive nonconstant $f\in R[x]$ is irreducible in $R[x]$ if and only if it is irreducible in $K[x]$.`,
          R`**Eisenstein.** Let $f=\sum a_ix^i\in R[x]$, $R$ a UFD, $p$ prime, $p\nmid a_n$, $p\mid a_i$ for $i<n$, $p^2\nmid a_0$. Then $f$ is irreducible in $K[x]$.`,
          R`**CRT.** If $I_1,\dots,I_n$ satisfy $I_i+I_j=R$ for $i\ne j$, then $R/\bigcap I_i\cong\prod R/I_i$. In a PID every nonzero prime ideal is maximal.`,
        ],
        approach: [
          R`In $\Z[\sqrt d]$ work with the norm $N(a+b\sqrt d)=a^2-db^2$. It is multiplicative, and units are the elements of norm $\pm1$.`,
          R`For irreducibility: rational roots (enough in degree $2,3$), Eisenstein (try $x\to x+1$), reduction mod $p$, then Gauss and direct comparison.`,
          R`To show "not a UFD", find an irreducible that is not prime. To show "not a PID", find a non-principal ideal or a nonzero nonmaximal prime.`,
          R`Identify $R[x]/(f)$ by factoring $f$ and using CRT.`,
        ],
        ex: [{
          q: R`Show $\Z[\sqrt{-5}]$ is not a UFD.`,
          s: [R`$2\cdot3=6=(1+\sqrt{-5})(1-\sqrt{-5})$.`, R`$2$ is irreducible: $N(2)=4$, and a proper factor would have norm $2$, but $a^2+5b^2=2$ has no solution.`, R`$2\mid(1+\sqrt{-5})(1-\sqrt{-5})$ but $2\nmid1\pm\sqrt{-5}$, so $2$ is not prime.`],
          a: R`$2$ is irreducible but not prime, so it is not a UFD.`,
        }],
        traps: [
          R`In a UFD, $\gcd(a,b)=1$ does not give $ra+sb=1$. In $k[x,y]$, $x$ and $y$ are coprime but $(x,y)\ne(1)$.`,
          R`$x^4+1$ is irreducible over $\Q$ but reducible modulo every prime. Failure of the mod $p$ test proves nothing.`,
          R`$2x+2$ is irreducible in $\Q[x]$ but not in $\Z[x]$. Gauss needs primitive polynomials.`,
        ],
        fig: fig.draw(340, 170, [
          P.ellipse(170, 85, 164, 80, { c: 0, w: 1.5 }), P.ellipse(160, 90, 128, 62, { c: 3, w: 1.5 }), P.ellipse(146, 95, 90, 44, { c: 1, w: 1.5 }), P.ellipse(130, 100, 54, 26, { c: 2, w: 1.5 }),
          P.text(130, 93, "Euclidean", { size: 12 }), P.text(130, 108, "ℤ, k[x], ℤ[i]", { size: 11 }), P.text(146, 63, "PID", { size: 12 }), P.text(160, 39, "UFD   ℤ[x], k[x,y]", { size: 12 }), P.text(180, 17, "domains   ℤ[√−5]", { size: 12 }),
        ], "Nested classes of domains"),
        figcap: R`Each class is strictly inside the next.`,
      },
      qs: [
        (r) => {
          const p = r.pick([3, 5, 7, 11]); let b = r.int(0, p - 1), c = r.int(0, p - 1);
          const roots = []; for (let x = 0; x < p; x++) if ((x * x + b * x + c) % p === 0) roots.push(x);
          const D = f.mod(b * b - 4 * c, p), k = D === 0 ? 0 : roots.length === 2 ? 1 : 2;
          let leg = 1; for (let i = 0; i < (p - 1) / 2; i++) leg = (leg * D) % p;
          const opts = [R`A local ring with nonzero nilpotents`, R`$\F_{${p}}\times\F_{${p}}$`, R`The field $\F_{${p * p}}$`];
          return {
            q: R`What is the ring $\F_{${p}}[x]/(${f.poly([1, b, c])})$?`, mc: [opts[k], ...opts.filter((_, i) => i !== k), R`$\Z/${p * p}$`], v: k === (D === 0 ? 0 : leg === 1 ? 1 : 2),
            hint: R`Factor the quadratic mod $${p}$ using its discriminant $b^2-4c$.`,
            why: [R`The discriminant is $${b * b - 4 * c}\equiv${D}\pmod{${p}}$.`, k === 0 ? R`It vanishes, so the quadratic is $(x-${roots[0]})^2$ and $x-${roots[0]}$ is a nonzero nilpotent in the quotient.` : k === 1 ? R`It is a nonzero square, so there are distinct roots $${roots.join(", ")}$. The factors are coprime.` : R`It is not a square mod $${p}$, so there are no roots and the quadratic is irreducible.`, k === 0 ? R`The quotient is $\F_{${p}}[t]/(t^2)$, which is local. It isn't $\Z/${p * p}$, because $${p}=0$ in it.` : k === 1 ? R`CRT gives $\F_{${p}}[x]/(x-${roots[0]})\times\F_{${p}}[x]/(x-${roots[1]})\cong\F_{${p}}\times\F_{${p}}$.` : R`The quotient is a field with $${p}^2$ elements, $\F_{${p * p}}$.`],
          };
        },
        (r) => {
          let n; do { n = r.int(12, 360); } while (f.factor(n).length < 2 || f.factor(n).every((x) => x[1] === 1));
          const F = f.factor(n), idem = 2 ** F.length, nil = n / F.reduce((a, x) => a * x[0], 1);
          let i = 0, m = 0; for (let x = 0; x < n; x++) { if ((x * x) % n === x) i++; let y = x; for (let k = 0; k < 9; k++) y = (y * y) % n; if (y === 0) m++; }
          return {
            q: R`Let $R=\Z/${n}$. How many idempotents ($e^2=e$) and how many nilpotent elements does $R$ have?`, a: [idem, nil], labels: [R`\text{idempotents}`, R`\text{nilpotents}`], v: [i, m],
            hint: R`$${n}=${facTex(n)}$. Split $R$ by the Chinese remainder theorem.`,
            why: [R`$R\cong${F.map(([p, e]) => R`\Z/${p ** e}`).join(R`\times`)}$.`, R`Each factor is local, so its only idempotents are $0$ and $1$: $2^{${F.length}}=${idem}$ in all.`, R`$x$ is nilpotent if and only if every prime divisor of $${n}$ divides $x$, that is, $x$ is a multiple of $${n / nil}$. That gives $${n}/${n / nil}=${nil}$.`],
          };
        },
        (r) => {
          const F = r.sample([[2, r.int(1, 2)], [5, r.int(1, 3)], [13, r.int(1, 2)], [17, 1], [3, 2], [7, r.int(1, 2)], [29, 1]], r.int(2, 3)).sort((a, b) => a[0] - b[0]), n = F.reduce((a, x) => a * x[0] ** x[1], 1);
          const c = ([p, e]) => (p === 2 ? 1 : p % 4 === 1 ? e + 1 : e % 2 ? 0 : 1), a = F.reduce((s, x) => s * c(x), 1);
          let k = 0; for (let x = 1; x * x <= n; x++) { const y = n - x * x; if (isSq(y)) k++; }
          return {
            lv: 2, q: R`How many ideals of $\Z[i]$ have index $${n}=${facTex(n)}$?`, a, v: k,
            hint: R`$\Z[i]$ is a PID and $(\alpha)$ has index $N(\alpha)$. Use how $2$, $p\equiv1$ and $p\equiv3\pmod 4$ factor.`,
            why: [R`$2=-i(1+i)^2$; $p\equiv1\pmod4$ gives two primes of norm $p$; $p\equiv3\pmod 4$ stays prime, with norm $p^2$.`, ...F.map(([p, e]) => (p === 2 ? R`Norm $2^{${e}}$: only $(1+i)^{${e}}$, so $1$ ideal.` : p % 4 === 1 ? R`Norm $${p}^{${e}}$: $\pi^j\bar\pi^{${e}-j}$ with $0\le j\le${e}$, so $${e + 1}$ ideals.` : e % 2 ? R`Norm $${p}^{${e}}$: odd exponent at a prime of norm $${p * p}$, so $0$ ideals.` : R`Norm $${p}^{${e}}$: only $(${p})^{${e / 2}}$, so $1$ ideal.`)), R`Multiply: $${F.map(c).join(R`\cdot`)}=${a}$.`],
          };
        },
        (r) => {
          const cm = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], N = (x) => x[0] * x[0] + x[1] * x[1];
          let g, a, b; do { g = [r.int(1, 3), r.int(1, 3)]; a = cm(g, [r.int(1, 4), r.nz(-3, 3)]); b = cm(g, [r.nz(-4, 4), r.int(1, 3)]); } while (a[1] === 0 || b[1] === 0 || a[0] === 0 || b[0] === 0);
          const st = []; let x = a, y = b; if (N(x) < N(y)) [x, y] = [y, x];
          const z = (u) => (u[0] === 0 ? f.co(u[1]) + "i" : u[0] + (u[1] ? f.sg(u[1]).replace(/(\D)1$/, "$1") + "i" : "")) || "0";
          while (N(y)) { const q = cm(x, [y[0], -y[1]]).map((t) => Math.round(t / N(y))), qy = cm(q, y), m = [x[0] - qy[0], x[1] - qy[1]]; st.push(R`$${z(x)}=(${q[1] === 0 ? q[0] : z(q)})(${z(y)})+(${N(m) ? (m[1] === 0 ? m[0] : z(m)) : 0})$`); x = y; y = m; }
          const rows = [a, [-a[1], a[0]], b, [-b[1], b[0]]]; let gg = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const d = rows[i][0] * rows[j][1] - rows[i][1] * rows[j][0]; gg = d === 0 ? gg : gg === 0 ? Math.abs(d) : f.gcd(gg, d); }
          return {
            lv: 2, q: R`In $\Z[i]$ let $I=(${z(a)},\ ${z(b)})$. What is $|\Z[i]/I|$?`, a: N(x), v: gg, hint: R`Run the Euclidean algorithm, rounding quotients to the nearest Gaussian integer. The index of $(\delta)$ is $N(\delta)$.`,
            why: [...st.slice(0, 4), R`The last nonzero remainder is $\delta=${x[1] === 0 ? x[0] : z(x)}$, so $I=(\delta)$ and $|\Z[i]/I|=N(\delta)=${N(x)}$.`],
          };
        },
        {
          lv: 2, q: R`Which polynomials are irreducible over $\Q$?`,
          multi: [[R`$x^4+1$`, true], [R`$x^4+4$`, false], [R`$x^5-6x+3$`, true], [R`$x^4+x^3+x^2+x+1$`, true], [R`$x^3-3x-2$`, false], [R`$x^4-10x^2+1$`, true]],
          hint: R`Try $x\mapsto x+1$ for the first and fourth. Try $a^2-b^2$ for the second.`,
          why: [R`$(x+1)^4+1$ is Eisenstein at $2$, $x^5-6x+3$ is Eisenstein at $3$, and $\Phi_5(x+1)$ is Eisenstein at $5$.`, R`$x^4+4=(x^2+2)^2-(2x)^2=(x^2-2x+2)(x^2+2x+2)$. And $x=-1$ is a root of $x^3-3x-2$.`, R`$x^4-10x^2+1$ is the minimal polynomial of $\sqrt2+\sqrt3$, which has degree $4$.`],
        },
        {
          q: R`Which of these rings are UFDs but **not** PIDs?`, lv: 2,
          multi: [[R`$\Z[x]$`, true], [R`$k[x,y]$, $k$ a field`, true], [R`$k[x_1,x_2,x_3,\dots]$, infinitely many variables`, true], [R`$\Z[\sqrt{-5}]$`, false], [R`$k[[x]]$`, false], [R`$k[x,y]/(y^2-x^3)$`, false]],
          hint: R`Check for a nonprincipal ideal, and separately for irreducibles that aren't prime.`,
          why: [R`Gauss makes polynomial rings over UFDs into UFDs. In infinitely many variables each polynomial involves only finitely many, so factorization still works. $(2,x)$, $(x,y)$ and $(x_1,x_2)$ aren't principal.`, R`$\Z[\sqrt{-5}]$ fails unique factorization at $6$. $k[[x]]$ is a PID.`, R`$k[x,y]/(y^2-x^3)\cong k[t^2,t^3]$ isn't integrally closed ($t$ is missing), so it isn't a UFD.`],
        },
        {
          lv: 2, q: R`Claim: every ideal of $k[x,y]$ generated by two coprime elements is the whole ring. Where does this first fail?`,
          mc: [R`$k[x,y]$ is a UFD, so greatest common divisors exist.`, R`If $a,b$ are coprime, $\gcd(a,b)=1$.`, R`So there are $r,s$ with $ra+sb=1$.`, R`Hence $(a,b)=(1)$.`], keep: true, ans: 2,
          hint: R`Test it with $a=x$, $b=y$.`,
          why: [R`Gcds exist in any UFD, so steps 1 and 2 are fine.`, R`Writing the gcd as a combination (Bezout) needs the ideal $(a,b)$ to be principal. With $a=x$, $b=y$, every $rx+sy$ vanishes at the origin, so it is never $1$.`, R`A UFD in which Bezout holds for every pair is a PID.`],
        },
        {
          lv: 2, q: R`Let $R$ be a PID. Order the steps showing that an irreducible $p$ is prime.`,
          order: [R`Suppose $p\mid ab$ and $p\nmid a$. We must show $p\mid b$.`, R`The ideal $(p,a)$ is principal, say $(p,a)=(d)$.`, R`$d\mid p$ and $p$ is irreducible, so $d$ is a unit or an associate of $p$.`, R`$d$ is not an associate of $p$, since $d\mid a$ and $p\nmid a$. So $(p,a)=(1)$.`, R`Write $1=rp+sa$ and multiply by $b$: $b=rpb+s(ab)$.`, R`Both terms are divisible by $p$, so $p\mid b$.`],
          why: [R`The PID hypothesis is used once, to produce the generator $d$.`, R`Irreducibility leaves two choices for $d$, and $p\nmid a$ rules out one, so $1\in(p,a)$.`, R`Multiplying $1=rp+sa$ by $b$ exposes the factor $ab$, which $p$ divides.`],
        },
        {
          lv: 3, q: R`Let $R$ be a commutative ring with $1$ such that $R[x]$ is a PID. Prove that $R$ is a field.`,
          hint: R`Look at the ideal $(x)$, or at $(a,x)$ for a nonzero $a\in R$.`,
          proof: {
            model: [R`$R\subset R[x]$ and $R[x]$ is a domain, so $R$ is a nonzero domain. Let $0\ne a\in R$. We show $a$ is a unit.`, R`The ideal $(a,x)$ of $R[x]$ is principal, say $(a,x)=(g)$.`, R`$g\mid a$ and $a\neq0$ is a constant. Degrees add in $R[x]$ because $R$ is a domain, so $g$ is a nonzero constant $g=c\in R$.`, R`$c\mid x$, so $x=c\,h$ with $h\in R[x]$. Comparing coefficients of $x$ gives $1=c\,h_1$ with $h_1\in R$, so $c$ is a unit and $(a,x)=(1)$.`, R`Write $1=a\,u(x)+x\,v(x)$ and set $x=0$: $1=a\,u(0)$. So $a$ is a unit in $R$, and $R$ is a field.`],
            rubric: [R`Notes $R$ is a domain, so degrees are additive`, R`Uses that $(a,x)$ is principal and shows the generator is a constant`, R`Shows the generator is a unit by comparing the coefficient of $x$`, R`Sets $x=0$ in $1=au+xv$ to invert $a$. (Alternative: $(x)$ is a nonzero prime in a PID, so maximal, and $R\cong R[x]/(x)$.)`],
          },
        },
      ],
    },

    /* ============================================================ */
    modules: {
      guide: {
        ideas: [
          R`**Structure theorem.** A finitely generated module over a PID $R$ is $R^r\oplus R/(d_1)\oplus\dots\oplus R/(d_k)$ with $d_1\mid d_2\mid\dots\mid d_k$ nonzero nonunits. $r$ and the ideals $(d_i)$ are unique.`,
          R`Equivalently $M\cong R^r\oplus\bigoplus R/(p_i^{e_i})$ (elementary divisors). Convert between the two with CRT.`,
          R`**Smith form.** If $A$ is a relation matrix, $d_1\cdots d_i=D_i$, the gcd of all $i\times i$ minors.`,
          R`A linear map $T$ on $V=k^n$ makes $V$ a torsion $k[x]$-module with relation matrix $xI-T$. Then $d_k$ is the **minimal polynomial** and $\prod d_i$ the **characteristic polynomial**.`,
          R`Invariant factors give the **rational form**. If the characteristic polynomial splits, elementary divisors $(x-\lambda)^e$ are the **Jordan blocks** $J_e(\lambda)$.`,
        ],
        approach: [
          R`Abelian group from generators and relations: write the integer matrix, then take gcds of minors or row and column reduce.`,
          R`Invariant factors from prime powers: for each prime sort the exponents. The largest of each go in $d_k$, the next in $d_{k-1}$, and so on.`,
          R`Jordan form: $\dim\ker(A-\lambda)^j-\dim\ker(A-\lambda)^{j-1}$ is the number of blocks at $\lambda$ of size at least $j$.`,
          R`Counting similarity classes: choose a partition of each multiplicity, subject to what is known about the minimal polynomial (largest part).`,
        ],
        ex: [{
          q: R`Let $M=\Z^2/\langle(2,4),(6,6)\rangle$. Find its invariant factors.`,
          s: [R`Relation matrix $\begin{pmatrix}2&4\\6&6\end{pmatrix}$.`, R`$D_1=\gcd(2,4,6,6)=2$ and $D_2=|12-24|=12$.`, R`$d_1=2$ and $d_2=D_2/D_1=6$.`],
          a: R`$M\cong\Z/2\oplus\Z/6$`,
        }, {
          q: R`$A$ has characteristic polynomial $(x-1)^4$ and $\rank(A-I)=2$, $(A-I)^2=0$. Find its Jordan form.`,
          s: [R`Number of blocks: $\dim\ker(A-I)=4-2=2$.`, R`$(A-I)^2=0$ means all blocks have size at most $2$.`],
          a: R`$J_2(1)\oplus J_2(1)$`,
        }],
        traps: [
          R`Finitely generated is needed. $\Q$ is a torsion-free $\Z$-module that isn't free.`,
          R`Equal characteristic and minimal polynomials don't give similarity once $n\ge4$: compare $J_2\oplus J_2$ with $J_2\oplus J_1\oplus J_1$.`,
          R`$\Z/2\oplus\Z/3$ is not a list of invariant factors, since $2\nmid3$. It is $\Z/6$.`,
        ],
      },
      qs: [
        (r) => {
          const d1 = r.pick([1, 2, 3, 4, 5]), d2 = d1 * r.int(2, 8), D = [[d1, 0], [0, d2]]; let A;
          do { const U = f.mmul([[1, r.nz(-2, 2)], [0, 1]], [[1, 0], [r.nz(-2, 2), 1]]), V = f.mmul([[1, 0], [r.nz(-2, 2), 1]], [[1, r.nz(-2, 2)], [0, 1]]); A = f.mmul(f.mmul(U, D), V); } while (A.flat().some((x) => Math.abs(x) > 99));
          const g = A.flat().reduce((a, b) => (b === 0 ? a : a === 0 ? Math.abs(b) : f.gcd(a, b)), 0);
          return {
            q: R`$M=\Z^2/L$, where $L$ is spanned by the rows of $${f.mat(A)}$. Write $M\cong\Z/d_1\oplus\Z/d_2$ with $d_1\mid d_2$ (allow $d_1=1$).`, a: [d1, d2], labels: ["d_1", "d_2"], v: [g, Math.abs(f.det(A)) / g],
            hint: R`$d_1$ is the gcd of the entries and $d_1d_2=|\det|$.`,
            why: [R`The gcd of the entries $${A.flat().join(",\\ ")}$ is $d_1=${d1}$.`, R`$|\det|=${d1 * d2}=d_1d_2$.`, R`So $d_2=${d1 * d2}/${d1}=${d2}$, and $M\cong${d1 > 1 ? R`\Z/${d1}\oplus` : ""}\Z/${d2}$.`],
          };
        },
        (r) => {
          const n = r.pick([16, 24, 32, 36, 48, 64, 72, 96, 100, 108, 128, 144, 200, 216, 288, 400, 432, 500, 576, 900]), F = f.factor(n), c = F.map((x) => parts(x[1]).length), a = c.reduce((x, y) => x * y, 1);
          const chain = (m, d) => { let s = m === 1 ? 1 : 0; for (let e = 2; e <= m; e++) if (m % e === 0 && e % d === 0) s += chain2(m / e, e); return s; }, chain2 = (m, e) => (m === 1 ? 1 : divs(m).filter((x) => x > 1 && x % e === 0).reduce((s, x) => s + chain2(m / x, x), 0));
          return {
            q: R`How many abelian groups of order $${n}=${facTex(n)}$ are there up to isomorphism?`, a, v: chain(n, 1), hint: R`For each prime power $p^e$ choose a partition of $e$.`,
            why: [R`Split into Sylow subgroups. An abelian group of order $p^e$ corresponds to a partition of $e$.`, R`${F.map((x, i) => R`$e=${x[1]}$ for $p=${x[0]}$: $${c[i]}$ partition${c[i] > 1 ? "s" : ""}`).join("; ")}.`, R`Multiply: $${c.join(R`\cdot`)}=${a}$.`],
          };
        },
        (r) => {
          let L; do { L = Array.from({ length: 3 }, () => r.pick([4, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36])); } while (new Set(L).size < 3 || L.reduce((a, b) => f.gcd(a, b)) === 1);
          const ps = [2, 3, 5], ex = (n, p) => { let e = 0; while (n % p === 0) { n /= p; e++; } return e; }, d = [1, 1, 1];
          ps.forEach((p) => L.map((n) => ex(n, p)).sort((a, b) => a - b).forEach((e, i) => { d[i] *= p ** e; }));
          const D1 = L.reduce((a, b) => f.gcd(a, b)), D2 = f.gcd(f.gcd(L[0] * L[1], L[0] * L[2]), L[1] * L[2]), D3 = L[0] * L[1] * L[2];
          return {
            q: R`Find the invariant factors $d_1\mid d_2\mid d_3$ of $\Z/${L[0]}\oplus\Z/${L[1]}\oplus\Z/${L[2]}$.`, a: d, labels: ["d_1", "d_2", "d_3"], v: [D1, D2 / D1, D3 / D2],
            hint: R`For each prime, sort the three exponents. The largest go to $d_3$.`,
            why: [R`Prime factorizations: $${L.map((n) => n + "=" + facTex(n)).join(",\\ ")}$.`, ...ps.filter((p) => L.some((n) => n % p === 0)).map((p) => R`Powers of $${p}$, sorted: $${L.map((n) => p ** ex(n, p)).sort((a, b) => a - b).join(",\\ ")}$.`), R`Multiply columnwise: $d_1=${d[0]}$, $d_2=${d[1]}$, $d_3=${d[2]}$.`],
          };
        },
        (r) => {
          const la = r.nz(-4, 4), n = r.int(5, 8), p = r.pick(parts(n).filter((x) => x.length > 1 && x[0] > 1 && x[0] < 5)), ker = []; for (let j = 1; j <= p[0] + 1; j++) ker.push(p.reduce((s, x) => s + Math.min(x, j), 0));
          const cnt = [1, 2, 3].map((j) => p.filter((x) => x === j).length), at = (j) => (j <= 0 ? 0 : ker[Math.min(j, ker.length) - 1]);
          return {
            lv: 2, q: R`$A$ is $${n}\times${n}$ with only eigenvalue $${la}$, and $N=A${f.sg(-la)}I$ has $\dim\ker N^j=${ker.join(",")}$ for $j=1,\dots,${ker.length}$. How many Jordan blocks have size exactly $1$, $2$ and $3$?`,
            a: cnt, labels: [R`\text{size }1`, R`\text{size }2`, R`\text{size }3`], v: [1, 2, 3].map((j) => 2 * at(j) - at(j - 1) - at(j + 1)),
            hint: R`$\dim\ker N^j-\dim\ker N^{j-1}$ counts blocks of size at least $j$.`,
            why: [R`Blocks of size $\ge j$, from successive differences: $${ker.map((k, i) => k - (i ? ker[i - 1] : 0)).join(",\\ ")}$ for $j=1,2,\dots$`, R`Blocks of size exactly $j$ come from subtracting neighbours in that list.`, R`So there are $${cnt[0]}$, $${cnt[1]}$, $${cnt[2]}$ of sizes $1,2,3$. The full list of block sizes is $${p.join(",")}$.`],
          };
        },
        (r) => {
          let a, b, A, B; a = r.int(3, 5); b = r.int(2, 4); A = r.int(2, a - 1); B = r.int(1, b); let x = r.nz(-3, 3), y; do { y = r.nz(-3, 3); } while (y === x);
          const pa = parts(a).filter((q) => q[0] === A), pb = parts(b).filter((q) => q[0] === B), lin = (c) => "(" + f.poly([1, -c]) + ")", pw = (c, e) => lin(c) + (e > 1 ? "^{" + e + "}" : "");
          const cnt = (n, k) => { let s = 0; const go = (m, mx) => { if (m === 0) { s++; return; } for (let i = 1; i <= Math.min(m, mx); i++) go(m - i, i); }; go(n - k, k); return s; };
          return {
            lv: 2, q: R`How many similarity classes of $${a + b}\times${a + b}$ complex matrices have characteristic polynomial $${pw(x, a)}${pw(y, b)}$ and minimal polynomial $${pw(x, A)}${pw(y, B)}$?`, a: pa.length * pb.length, v: cnt(a, A) * cnt(b, B),
            hint: R`For each eigenvalue, count partitions of its multiplicity whose largest part is the exponent in the minimal polynomial.`,
            why: [R`Eigenvalue $${x}$: block sizes are partitions of $${a}$ with largest part $${A}$: $${pa.map((q) => "(" + q.join(",") + ")").join(",\\ ")}$.`, R`Eigenvalue $${y}$: partitions of $${b}$ with largest part $${B}$: $${pb.map((q) => "(" + q.join(",") + ")").join(",\\ ")}$.`, R`The choices are independent: $${pa.length}\cdot${pb.length}=${pa.length * pb.length}$.`],
          };
        },
        (r) => {
          const q = r.pick([2, 3, 4, 5, 7, 8, 9, 11, 13]);
          let cp = 0; for (let t = 0; t < q; t++) for (let d = 1; d < q; d++) cp++;
          return {
            lv: 2, q: R`How many conjugacy classes does $GL_2(\F_{${q}})$ have?`, a: q * q - 1, v: cp + (q - 1),
            hint: R`Use rational canonical form: either one invariant factor of degree $2$, or two equal ones of degree $1$.`,
            why: [R`Invariant factors $d_1\mid d_2$ have degrees adding to $2$. One option is a single $d=x^2-tx+\delta$ with $\delta\ne0$: $${q}\cdot${q - 1}=${q * (q - 1)}$ classes.`, R`The other is $d_1=d_2=x-a$ with $a\ne0$, the scalar matrices: $${q - 1}$ classes.`, R`Total: $${q * (q - 1)}+${q - 1}=${q * q - 1}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`Every submodule of a free module over a PID is free`, true], [R`A finitely generated torsion-free module over a PID is free`, true], [R`Two $3\times3$ matrices over a field with equal characteristic and equal minimal polynomials are similar`, true], [R`A torsion-free module over a PID is free`, false], [R`A finitely generated torsion-free module over $k[x,y]$ is free`, false]],
          hint: R`For the false ones, test $\Q$ over $\Z$ and the ideal $(x,y)$.`,
          why: [R`The first holds for any rank. The second is the structure theorem with no torsion part.`, R`For $3\times3$: the minimal polynomial has degree $3$, $2$ or $1$. Knowing it and the product of the invariant factors determines all of them.`, R`$\Q$ is torsion-free but not free over $\Z$. $(x,y)\subset k[x,y]$ is torsion-free of rank $1$ but not principal, so not free.`],
        },
        (r) => {
          const Fs = r.pick([[[2, 2, 1], "x", "x-1"], [[3, 1], "x+1", null], [[2, 1], "x-2", "x"], [[2, 2], "x", "x+3"], [[3, 2, 1], "x-1", "x"], [[3, 1, 1], "x+2", "x-2"], [[2, 1, 1], "x", "x-5"]]), p = Fs[0], mu = p[0] + (Fs[2] ? 2 : 0), n = p.reduce((a, b) => a + b, 0) + (Fs[2] ? 2 : 0);
          const g = (s, e) => (s === "x" ? "x" : "(" + s + ")") + (e > 1 ? "^{" + e + "}" : "");
          return {
            lv: 3, q: R`The $k[x]$-module of a matrix $T$ is $${p.map((e) => R`\frac{k[x]}{(${g(Fs[1], e)})}`).join(R`\oplus`)}${Fs[2] ? R`\oplus\frac{k[x]}{(${g(Fs[2], 2)})}` : ""}$, where $\ch k=0$. Find the size of $T$, the degree of its minimal polynomial, and the number of invariant factors.`,
            a: [n, mu, p.length], labels: ["n", R`\deg m_T`, R`\#d_i`], v: [p.reduce((a, b) => a + b, Fs[2] ? 2 : 0), Math.max(...p) + (Fs[2] ? 2 : 0), Math.max(p.length, Fs[2] ? 1 : 0)],
            hint: R`The size is the dimension of the module. The minimal polynomial is the lcm of the listed polynomials.`,
            why: [R`$\dim_k k[x]/(g)=\deg g$, so $n=${p.join("+")}${Fs[2] ? "+2" : ""}=${n}$.`, R`The minimal polynomial is the lcm of the annihilators: $${g(Fs[1], p[0])}${Fs[2] ? g(Fs[2], 2) : ""}$, of degree $${mu}$.`, R`The number of invariant factors is the largest number of elementary divisors belonging to one prime. Here $${g(Fs[1], 1)}$ has $${p.length}$, so there are $${p.length}$.`],
          };
        },
        {
          lv: 3, q: R`Let $k$ be any field and $A\in M_n(k)$. Prove that $A$ is similar to its transpose $A^{T}$ over $k$.`,
          hint: R`Similarity is decided by the invariant factors of $xI-A$. How do they change under transpose?`,
          proof: {
            model: [R`$A$ and $B$ are similar over $k$ if and only if the $k[x]$-modules they define on $k^n$ are isomorphic. This module is $\coker(xI-A)$, so it is determined by the Smith form of $xI-A$ over the PID $k[x]$.`, R`The invariant factors $d_i$ are given by $d_1\cdots d_i=D_i$, where $D_i$ is the monic gcd of the $i\times i$ minors of $xI-A$.`, R`$xI-A^T=(xI-A)^T$. The $i\times i$ minors of a transpose are the same polynomials, since $\det S=\det S^T$ for each square submatrix $S$. So $D_i$ is the same for $A$ and $A^T$.`, R`Therefore $A$ and $A^T$ have the same invariant factors, so their modules are isomorphic, so they are similar over $k$.`],
            rubric: [R`Translates similarity into isomorphism of $k[x]$-modules (or equality of invariant factors)`, R`Uses that invariant factors come from gcds of minors, or that $P(xI-A)Q=D$ transposes to $Q^T(xI-A)^TP^T=D$`, R`Observes minors are unchanged by transpose`, R`Works over the given field $k$, without assuming eigenvalues lie in $k$`],
          },
        },
      ],
    },

    /* ============================================================ */
    tensor: {
      guide: {
        ideas: [
          R`$R$ is commutative. $M\otimes_RN$ represents bilinear maps: $\Hom(M\otimes N,P)\cong\operatorname{Bil}(M\times N,P)\cong\Hom(M,\Hom(N,P))$.`,
          R`$-\otimes N$ is right exact and commutes with direct sums. $\Hom(M,-)$ is left exact, and $\Hom(-,N)$ turns $A\to B\to C\to0$ into $0\to\Hom(C,N)\to\Hom(B,N)\to\Hom(A,N)$.`,
          R`$R/I\otimes M\cong M/IM$, $\;R/I\otimes R/J\cong R/(I+J)$, $\;S^{-1}R\otimes M\cong S^{-1}M$, $\;S\otimes_RR[x]/(f)\cong S[x]/(f)$.`,
          R`**Projective** = summand of a free module. **Flat**: $-\otimes M$ exact. **Injective**: $\Hom(-,M)$ exact. Free $\Rightarrow$ projective $\Rightarrow$ flat $\Rightarrow$ (over a domain) torsion-free.`,
          R`Over a PID: projective = free, flat = torsion-free, injective = divisible. A finitely presented flat module over any ring is projective.`,
        ],
        approach: [
          R`To compute a tensor product, use a presentation of one factor: $-\otimes N$ preserves cokernels.`,
          R`To show $M\otimes N\ne0$ or $x\otimes y\neq0$, build a bilinear map out that is nonzero there. Never argue from the symbols alone.`,
          R`To show $M\otimes N=0$, move scalars across, as in $x\otimes y=n\frac xn\otimes y=\frac xn\otimes ny$.`,
          R`To test exactness, apply the functor to $0\to R\xrightarrow{a}R\to R/a\to0$ first.`,
        ],
        ex: [{
          q: R`Compute $\Q/\Z\otimes_\Z\Q/\Z$ and $\C\otimes_\R\C$.`,
          s: [R`In $\Q/\Z$ each $y$ has $ny=0$ for some $n$, and each $x=nx'$. So $x\otimes y=x'\otimes ny=0$.`, R`$\C\otimes_\R\C\cong\C[x]/(x^2+1)$, as $\C=\R[x]/(x^2+1)$.`, R`$x^2+1=(x-i)(x+i)$ over $\C$, so CRT applies.`],
          a: R`$0$ and $\C\times\C$`,
        }],
        traps: [
          R`An element of $M\otimes N$ is a **sum** of simple tensors. A map defined on simple tensors must be checked to be bilinear.`,
          R`$A\subset B$ does not give $A\otimes N\subset B\otimes N$. The map $2\Z\otimes\Z/2\to\Z\otimes\Z/2$ is zero although both sides are $\Z/2$.`,
          R`The base ring matters: $\C\otimes_\C\C=\C$ but $\C\otimes_\R\C$ has real dimension $4$.`,
        ],
        fig: fig.cd([["M×N", "M⊗N"], ["", "P"]], [[0, 0, 0, 1, "⊗"], [0, 0, 1, 1, "bilinear", { off: -14, c: 2 }], [0, 1, 1, 1, "∃! linear", { dash: true, off: 26 }]], { cw: 130, alt: "Universal property of the tensor product" }),
        figcap: R`Every bilinear map factors uniquely through $M\otimes N$.`,
      },
      qs: [
        (r) => {
          const [a, b, c, d] = Array.from({ length: 4 }, () => r.pick([4, 6, 8, 9, 10, 12, 15, 18, 20, 24])), g = [[a, c], [a, d], [b, c], [b, d]].map(([x, y]) => f.gcd(x, y)), A = g.reduce((x, y) => x * y, 1);
          const tor = (x, y) => { let k = 0; for (let t = 0; t < x * y; t++) if ((t * x) % (x * y) === 0 && (t * y) % (x * y) === 0) k++; return k; };
          return {
            q: R`What is the order of $(\Z/${a}\oplus\Z/${b})\otimes_\Z(\Z/${c}\oplus\Z/${d})$?`, a: A, v: tor(a, c) * tor(a, d) * tor(b, c) * tor(b, d),
            hint: R`Tensor distributes over $\oplus$, and $\Z/m\otimes\Z/n\cong\Z/\gcd(m,n)$.`,
            why: [R`$\Z/m\otimes\Z/n\cong\Z/(m,n)=\Z/\gcd(m,n)$.`, R`The four pieces have orders $\gcd(${a},${c})=${g[0]}$, $\gcd(${a},${d})=${g[1]}$, $\gcd(${b},${c})=${g[2]}$, $\gcd(${b},${d})=${g[3]}$.`, R`Multiply: $${g.join(R`\cdot`)}=${A}$.`],
          };
        },
        (r) => {
          const n = r.int(4, 30), m = r.int(4, 30), g = f.gcd(m, n); let k = 0; for (let x = 0; x < m; x++) if ((n * x) % m === 0) k++;
          return {
            q: R`Tensor $0\to\Z\xrightarrow{${n}}\Z\to\Z/${n}\to0$ with $\Z/${m}$. How many elements are in the kernel of the resulting map $\Z/${m}\to\Z/${m}$?`, a: g, v: k,
            fig: fig.cd([["ℤ/" + m, "ℤ/" + m, "ℤ/" + n + "⊗ℤ/" + m, "0"]], [[0, 0, 0, 1, "" + n], [0, 1, 0, 2, ""], [0, 2, 0, 3, ""]], { cw: 100 }),
            hint: R`Solve $${n}x\equiv0\pmod{${m}}$.`,
            why: [R`The map is multiplication by $${n}$ on $\Z/${m}$.`, R`$${n}x\equiv0\pmod{${m}}$ exactly when $x$ is a multiple of $${m}/\gcd(${n},${m})=${m / g}$.`, R`That gives $${g}$ elements. ${g > 1 ? R`So injectivity is lost: $\Z/${m}$ isn't flat. This kernel is $\Tor_1(\Z/${n},\Z/${m})$.` : R`Here injectivity survives because $${n}$ is invertible mod $${m}$. Equivalently $\Tor_1(\Z/${n},\Z/${m})=0$.`}`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), m = r.int(2, 12), n = r.int(2, 12), g = f.gcd(m, n), l = f.lcm(m, n);
          const seen = new Set(); let c = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { if (seen.has(i + "," + j)) continue; c++; let x = i, y = j; do { seen.add(x + "," + y); x = (x + 1) % m; y = (y + 1) % n; } while (x !== i || y !== j); }
          return {
            lv: 2, q: R`$\F_{${p}^{${m}}}\otimes_{\F_{${p}}}\F_{${p}^{${n}}}$ is a product of $s$ copies of $\F_{${p}^{t}}$. Find $s$ and $t$.`, a: [g, l], labels: ["s", "t"], v: [c, (m * n) / c],
            hint: R`Write the first field as $\F_{${p}}[x]/(f)$ with $\deg f=${m}$ and factor $f$ over the second.`,
            why: [R`$\F_{${p}^{${m}}}=\F_{${p}}[x]/(f)$ with $f$ irreducible of degree $${m}$, so the tensor product is $\F_{${p}^{${n}}}[x]/(f)$.`, R`Over $\F_{${p}^{${n}}}$ the roots of $f$ generate $\F_{${p}^{\operatorname{lcm}(${m},${n})}}=\F_{${p}^{${l}}}$, so every factor of $f$ has degree $${l}/${n}=${l / n}$.`, R`$f$ is separable, so CRT gives $${m}/${l / n}=${g}$ factors, each $\F_{${p}^{${l}}}$. Check: $${g}\cdot${l}=${m}\cdot${n}$.`],
          };
        },
        (r) => {
          const A = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => r.int(-3, 3))), A2 = f.mmul(A, A), t = A[0][0] + A[1][1] + A[2][2], t2 = A2[0][0] + A2[1][1] + A2[2][2], sym = r.bool();
          const min = (i, j, s) => A[i][i] * A[j][j] + s * A[i][j] * A[j][i];
          const a = sym ? (t * t + t2) / 2 : (t * t - t2) / 2;
          return {
            lv: 2, q: R`$T:\C^3\to\C^3$ has $\tr T=${t}$ and $\tr T^2=${t2}$. What is the trace of the map induced by $T$ on $${sym ? R`\operatorname{Sym}^2` : R`\Lambda^2`}\C^3$?`, a, v: min(0, 1, sym ? 1 : -1) + min(0, 2, sym ? 1 : -1) + min(1, 2, sym ? 1 : -1) + (sym ? A[0][0] ** 2 + A[1][1] ** 2 + A[2][2] ** 2 : 0),
            hint: R`Use eigenvalues: $\sum\lambda_i=${t}$ and $\sum\lambda_i^2=${t2}$.`,
            why: [R`The eigenvalues on $${sym ? R`\operatorname{Sym}^2` : R`\Lambda^2`}$ are $\lambda_i\lambda_j$ with $i${sym ? R`\le ` : "<"}j$.`, R`$(\sum\lambda_i)^2=\sum\lambda_i^2+2\sum_{i<j}\lambda_i\lambda_j$, so the trace is $\frac12\left((\tr T)^2${sym ? "+" : "-"}\tr T^2\right)$.`, R`$\frac12(${t * t}${sym ? f.sg(t2) : f.sg(-t2)})=${a}$.`],
          };
        },
        {
          lv: 2, q: R`Which of these are true?`,
          multi: [[R`$\Q\otimes_\Z\Q\cong\Q$`, true], [R`$\Q/\Z\otimes_\Z\Q=0$`, true], [R`$\C\otimes_\R\C$ is a field`, false], [R`$\Z[i]\otimes_\Z\R\cong\C$`, true], [R`$\left(\prod_{n\ge1}\Z/2^n\right)\otimes_\Z\Q=0$`, false], [R`$k[x]\otimes_kk[y]\cong k[x,y]$`, true]],
          hint: R`$-\otimes\Q$ kills exactly the torsion elements. Does that product have an element of infinite order?`,
          why: [R`$\Q\otimes M=M_{(0)}$ is localization, so $\Q\otimes\Q=\Q$ and torsion groups such as $\Q/\Z$ die.`, R`$(1,1,1,\dots)\in\prod\Z/2^n$ has infinite order, so it survives in the localization. Tensor doesn't commute with infinite products.`, R`$\C\otimes_\R\C\cong\C\times\C$. $\Z[i]\otimes\R=\R[x]/(x^2+1)=\C$.`],
        },
        {
          lv: 2, q: R`Which $\Z$-modules are **flat**?`,
          multi: [[R`$\Q$`, true], [R`$\Z[\frac12]$`, true], [R`$\prod_{n=1}^\infty\Z$`, true], [R`$\Q/\Z$`, false], [R`$\Z\oplus\Z/3$`, false]],
          hint: R`Over a PID, flat is the same as torsion-free.`,
          why: [R`$\Q$, $\Z[\frac12]$ and $\prod\Z$ have no torsion, so they are flat. None of the three is projective: they aren't free.`, R`$\Q/\Z$ and $\Z\oplus\Z/3$ have torsion. For instance $\Z\xrightarrow3\Z$ tensored with $\Q/\Z$ kills $\frac13$.`],
        },
        {
          lv: 2, q: R`"$\Z/2\otimes_\Z2\Z=0$." Which step of this argument is wrong?`,
          mc: [R`$2\Z$ is generated by $2$, so $\Z/2\otimes2\Z$ is generated by $1\otimes2$.`, R`$1\otimes2=1\otimes(2\cdot1)=2\otimes1$, moving the scalar $2$ across.`, R`$2\otimes1=0\otimes1=0$ because $2=0$ in $\Z/2$.`, R`So the only generator is $0$ and the module is $0$.`], keep: true, ans: 1,
          hint: R`Which module does the second factor live in?`,
          why: [R`In $\Z/2\otimes2\Z$ the second factor must be an element of $2\Z$. $1\notin2\Z$, so "$2\otimes1$" makes no sense there.`, R`$2\Z\cong\Z$ as a module, so $\Z/2\otimes2\Z\cong\Z/2$, generated by $1\otimes2\ne0$.`, R`The calculation is right in $\Z/2\otimes\Z$. It shows that $\Z/2\otimes2\Z\to\Z/2\otimes\Z$ is the zero map, so $\Z/2$ isn't flat.`],
        },
        {
          lv: 2, q: R`$A\to B\to C\to0$ is exact. Order the steps proving $A\otimes M\to B\otimes M\to C\otimes M\to0$ is exact.`,
          order: [R`Let $P$ be any module. $\Hom(-,\Hom(M,P))$ is left exact, so $0\to\Hom(C,\Hom(M,P))\to\Hom(B,\Hom(M,P))\to\Hom(A,\Hom(M,P))$ is exact.`, R`Apply the natural isomorphism $\Hom(X,\Hom(M,P))\cong\Hom(X\otimes M,P)$ to each term.`, R`So $0\to\Hom(C\otimes M,P)\to\Hom(B\otimes M,P)\to\Hom(A\otimes M,P)$ is exact for every $P$.`, R`That says $C\otimes M$ has the universal property of $\coker(A\otimes M\to B\otimes M)$.`],
          why: [R`Left exactness of $\Hom$ is the only input, used with target $\Hom(M,P)$.`, R`The adjunction turns it into a statement about maps out of tensor products.`, R`Exactness for **every** $P$ is what identifies the cokernel. This is the general reason left adjoints are right exact.`],
        },
        {
          lv: 3, q: R`Let $R$ be a domain and $M$ a flat $R$-module. Prove $M$ is torsion-free. Then show the converse fails for $R=k[x,y]$, $M=(x,y)$.`,
          hint: R`First part: tensor $R\xrightarrow{a}R$ with $M$. Second part: tensor $(x,y)\hookrightarrow R$ with $M$ and consider $x\otimes y-y\otimes x$.`,
          proof: {
            model: [R`Let $0\ne a\in R$. Since $R$ is a domain, $R\xrightarrow{a}R$ is injective. Tensoring with the flat module $M$ keeps it injective, and $R\otimes M=M$, so $M\xrightarrow{a}M$ is injective. Thus $am=0$ with $a\neq0$ forces $m=0$.`, R`Now $R=k[x,y]$ and $M=(x,y)\subset R$, which is torsion-free. Let $\iota:M\hookrightarrow R$. Then $\iota\otimes1:M\otimes M\to R\otimes M=M$ sends $t=x\otimes y-y\otimes x$ to $xy-yx=0$.`, R`We show $t\neq0$. Let $\mathfrak m=(x,y)$, so $M/\mathfrak mM=\mathfrak m/\mathfrak m^2$ is a $2$-dimensional $k$-space with basis $\bar x,\bar y$.`, R`The quotient map $M\otimes_RM\to\mathfrak m/\mathfrak m^2\otimes_k\mathfrak m/\mathfrak m^2$ sends $t$ to $\bar x\otimes\bar y-\bar y\otimes\bar x$, which is nonzero because $\bar x\otimes\bar y$ and $\bar y\otimes\bar x$ are part of a basis.`, R`So $\iota\otimes1$ isn't injective, and $M$ is torsion-free but not flat.`],
            rubric: [R`Tensors multiplication by $a$, and uses that $R$ is a domain for injectivity`, R`Finds the kernel element $x\otimes y-y\otimes x$`, R`**Proves** it is nonzero by mapping to a space where it visibly is`, R`Concludes failure of injectivity`],
          },
        },
      ],
    },

    /* ============================================================ */
    fieldsg: {
      guide: {
        ideas: [
          R`If $\alpha$ is algebraic over $F$ with minimal polynomial $m$, then $F(\alpha)\cong F[x]/(m)$ and $[F(\alpha):F]=\deg m$. Degrees multiply in towers.`,
          R`A **splitting field** of $f$ exists, is unique up to $F$-isomorphism, and has degree at most $(\deg f)!$. A finite extension is **normal** exactly when it is a splitting field.`,
          R`$f$ is **separable** (distinct roots in $\bar F$) if and only if $\gcd(f,f')=1$. An irreducible $f$ is inseparable only if $\ch F=p$ and $f(x)=g(x^p)$.`,
          R`**Finite fields.** For each $q=p^n$ there is one field $\F_q$ up to isomorphism: the roots of $x^q-x$. $\F_q^\times$ is cyclic, and $\F_{p^m}\subseteq\F_{p^n}$ if and only if $m\mid n$.`,
          R`**Primitive element theorem.** A finite separable extension is $F(\theta)$ for some $\theta$. Finite extensions of perfect fields (characteristic $0$, or finite) are separable.`,
        ],
        approach: [
          R`Degree of a splitting field: adjoin one root at a time, and bound below using coprime degrees or a real subfield.`,
          R`For $x^n-a$ over $\Q$ the splitting field is $\Q(\sqrt[n]a,\zeta_n)$. Find both degrees and check how the two fields intersect.`,
          R`Over $\F_q$, a polynomial whose irreducible factors have degrees $d_i$ splits in $\F_{q^{\operatorname{lcm}(d_i)}}$.`,
          R`For inseparability examples use $\F_p(t)$, with $x^p-t$.`,
        ],
        ex: [{
          q: R`Find the degree over $\Q$ of the splitting field of $x^4-2$.`,
          s: [R`The roots are $i^k\sqrt[4]2$, so the field is $\Q(\sqrt[4]2,i)$.`, R`$[\Q(\sqrt[4]2):\Q]=4$ by Eisenstein at $2$.`, R`$\Q(\sqrt[4]2)\subset\R$ doesn't contain $i$, so adding $i$ doubles the degree.`],
          a: R`$8$`,
        }],
        traps: [
          R`Normal is not transitive: $\Q\subset\Q(\sqrt2)\subset\Q(\sqrt[4]2)$.`,
          R`$\F_{p^m}\subset\F_{p^n}$ needs $m\mid n$, not $m\le n$. $\F_4\not\subset\F_8$.`,
          R`$\F_{p^n}$ is not $\Z/p^n$ when $n>1$.`,
        ],
        fig: lat(300, 200, { k: [150, 14, "GF(p^{12})"], a: [90, 66, "GF(p^4)"], b: [210, 66, "GF(p^6)"], c: [90, 122, "GF(p^2)"], d: [210, 122, "GF(p^3)"], e: [150, 176, "GF(p)"] }, [["k", "a", "3"], ["k", "b", "2", { off: -12 }], ["a", "c", "2"], ["b", "c", "3"], ["b", "d", "2", { off: -12 }], ["c", "e", "2"], ["d", "e", "3", { off: -12 }]], "Subfields of the field with p^12 elements"),
        figcap: R`Subfields of $\F_{p^{12}}=GF(p^{12})$ match divisors of $12$.`,
      },
      qs: [
        (r) => {
          const [a, b] = r.sample([2, 3, 5, 6, 7, 10, 11, 13], 2).sort((x, y) => x - y), cs = [1, 0, -2 * (a + b), 0, (a - b) ** 2], s = Math.sqrt(a), t = Math.sqrt(b);
          return {
            q: R`Find the minimal polynomial of $\sqrt{${a}}+\sqrt{${b}}$ over $\Q$, in the variable $x$.`, a: f.polyA(cs), v: (x) => (x - s - t) * (x - s + t) * (x + s - t) * (x + s + t),
            hint: R`Square $\alpha=\sqrt{${a}}+\sqrt{${b}}$, isolate the remaining root, and square again.`,
            why: [R`$\alpha^2=${a + b}+2\sqrt{${a * b}}$, so $(\alpha^2-${a + b})^2=${4 * a * b}$.`, R`Expanding: $\alpha^4-${2 * (a + b)}\alpha^2+${(a - b) ** 2}=0$.`, R`$${a}$, $${b}$ and $${a * b}$ are not squares, so $[\Q(\sqrt{${a}},\sqrt{${b}}):\Q]=4$. The four conjugates $\pm\sqrt{${a}}\pm\sqrt{${b}}$ are distinct, so the degree is $4$ and this is minimal: $${f.poly(cs)}$.`],
          };
        },
        (r) => {
          const c = r.pick([["x^3", 3, 2, 6], ["x^3", 3, 5, 6], ["x^5", 5, 2, 20], ["x^5", 5, 3, 20], ["x^7", 7, 2, 42], ["x^4", 4, 3, 8], ["x^4", 4, 5, 8], ["x^6", 6, 2, 12], ["x^{11}", 11, 3, 110], ["x^7", 7, 5, 42]]), [m, n, a, d] = c;
          return {
            q: R`What is the degree over $\Q$ of the splitting field of $${m}-${a}$?`, a: d, v: n * phi(n),
            hint: R`The splitting field is $\Q(\sqrt[${n}]{${a}},\zeta_{${n}})$.`,
            why: [R`$[\Q(\sqrt[${n}]{${a}}):\Q]=${n}$ by Eisenstein at $${a}$, and $[\Q(\zeta_{${n}}):\Q]=\varphi(${n})=${phi(n)}$.`, f.gcd(n, phi(n)) === 1 ? R`$${n}$ and $${phi(n)}$ are coprime and both divide the degree, so it is at least their product. It is also at most the product.` : R`$\Q(\sqrt[${n}]{${a}})$ is real and $\Q(\zeta_{${n}})$ is an imaginary quadratic field, so $\zeta_{${n}}$ still has degree $2$ over it.`, R`Degree $${n}\cdot${phi(n)}=${d}$.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), n = r.int(2, p === 2 ? 8 : p === 3 ? 6 : 3), t = divs(n).filter((d) => mob(d)), a = t.reduce((s, d) => s + mob(d) * p ** (n / d), 0) / n;
          let v; if (n <= 3) { v = 0; for (let x = 0; x < p ** n; x++) { const cs = [1, ...Array.from({ length: n }, (_, i) => Math.floor(x / p ** i) % p)]; let root = false; for (let y = 0; y < p; y++) if (f.polyV(cs, y) % p === 0) root = true; if (!root) v++; } } else { const N = {}; for (let k = 1; k <= n; k++) N[k] = (p ** k - divs(k).filter((d) => d < k).reduce((s, d) => s + d * N[d], 0)) / k; v = N[n]; }
          return {
            lv: 2, q: R`How many monic irreducible polynomials of degree $${n}$ are there over $\F_{${p}}$?`, a, v,
            hint: R`Count elements of $\F_{${p}^{${n}}}$ lying in no proper subfield. Each irreducible polynomial accounts for $${n}$ of them.`,
            why: [R`Roots of such polynomials are the elements of $\F_{${p}^{${n}}}$ in no proper subfield $\F_{${p}^d}$, $d\mid${n}$.`, R`Inclusion-exclusion (Mobius) counts them: $${t.map((d, i) => (i ? (mob(d) > 0 ? "+" : "-") : "") + p + "^{" + n / d + "}").join("")}=${a * n}$.`, R`Each polynomial has $${n}$ distinct roots: $${a * n}/${n}=${a}$.`],
          };
        },
        (r) => {
          let p, n; do { p = r.pick([2, 3, 5, 7]); n = r.int(5, 31); } while (n % p === 0 || p % n === 1);
          const ds = divs(n); const ord = (m) => { if (m === 1) return 1; let k = 1, x = p % m; while (x !== 1) { x = (x * p) % m; k++; } return k; }; const o = ord(n);
          return {
            lv: 2, q: R`What is the degree over $\F_{${p}}$ of the splitting field of $x^{${n}}-1$?`, a: o, v: (() => { let k = 1, q = BigInt(p); while ((q - 1n) % BigInt(n) !== 0n) { q *= BigInt(p); k++; } return k; })(),
            hint: R`$\F_{${p}^k}^\times$ is cyclic of order $${p}^k-1$. When does it contain $${n}$ roots of unity?`,
            why: [R`$${p}\nmid${n}$, so $x^{${n}}-1$ has $${n}$ distinct roots forming a cyclic group of order $${n}$.`, R`$\F_{${p}^k}^\times$ is cyclic of order $${p}^k-1$, so it contains them exactly when $${n}\mid${p}^k-1$.`, R`The least such $k$ is the order of $${p}$ modulo $${n}$, which is $${o}$.`],
          };
        },
        (r) => {
          const p = r.pick([2, 3, 5]), e = r.int(1, p === 2 ? 4 : 2); let m; do { m = r.int(2, 9); } while (m % p === 0);
          return {
            lv: 2, q: R`Let $F=\F_{${p}}(t)$ and $f=x^{${m * p ** e}}-t$, which is irreducible over $F$. If $\alpha$ is a root, find the separable and inseparable degrees of $F(\alpha)/F$.`, a: [m, p ** e], labels: ["[F(\\alpha):F]_s", "[F(\\alpha):F]_i"], v: [(() => { let d = m * p ** e; while (d % p === 0) d /= p; return d; })(), (() => { let d = m * p ** e, k = 1; while (d % p === 0) { d /= p; k *= p; } return k; })()],
            hint: R`Write $f(x)=g(x^{${p}^{${e}}})$ with $g$ separable and count distinct roots.`,
            why: [R`$f$ is Eisenstein at $t$, so irreducible of degree $${m * p ** e}=${m}\cdot${p}^{${e}}$.`, R`$f(x)=g(x^{${p ** e}})$ with $g(y)=y^{${m}}-t$. As $${p}\nmid${m}$, $\gcd(g,g')=1$ and $g$ has $${m}$ distinct roots.`, R`$x\mapsto x^{${p ** e}}$ is injective, so $f$ has $${m}$ distinct roots, each of multiplicity $${p ** e}$. Separable degree $${m}$, inseparable degree $${p ** e}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`Every algebraic extension of a finite field is separable`, true], [R`If $\ch F=p$ and $F=F^p$, every irreducible polynomial over $F$ is separable`, true], [R`$\F_p(s,t)$ over $\F_p(s^p,t^p)$ is a simple extension`, false], [R`A degree $2$ extension is always normal`, true], [R`A degree $2$ extension is always separable`, false]],
          hint: R`In $\F_p(s,t)$, what is $\theta^p$ for any element $\theta$?`,
          why: [R`If $F=F^p$, then $g(x^p)=h(x)^p$ for some $h\in F[x]$, so an irreducible polynomial can't be a polynomial in $x^p$. Finite fields have $F=F^p$.`, R`Every $\theta\in\F_p(s,t)$ has $\theta^p\in\F_p(s^p,t^p)$, so simple subextensions have degree at most $p$, while the whole degree is $p^2$.`, R`If one root of a quadratic is in $K$, so is the other, so degree $2$ is normal. $\F_2(\sqrt t)/\F_2(t)$ has degree $2$ and is inseparable.`],
        },
        {
          lv: 2, q: R`Claim: $\Q(\sqrt[4]2)/\Q$ is normal. Where does this argument first fail?`,
          mc: [R`$\Q(\sqrt2)/\Q$ has degree $2$, so it is normal.`, R`$\Q(\sqrt[4]2)/\Q(\sqrt2)$ has degree $2$, so it is normal.`, R`A normal extension of a normal extension is normal, so $\Q(\sqrt[4]2)/\Q$ is normal.`, R`Hence $x^4-2$ splits in $\Q(\sqrt[4]2)$.`], keep: true, ans: 2,
          hint: R`List the roots of $x^4-2$. Are they all real?`,
          why: [R`Degree $2$ extensions are normal, so the first two steps hold.`, R`Normality isn't transitive. $x^4-2$ has the root $\sqrt[4]2$ in the field, but $i\sqrt[4]2$ isn't real and so isn't in it.`, R`The normal closure is $\Q(\sqrt[4]2,i)$, of degree $8$.`],
        },
        {
          lv: 2, q: R`Order the steps proving that a finite subgroup $G$ of $F^\times$, $F$ a field, is cyclic.`,
          order: [R`$G$ is a finite abelian group, so $G\cong\Z/d_1\times\dots\times\Z/d_k$ with $1<d_1\mid\dots\mid d_k$.`, R`Every $d_i$ divides $d_k$, so every $g\in G$ satisfies $g^{d_k}=1$.`, R`So all $|G|$ elements are roots of $x^{d_k}-1$, which has at most $d_k$ roots in a field.`, R`Thus $d_1\cdots d_k=|G|\le d_k$, which forces $k\le1$, and $G$ is cyclic.`],
          why: [R`The structure theorem provides an exponent $d_k$ that is also the order of an element.`, R`The field hypothesis enters through the bound on roots. It fails in $\Z/8$, where $x^2-1$ has four roots.`, R`Comparing $|G|$ with $d_k$ leaves room for only one factor.`],
        },
        {
          lv: 3, q: R`Let $f\in F[x]$ be irreducible of degree $n$ and let $K/F$ be finite with $[K:F]=m$ and $\gcd(m,n)=1$. Prove $f$ is irreducible over $K$.`,
          hint: R`Take a root $\alpha$ of $f$ and compute $[K(\alpha):F]$ in two ways.`,
          proof: {
            model: [R`Let $\alpha$ be a root of $f$ in an extension of $K$. As $f$ is irreducible over $F$, $[F(\alpha):F]=n$.`, R`By the tower law $[K(\alpha):F]=[K(\alpha):K]\cdot m$ and $[K(\alpha):F]=[K(\alpha):F(\alpha)]\cdot n$. So both $m$ and $n$ divide $[K(\alpha):F]$.`, R`Since $\gcd(m,n)=1$, $mn$ divides $[K(\alpha):F]=m\,[K(\alpha):K]$. Hence $n$ divides $[K(\alpha):K]$, and in particular $[K(\alpha):K]\ge n$.`, R`The minimal polynomial of $\alpha$ over $K$ divides $f$, so $[K(\alpha):K]\le n$. So equality holds.`, R`The minimal polynomial of $\alpha$ over $K$ is then a divisor of $f$ of degree $n=\deg f$, so it is a constant multiple of $f$. Therefore $f$ is irreducible over $K$.`],
            rubric: [R`Uses the tower law both ways through $K(\alpha)$`, R`Uses coprimality to get $mn\mid[K(\alpha):F]$`, R`Gets the upper bound from $f(\alpha)=0$ over $K$`, R`Concludes $f$ is the minimal polynomial up to a constant`],
          },
        },
      ],
    },

    /* ============================================================ */
    galois: {
      guide: {
        ideas: [
          R`A finite extension $K/F$ is **Galois** when it is normal and separable. Equivalently $|\Aut(K/F)|=[K:F]$, or $K$ is the splitting field of a separable polynomial.`,
          R`**Fundamental theorem.** $H\mapsto K^H$ is an inclusion-reversing bijection from subgroups of $G=\Gal(K/F)$ to intermediate fields. $[K:K^H]=|H|$. $K^H/F$ is Galois if and only if $H\trianglelefteq G$, with group $G/H$.`,
          R`For separable $f$ of degree $n$, $\Gal(f)\le S_n$. It is transitive if and only if $f$ is irreducible. If $\ch F\neq2$, it lies in $A_n$ if and only if $\operatorname{disc}f$ is a square in $F$.`,
          R`$\Gal(\Q(\zeta_n)/\Q)\cong(\Z/n)^\times$. $\Gal(\F_{q^n}/\F_q)\cong\Z/n$, generated by $x\mapsto x^q$.`,
          R`In characteristic $0$, $f$ is solvable by radicals if and only if $\Gal(f)$ is solvable.`,
        ],
        approach: [
          R`Find the splitting field and its degree first. That fixes $|G|$.`,
          R`Cubic: irreducible with square discriminant gives $A_3$, otherwise $S_3$. For $x^3+px+q$ the discriminant is $-4p^3-27q^2$.`,
          R`Irreducible $x^4+bx^2+c$: $V_4$ if $c$ is a square, $C_4$ if $c(b^2-4c)$ is a square, $D_4$ otherwise.`,
          R`For large groups use cycle types: factor $f$ mod primes not dividing the discriminant (Dedekind), and use complex conjugation.`,
          R`To find fixed fields, take orbit sums of a generator, then check the degree.`,
        ],
        ex: [{
          q: R`Find $\Gal(K/\Q)$ for $K$ the splitting field of $x^3-2$, and all intermediate fields.`,
          s: [R`$K=\Q(\sqrt[3]2,\omega)$ has degree $6$, so $G=S_3$.`, R`$A_3$ has index $2$ and fixes $\Q(\omega)$. It is normal, so $\Q(\omega)/\Q$ is Galois.`, R`The three subgroups of order $2$ fix $\Q(\sqrt[3]2)$, $\Q(\omega\sqrt[3]2)$, $\Q(\omega^2\sqrt[3]2)$. They are conjugate, so none of these is Galois over $\Q$.`],
          a: R`$S_3$, with $4$ proper intermediate fields`,
        }],
        traps: [
          R`Bigger subgroup, smaller field. $[K^H:F]=[G:H]$, not $|H|$.`,
          R`$\Aut(\Q(\sqrt[3]2)/\Q)=1$. An extension that isn't normal can have far fewer automorphisms than its degree.`,
          R`$\sqrt2,\sqrt3,\sqrt6$ generate a field of degree $4$, not $8$. Check independence modulo squares.`,
        ],
        fig: lat(330, 190, { k: [165, 14, "ℚ(α, ω)"], a: [40, 92, "ℚ(α)"], b: [110, 92, "ℚ(ωα)"], c: [190, 92, "ℚ(ω²α)"], d: [290, 122, "ℚ(ω)"], q: [165, 174, "ℚ"] }, [["k", "a", "2"], ["k", "b", ""], ["k", "c", ""], ["k", "d", "3", { c: 2, off: -12 }], ["a", "q", "3", { off: -12 }], ["b", "q", ""], ["c", "q", ""], ["d", "q", "2", { c: 2, off: -12 }]], "Intermediate fields of the splitting field of x^3-2"),
        figcap: R`Fields between $\Q$ and the splitting field of $x^3-2$, with $\alpha=\sqrt[3]2$. Labels are degrees.`,
      },
      qs: [
        (r) => {
          const sq = r.bool(); let p, q; if (sq) { [p, q] = r.pick(sqCub); if (r.bool()) q = -q; } else do { p = r.nz(-9, 9); q = r.nz(-9, 9); } while (ratRoot([1, 0, p, q]) || isSq(-4 * p ** 3 - 27 * q * q));
          const D = -4 * p ** 3 - 27 * q * q, roots = divs(Math.abs(q));
          return {
            q: R`What is the Galois group over $\Q$ of $${f.poly([1, 0, p, q])}$?`, mc: sq ? [R`$A_3\cong C_3$`, R`$S_3$`, R`$C_2$`, R`Trivial`] : [R`$S_3$`, R`$A_3\cong C_3$`, R`$C_2$`, R`Trivial`], v: isSq(D) === sq,
            hint: R`Check for rational roots, then see whether $-4p^3-27q^2$ is a square.`,
            why: [R`Rational roots would divide $${Math.abs(q)}$. None of $${roots.map((d) => R`\pm${d}`).join(",")}$ works, so the cubic is irreducible and the group is transitive: $A_3$ or $S_3$.`, R`Discriminant: $-4(${p})^3-27(${q})^2=${D}$.`, sq ? R`$${D}=${Math.round(Math.sqrt(D))}^2$ is a square, so the group is in $A_3$. It is $A_3$.` : R`$${D}$ isn't a rational square, so the group isn't inside $A_3$. It is $S_3$.`],
          };
        },
        (r) => {
          const ps = r.sample([2, 3, 5, 7, 11, 13], 3), dep = r.bool(0.6), L = dep ? r.pick([[ps[0], ps[1], ps[0] * ps[1]], [ps[0] * ps[2], ps[1] * ps[2], ps[0] * ps[1]]]) : r.pick([[ps[0], ps[1], ps[2]], [ps[0], ps[0] * ps[1], ps[1] * ps[2]]]), k = dep ? 2 : 3;
          const cl = new Set(); for (let m = 0; m < 8; m++) { let x = 1; L.forEach((a, i) => { if ((m >> i) & 1) x *= a; }); cl.add(f.sq(x)[1]); }
          return {
            q: R`$K=\Q(\sqrt{${L[0]}},\sqrt{${L[1]}},\sqrt{${L[2]}})$. Find $[K:\Q]$ and the number of quadratic subfields of $K$.`, a: [2 ** k, 2 ** k - 1], labels: [R`[K:\Q]`, R`\#\text{quadratic}`], v: [cl.size, cl.size - 1],
            hint: R`The degree is the number of classes generated by $${L.join(",")}$ in $\Q^\times/(\Q^\times)^2$.`,
            why: [dep ? R`$${L[0]}\cdot${L[1]}\cdot${L[2]}=${L[0] * L[1] * L[2]}=${Math.sqrt(L[0] * L[1] * L[2])}^2$ is a square, so the third root is already in the field generated by the first two. No two of the numbers agree modulo squares.` : R`No product of one, two or all three of $${L.join(",")}$ is a square, so the three classes are independent modulo squares.`, R`So $\Gal(K/\Q)\cong(\Z/2)^{${k}}$ and $[K:\Q]=${2 ** k}$.`, R`Quadratic subfields match subgroups of index $2$, that is, nonzero maps $(\Z/2)^{${k}}\to\Z/2$: $2^{${k}}-1=${2 ** k - 1}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 16), G = dih(n), cycl = r.bool(0.3);
          if (cycl) { const N = r.int(6, 60); return { q: R`$K/F$ is Galois with $\Gal(K/F)\cong\Z/${N}$. How many fields $E$ satisfy $F\subseteq E\subseteq K$, and how many of them are Galois over $F$?`, a: [divs(N).length, divs(N).length], labels: [R`\#E`, R`\#\text{Galois}`], v: (() => { const s = new Set(); for (let g = 0; g < N; g++) s.add(f.gcd(g, N) % N === 0 ? N : f.gcd(g, N)); return [s.size, s.size]; })(), hint: R`Count subgroups of $\Z/${N}$.`, why: [R`Intermediate fields match subgroups of $\Z/${N}$, one for each divisor of $${N}$.`, R`The divisors are $${divs(N).join(",")}$: $${divs(N).length}$ fields.`, R`Every subgroup of an abelian group is normal, so all $${divs(N).length}$ are Galois over $F$.`] }; }
          const subs = new Map(); divs(n).forEach((d) => { const A = gen(G, [d % n]); subs.set([...A].sort((a, b) => a - b).join(), A); for (let i = 0; i < d; i++) { const B = gen(G, [d % n, n + i]); subs.set([...B].sort((a, b) => a - b).join(), B); } });
          const nor = [...subs.values()].filter((H) => G.els.every((g) => [...H].every((h) => H.has(G.mul(G.mul(g, h), gInv(G, g)))))).length;
          const tau = divs(n).length, sig = divs(n).reduce((a, b) => a + b, 0), N = n % 2 ? tau + 1 : tau + 3;
          return {
            lv: 2, q: R`$K/F$ is Galois with group the dihedral group of order $${2 * n}$. How many fields $E$ satisfy $F\subseteq E\subseteq K$, and how many of them are Galois over $F$?`, a: [tau + sig, N], labels: [R`\#E`, R`\#\text{Galois}`], v: [subs.size, nor],
            hint: R`For each $d\mid${n}$ there is one rotation subgroup $\langle\rho^d\rangle$ and $d$ subgroups $\langle\rho^d,\rho^is\rangle$.`,
            why: [R`Rotation subgroups $\langle\rho^d\rangle$: one for each of the $${tau}$ divisors of $${n}$. Subgroups with reflections $\langle\rho^d,\rho^is\rangle$, $0\le i<d$: $\sum d=${sig}$. Total $${tau + sig}$.`, R`All $${tau}$ rotation subgroups are normal. $\langle\rho^d,\rho^is\rangle$ is normal only if conjugation by $\rho$, which adds $2$ to $i$, preserves $i$ mod $d$, so $d\mid2$.`, n % 2 ? R`As $${n}$ is odd, only $d=1$ works, the whole group: $${tau}+1=${N}$ normal subgroups.` : R`$d=1$ gives the whole group and $d=2$ gives two more: $${tau}+3=${N}$ normal subgroups.`],
          };
        },
        (r) => {
          const want = r.pick(["V", "C", "D"]); let b, c, typ, t = 0;
          do {
            if (want === "V") { b = r.int(-12, 12); c = r.int(1, 5) ** 2; } else if (want === "C") { const u = r.int(1, 2), w = r.int(1, 3), d = r.pick([[2, 1, 1], [5, 2, 1], [5, 1, 2], [10, 3, 1], [10, 1, 3], [13, 3, 2]]); b = -2 * u * d[0]; c = u * u * d[0] * d[1] ** 2 * 1; if (w > 1) b = -b; } else { b = r.int(-9, 9); c = r.nz(-9, 9); }
            const D = b * b - 4 * c; let red = isSq(D); if (isSq(c)) { const v = Math.round(Math.sqrt(c)); if (isSq(2 * v - b) || isSq(-2 * v - b)) red = true; }
            typ = red ? "R" : isSq(c) ? "V" : isSq(c * D) ? "C" : "D"; t++;
          } while (typ !== want && t < 400);
          const D = b * b - 4 * c, sD = f.sq(Math.abs(D)), nm = { V: R`$V_4=C_2\times C_2$`, C: R`$C_4$`, D: R`$D_4$ (order $8$)` };
          /* independent check: factorization patterns modulo small primes */
          const pat = new Set(); [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61].forEach((p) => { if ((2 * c * D) % p === 0) return; let rt = 0; for (let x = 0; x < p; x++) if (f.mod(f.mod(x ** 4, p) + b * x * x + c, p) === 0) rt++; if (rt) { pat.add(rt === 4 ? "1111" : "211"); return; } let q2 = false; for (let u = 0; u < p && !q2; u++) for (let v = 1; v < p; v++) { /* divide by x^2+ux+v: remainder */ const r1 = f.mod(-u * (u * u - v + b) + u * v, p), r0 = f.mod(c - v * (u * u - v + b), p); if (r1 === 0 && r0 === 0) { q2 = true; break; } } pat.add(q2 ? "22" : "4"); });
          const ok = typ === "V" ? !pat.has("4") && !pat.has("211") : typ === "C" ? pat.has("4") && !pat.has("211") : pat.has("211") && pat.has("22");
          return {
            lv: 2, q: R`$f=${f.poly([1, 0, b, 0, c])}$ is irreducible over $\Q$. What is its Galois group?`, mc: [nm[typ], ...Object.keys(nm).filter((k) => k !== typ).map((k) => nm[k]), R`$S_4$`], v: ok,
            hint: R`The roots are $\pm\alpha,\pm\beta$ with $\alpha^2\beta^2=${c}$ and $\alpha^2-\beta^2=\sqrt{${D}}$. Is $\alpha\beta$ rational? Is it in $\Q(\sqrt{${D}})$?`,
            why: [R`The roots are $\pm\alpha,\pm\beta$ with $(\alpha\beta)^2=${c}$, and $\alpha^2,\beta^2$ generate $\Q(\sqrt{${D}})$. The symmetry $\pm$ already keeps the group inside $D_4$.`, typ === "V" ? R`$${c}=${Math.sqrt(c)}^2$, so $\alpha\beta=\pm${Math.sqrt(c)}$ is rational and $\beta\in\Q(\alpha)$. The splitting field has degree $4$.` : typ === "C" ? R`$${c}$ isn't a square, but $${c}\cdot(${D})=${c * D}=${Math.sqrt(c * D)}^2$ is, so $\alpha\beta\in\Q(\sqrt{${D}})\subset\Q(\alpha)$. The splitting field has degree $4$.` : R`Neither $${c}$ nor $${c}\cdot(${D})=${c * D}$ is a square, so $\alpha\beta=\sqrt{${c}}$ isn't in $\Q(\sqrt{${D}})$.`, typ === "V" ? R`$\sigma(\alpha)=\beta$ gives $\sigma(\beta)=\alpha\beta/\sigma(\alpha)=\alpha$, so $\sigma^2=1$. Every element has order at most $2$: $V_4$.` : typ === "C" ? R`If $\sigma(\alpha)=\beta$ then $\sigma(\sqrt{${D}})=-\sqrt{${D}}$, so $\sigma(\alpha\beta)=-\alpha\beta$ and $\sigma(\beta)=-\alpha$. $\sigma$ has order $4$: $C_4$.` : R`The transitive subgroups of $D_4$ of order $4$ give exactly those two cases: $V_4$ fixes $\alpha\beta$, and $C_4$ puts it in $\Q(\sqrt{${D}})$. Neither happens, so the group is all of $D_4$.`],
          };
        },
        (r) => {
          const n = r.pick([8, 12, 15, 16, 20, 21, 24, 28, 30, 33, 35, 40, 45, 60, 63, 72, 84, 105, 120, 13, 25]), F = f.factor(n), k = F.filter((x) => x[0] > 2).length + (n % 8 === 0 ? 2 : n % 4 === 0 ? 1 : 0);
          let c = 0; for (let x = 1; x < n; x++) if (f.gcd(x, n) === 1 && (x * x) % n === 1) c++;
          return {
            lv: 2, q: R`How many quadratic subfields does the cyclotomic field $\Q(\zeta_{${n}})$ have?`, a: 2 ** k - 1, v: c - 1,
            hint: R`Count subgroups of index $2$ in $(\Z/${n})^\times$ using the Chinese remainder theorem.`,
            why: [R`$\Gal(\Q(\zeta_{${n}})/\Q)\cong(\Z/${n})^\times\cong${F.map(([p, e]) => R`(\Z/${p ** e})^\times`).join(R`\times`)}$.`, R`An odd prime power gives a cyclic group of even order, contributing one factor $\Z/2$ mod squares. $(\Z/2)^\times$ gives none, $(\Z/4)^\times$ one, and $(\Z/2^e)^\times$ with $e\ge3$ two. Total rank: $${k}$.`, R`Index-$2$ subgroups are kernels of nonzero maps to $\Z/2$: $2^{${k}}-1=${2 ** k - 1}$.`],
          };
        },
        {
          lv: 3, q: R`Let $K$ be the splitting field of $x^5-4x+2$ over $\Q$, with group $G\le S_5$. Order the steps showing it isn't solvable by radicals.`,
          order: [R`$f=x^5-4x+2$ is irreducible by Eisenstein at $2$, so $5$ divides $|G|$.`, R`By Cauchy's theorem $G$ contains an element of order $5$, which must be a $5$-cycle.`, R`$f'=5x^4-4$ has two real roots, and $f$ changes sign three times, so $f$ has exactly $3$ real roots. Complex conjugation swaps the other two, so $G$ also contains a transposition.`, R`With $5$ prime, that $5$-cycle and that transposition generate $S_5$, so $G=S_5$.`, R`$S_5$ isn't solvable, since $A_5$ is simple and nonabelian. So $f$ isn't solvable by radicals.`],
          hint: R`Begin with irreducibility and what it says about $|G|$. The real-root count produces the transposition.`,
          why: [R`Irreducibility gives a $5$-cycle through $5\mid|G|$.`, R`$f(-2)<0$, $f(0)>0$, $f(1)<0$, $f(2)>0$ gives three real roots, and Rolle with two critical points allows no more. So two roots are nonreal, giving a transposition.`, R`A $p$-cycle and any transposition generate $S_p$ when $p$ is **prime**. Then $G=S_5$ is not solvable.`],
        },
        (r) => {
          const p = r.pick([2, 3, 5]), n = r.int(4, 18), k = r.int(2, n - 1), g = f.gcd(n, k);
          return {
            q: R`Let $\sigma(x)=x^{${p}^{${k}}}$ on $\F_{${p}^{${n}}}$. The fixed field of $\sigma$ is $\F_{${p}^{m}}$. Find $m$ and the order of $\sigma$.`, a: [g, n / g], labels: ["m", R`\operatorname{ord}\sigma`], v: (() => { let o = 1; while ((o * k) % n) o++; return [n / o, o]; })(),
            hint: R`$\sigma=\varphi^{${k}}$, where the Frobenius $\varphi$ generates $\Gal\cong\Z/${n}$.`,
            why: [R`$\Gal(\F_{${p}^{${n}}}/\F_{${p}})\cong\Z/${n}$ is generated by $\varphi:x\mapsto x^{${p}}$, and $\sigma=\varphi^{${k}}$.`, R`$\sigma$ has order $${n}/\gcd(${n},${k})=${n / g}$.`, R`The fixed field has codegree $${n / g}$, so $m=${n}/${n / g}=${g}$.`],
          };
        },
        {
          lv: 2, q: R`$K/F$ is a finite Galois extension with group $G$, and $E,E'$ are intermediate fields with groups $H=\Gal(K/E)$, $H'=\Gal(K/E')$. Which are true?`,
          multi: [[R`$\Gal(K/EE')=H\cap H'$`, true], [R`$E\cap E'$ corresponds to the subgroup generated by $H$ and $H'$`, true], [R`$E\cong E'$ over $F$ if and only if $H$ and $H'$ are conjugate in $G$`, true], [R`$[E:F]=|H|$`, false], [R`$\Aut(E/F)\cong N_G(H)/H$`, true], [R`$E/F$ is normal only if $G$ is abelian`, false]],
          hint: R`For the automorphism statement, every $F$-automorphism of $E$ extends to $K$.`,
          why: [R`An automorphism fixes $EE'$ iff it fixes both fields. Dually the fixed field of $\langle H,H'\rangle$ is $E\cap E'$.`, R`$F$-isomorphisms $E\to E'$ extend to $g\in G$, and $\Gal(K/gE)=gHg^{-1}$. With $E'=E$ this gives $N_G(H)/H$.`, R`$[E:F]=[G:H]$. Normality needs $H\trianglelefteq G$, which happens in nonabelian groups too.`],
        },
        {
          lv: 3, q: R`Use Galois theory and Sylow's theorem to prove that $\C$ is algebraically closed. You may use that real polynomials of odd degree have real roots and that every complex number has a complex square root.`,
          hint: R`Put a finite extension of $\C$ inside a finite Galois extension $K$ of $\R$ and take the fixed field of a Sylow $2$-subgroup.`,
          proof: {
            model: [R`Let $L/\C$ be finite. We show $L=\C$. $L/\R$ is finite and separable (characteristic $0$), so it lies in a finite Galois extension $K/\R$. Let $G=\Gal(K/\R)$ and $S$ a Sylow $2$-subgroup.`, R`$[K^S:\R]=[G:S]$ is odd. If $\alpha\in K^S$, its minimal polynomial over $\R$ has odd degree, so it has a real root and, being irreducible, has degree $1$. Hence $K^S=\R$ and $G=S$ is a $2$-group.`, R`Let $H=\Gal(K/\C)\le G$, also a $2$-group. Suppose $H\ne1$. A nontrivial finite $2$-group has a subgroup $H_1$ of index $2$.`, R`Then $K^{H_1}/\C$ has degree $2$, so $K^{H_1}=\C(\sqrt d)$ for some $d\in\C$ by the quadratic formula. But every $d\in\C$ is already a square in $\C$, a contradiction.`, R`So $H=1$, $K=\C$, and $L=\C$. Since $\C$ has no proper finite extension, every nonconstant polynomial over $\C$ has a root in $\C$.`],
            rubric: [R`Passes to a Galois extension of $\R$ containing the given field`, R`Uses the odd-degree fact on the fixed field of the Sylow $2$-subgroup to show $G$ is a $2$-group`, R`Takes an index-$2$ subgroup of $\Gal(K/\C)$ and gets a quadratic extension of $\C$`, R`Contradicts the existence of complex square roots`],
          },
        },
      ],
    },
  });
})();
