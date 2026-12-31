/* Algebraic Topology */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* polygon with edges glued in pairs; word = [[letter, +1|-1], ...] read counter-clockwise */
  const W = (s) => s.split(" ").map((t) => [t[0], t[1] === "'" ? -1 : 1]);
  const wtex = (w) => w.map(([l, e]) => l + (e < 0 ? "^{-1}" : "")).join("");
  function pgon(word, o = {}) {
    const m = word.length, cx = 115, cy = 103, rr = 76, names = [...new Set(word.map((x) => x[0]))], out = [];
    const V = (k) => { const t = Math.PI / 2 + Math.PI / m + (2 * Math.PI * k) / m; return [cx + rr * Math.cos(t), cy - rr * Math.sin(t)]; };
    out.push(P.poly(word.map((_, k) => V(k)), { c: 0, fill: false, w: 1 }));
    word.forEach(([l, e], k) => {
      let A = V(k), B = V(k + 1);
      const c = names.indexOf(l) + 1, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, L = Math.hypot(mx - cx, my - cy);
      out.push(P.line(A[0], A[1], B[0], B[1], { c, w: 3 }));
      if (e < 0) [A, B] = [B, A];
      const u = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(...u);
      out.push(P.head(A[0], A[1], mx + (u[0] / n) * 5, my + (u[1] / n) * 5, { c }), P.text(mx + ((mx - cx) / L) * 17, my + ((my - cy) / L) * 15, l, { c, size: 15 }));
    });
    if (o.mid) out.push(P.text(cx, cy, o.mid, {}));
    return fig.draw(230, 206, out, "Polygon with edges identified by the word " + word.map(([l, e]) => l + (e < 0 ? " inverse" : "")).join(" "));
  }
  /* vertices after gluing, Euler characteristic, orientability */
  function surf(word) {
    const m = word.length, p = [...Array(m).keys()], find = (x) => (p[x] === x ? x : find(p[x])), seen = {};
    const ends = word.map(([, e], k) => (e > 0 ? [k, (k + 1) % m] : [(k + 1) % m, k]));
    word.forEach(([l], k) => { if (l in seen) { const j = seen[l]; p[find(ends[k][0])] = find(ends[j][0]); p[find(ends[k][1])] = find(ends[j][1]); } else seen[l] = k; });
    const nV = new Set(p.map((_, i) => find(i))).size;
    /* second count: walk round each vertex, crossing one glued edge at a time */
    const vis = new Set(); let cyc = 0;
    for (let s = 0; s < m; s++) if (!vis.has(s)) {
      cyc++;
      let v = s, e = s;
      do {
        vis.add(v);
        const j = word.findIndex((x, i) => i !== e && x[0] === word[e][0]), w = ends[j][v === ends[e][0] ? 0 : 1];
        v = w; e = w === j ? (w - 1 + m) % m : w;
      } while (!(v === s && e === s) && !(v === s && e === (s - 1 + m) % m));
    }
    const orient = word.every(([l, e], k) => word.some(([l2, e2], j) => j !== k && l2 === l && e2 === -e));
    return { V: nV, V2: cyc, chi: nV - m / 2 + 1, orient };
  }
  /* covering graph of a wedge of two circles: A, B permutations of 0..n-1 */
  function cover(A, B) {
    const n = A.length, cx = 130, cy = 108, rr = 62, out = [];
    const pos = (k) => { const t = Math.PI / 2 + (2 * Math.PI * k) / n; return [cx + rr * Math.cos(t), cy - rr * Math.sin(t), t]; };
    [[A, 1, 12], [B, 2, 30]].forEach(([S, c, off]) => S.forEach((v, u) => {
      const a = pos(u), b = pos(v);
      if (u === v) { const t = a[2] + (c === 1 ? 0.62 : -0.62), x = a[0] + 17 * Math.cos(t), y = a[1] - 17 * Math.sin(t); out.push(P.circle(x, y, 12, { c }), P.text(x + 19 * Math.cos(t), y - 19 * Math.sin(t), c === 1 ? "a" : "b", { c, size: 13 })); return; }
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), q = [(a[0] + b[0]) / 2 - (dy / L) * off, (a[1] + b[1]) / 2 + (dx / L) * off];
      const m = [(a[0] + b[0]) / 4 + q[0] / 2, (a[1] + b[1]) / 4 + q[1] / 2];
      out.push(P.path(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`, { c }), P.head(m[0] - dx, m[1] - dy, m[0] + (dx / L) * 5, m[1] + (dy / L) * 5, { c }));
    }));
    for (let k = 0; k < n; k++) { const a = pos(k); out.push(P.circle(a[0], a[1], 10, { c: 0, fill: false }), `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="10" class="node"/>`, P.text(a[0], a[1] + 1, k + 1, { size: 12 })); }
    out.push(P.line(214, 196, 226, 196, { c: 1, w: 3 }), P.text(234, 196, "a", { c: 1 }), P.line(214, 178, 226, 178, { c: 2, w: 3 }), P.text(234, 178, "b", { c: 2 }));
    return fig.draw(260, 212, out, "Covering graph of a wedge of two circles with " + n + " sheets");
  }
  const perms = (n) => (n === 1 ? [[0]] : perms(n - 1).flatMap((p) => [...Array(n).keys()].map((i) => [...p.slice(0, i), n - 1, ...p.slice(i)])));
  const comp = (p, q) => q.map((x) => p[x]);
  const closure = (gens) => { const id = gens[0].map((_, i) => i), S = new Map([[id.join(), id]]), Q = [id]; while (Q.length) { const x = Q.pop(); gens.forEach((g) => { const y = comp(g, x), k = y.join(); if (!S.has(k)) { S.set(k, y); Q.push(y); } }); } return [...S.values()]; };
  const cyc = (p) => { const s = new Set(); let o = ""; p.forEach((_, i) => { if (s.has(i)) return; let c = [], x = i; while (!s.has(x)) { s.add(x); c.push(x + 1); x = p[x]; } if (c.length > 1) o += "(" + c.join("\\,") + ")"; }); return o || "\\id"; };
  /* number of integer points in a fundamental parallelogram = index of the row lattice */
  const index2 = ([[a, b], [c, d]]) => {
    const D = a * d - b * c, X = Math.abs(a) + Math.abs(c), Y = Math.abs(b) + Math.abs(d); let n = 0;
    for (let x = -X; x <= X; x++) for (let y = -Y; y <= Y; y++) { const s = (x * d - y * c) / D, t = (-x * b + y * a) / D; if (s >= -1e-9 && s < 1 - 1e-9 && t >= -1e-9 && t < 1 - 1e-9) n++; }
    return n;
  };
  const inLat = ([[a, b], [c, d]], x, y) => { const D = a * d - b * c; return (x * d - y * c) % D === 0 && (y * a - x * b) % D === 0; };
  const pw = (n) => (n === 1 ? "z" : `z^{${n}}`);
  const Zn = (n) => (n === 1 ? "0" : R`\Z/${n}`), Zp = (n) => (n === 0 ? "0" : n === 1 ? R`\Z` : R`\Z^{${n}}`);

  MQ.add("algtop", {
    homotopy: {
      guide: {
        ideas: [
          R`$\pi_1(X,x_0)$ is the group of loops at $x_0$ up to homotopy **fixing endpoints**. A path $h$ from $x_0$ to $x_1$ gives $\pi_1(X,x_1)\cong\pi_1(X,x_0)$ by $[\gamma]\mapsto[h\gamma\bar h]$.`,
          R`A map $f$ induces $f_*$ with $(gf)_*=g_*f_*$. A homotopy equivalence induces an isomorphism on $\pi_1$, even when the homotopies move the basepoint.`,
          R`$\pi_1(S^1)\cong\Z$ by winding number, $\pi_1(S^n)=0$ for $n\ge2$, and $\pi_1(X\times Y)\cong\pi_1(X)\times\pi_1(Y)$.`,
          R`If $r:X\to A$ is a retraction ($ri=\id_A$), then $i_*$ is injective and $r_*$ is surjective. If $A$ is a deformation retract, $i_*$ is an isomorphism.`,
          R`For $X$ path-connected, **free** homotopy classes of loops correspond to conjugacy classes in $\pi_1(X)$.`,
        ],
        approach: [
          R`Simplify the space first: deformation retract it to a graph, a surface, a torus or a sphere.`,
          R`Write it as a product if possible, then use the product formula.`,
          R`To prove a map cannot exist, apply $\pi_1$ and find an impossible factorization, such as $\Z\to0\to\Z$ equal to the identity.`,
          R`To compute an induced map, follow generators: what loop does each generator become?`,
        ],
        ex: {
          q: R`Show that the boundary circle of the Möbius band $M$ is not a retract of $M$.`,
          s: [R`$M$ deformation retracts to its core, so $\pi_1(M)=\Z$.`, R`The boundary wraps twice around the core, so $i_*:\Z\to\Z$ is multiplication by $\pm2$.`, R`A retraction would give $r_*i_*=\id$. But $r_*$ is multiplication by some $k$, and $\pm2k=1$ has no integer solution.`],
          a: R`No retraction exists.`,
        },
        traps: [
          R`An injective map of spaces need not be injective on $\pi_1$: the circle sits inside the disk.`,
          R`Free homotopy is weaker than based homotopy. They agree only up to conjugation.`,
          R`A retract is not a deformation retract: a point is a retract of every nonempty space.`,
        ],
        fig: fig.draw(300, 170, [P.ellipse(150, 85, 130, 72, { c: 0 }), P.circle(150, 85, 24, { c: 0, dash: true }), P.text(150, 85, "hole", { size: 12 }), P.path("M52 85C70 10 225 5 232 85C225 165 70 160 52 85Z", { c: 1, w: 2.4 }), P.path("M52 85C62 50 92 48 96 80C92 112 62 118 52 85Z", { c: 2, w: 2.4 }), P.dot(52, 85, "x_0", { dx: -14, dy: 0 }), P.text(240, 70, "α", { c: 1 }), P.text(106, 82, "β", { c: 2 })], "Two loops in an annulus"),
        figcap: R`In an annulus, $\beta$ is null-homotopic. $\alpha$ goes round the hole and generates $\pi_1=\Z$.`,
      },
      qs: [
        (r) => {
          const m = r.nz(-5, 5), k = r.pick([-6, -4, -3, 3, 4, 6, 7].filter((x) => x !== m)), A = r.int(3, 6), B = r.int(1, A - 1);
          const z = (t) => [A * Math.cos(m * t) + B * Math.cos(k * t), A * Math.sin(m * t) + B * Math.sin(k * t)];
          let w = 0, p = z(0); for (let i = 1; i <= 4000; i++) { const c = z((2 * Math.PI * i) / 4000); w += Math.atan2(p[0] * c[1] - p[1] * c[0], p[0] * c[0] + p[1] * c[1]); p = c; }
          return {
            q: R`What integer in $\pi_1(\C\setminus\{0\})\cong\Z$ is represented by $\gamma(t)=${A}e^{${f.co(2 * m)}\pi it}+${f.co(B)}e^{${f.co(2 * k)}\pi it}$, $0\le t\le1$?`,
            a: m, v: w / (2 * Math.PI), hint: R`Compare the sizes of the two terms. Can you shrink the smaller one to $0$ without crossing the origin?`,
            why: [R`$H(s,t)=${A}e^{${f.co(2 * m)}\pi it}+${f.co(B)}s\,e^{${f.co(2 * k)}\pi it}$ is a homotopy through loops, and $|H|\ge${A}-${B}>0$, so it stays off the origin.`, R`At $s=0$ the loop is $${A}e^{${f.co(2 * m)}\pi it}$, with winding number $${m}$.`, R`The basepoint moves along the positive real axis, which is harmless because $\pi_1$ is abelian.`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`$\R^3$ minus a line`, R`$\Z$`, R`It retracts onto a circle around the line.`],
            [R`$\R^3$ minus a point`, R`$0$`, R`It retracts onto $S^2$, which is simply connected.`],
            [R`the sphere $S^2$ minus three points`, R`$F_2$`, R`Stereographic projection from one missing point gives a plane minus two points, which retracts onto $S^1\vee S^1$.`],
            [R`a torus minus one point`, R`$F_2$`, R`The square minus its center retracts onto its boundary, which glues up to $S^1\vee S^1$.`],
            [R`$\{(z,w)\in\C^2:zw\ne0\}$`, R`$\Z\times\Z$`, R`This is $\C^*\times\C^*\simeq S^1\times S^1$.`],
            [R`a solid torus $S^1\times D^2$`, R`$\Z$`, R`The disk factor is contractible, so it retracts onto the core circle.`],
            [R`$\R^4$ minus a line`, R`$0$`, R`It is homotopy equivalent to $S^2$, the unit sphere of the $3$-dimensional complement.`],
            [R`$S^1\times(\R^2\setminus\{0\})$`, R`$\Z\times\Z$`, R`The second factor retracts to $S^1$, so this is a torus up to homotopy.`],
          ]);
          return { q: R`What is the fundamental group of ${c[0]}?`, mc: [c[1], ...[R`$0$`, R`$\Z$`, R`$\Z\times\Z$`, R`$F_2$`].filter((x) => x !== c[1])], hint: R`Look for a deformation retract that is a sphere, a torus or a wedge of circles.`, why: [c[2], R`So $\pi_1$ is ${c[1]}. Here $F_2$ is free on two generators and is not abelian, unlike $\Z\times\Z$.`] };
        },
        (r) => {
          let M, D; do { M = [[r.int(-4, 4), r.int(-4, 4)], [r.int(-4, 4), r.int(-4, 4)]]; D = f.det(M); } while (Math.abs(D) < 2);
          return {
            lv: 2, q: R`$A=${f.mat(M)}$ acts on $T^2=\R^2/\Z^2$ by $f(x)=Ax$. What is the index of $f_*(\pi_1(T^2))$ in $\pi_1(T^2)$?`,
            a: Math.abs(D), v: index2([[M[0][0], M[1][0]], [M[0][1], M[1][1]]]),
            why: [R`The loop $t\mapsto tv$ with $v\in\Z^2$ goes to $t\mapsto tAv$, so $f_*$ is $A$ acting on $\pi_1(T^2)=\Z^2$.`, R`The index of the sublattice $A\Z^2$ is the area of its fundamental parallelogram, $|\det A|$.`, R`$\det A=${D}$, so the index is $${Math.abs(D)}$.`],
          };
        },
        {
          lv: 2, q: R`In which cases is $A$ a retract of $X$?`,
          multi: [[R`$X=S^1\times S^1$, $A=S^1\times\{x_0\}$`, true], [R`$X$ = Möbius band, $A$ = its core circle`, true], [R`$X$ = Möbius band, $A$ = its boundary circle`, false], [R`$X=S^2$, $A$ = the equator`, false], [R`$X=S^1\vee S^1$, $A$ = one of the circles`, true]],
          hint: R`A retraction forces $i_*:\pi_1(A)\to\pi_1(X)$ to have a left inverse.`,
          why: [R`Retractions exist in three cases: project the torus to a factor, push the Möbius band onto its core, or collapse the other circle of the wedge to the basepoint.`, R`For the boundary of the Möbius band, $i_*$ is $\times(\pm2)$ on $\Z$, which has no left inverse.`, R`For the equator, $i_*:\Z\to\pi_1(S^2)=0$ is not injective.`],
        },
        {
          lv: 2, q: R`**Claim:** $\pi_1(S^2)$ contains a copy of $\Z$. Which step of the argument fails?`,
          mc: [R`The equator $A\subset S^2$ is homeomorphic to $S^1$, so $\pi_1(A)\cong\Z$`, R`The inclusion $i:A\to S^2$ is continuous, so it induces a homomorphism $i_*$`, R`Since $i$ is injective, $i_*$ is injective`, R`The image of an injective homomorphism from $\Z$ is isomorphic to $\Z$`], keep: true, ans: 2,
          hint: R`Which property of a map does not survive when you apply $\pi_1$?`,
          why: [R`$i_*$ injective would mean: a loop in $A$ that is null-homotopic in $S^2$ is already null-homotopic in $A$.`, R`A null-homotopy in $S^2$ may leave $A$. The equator contracts over the north pole.`, R`The other steps are fine. So step 3 is the false one, and $i_*$ is the zero map.`],
        },
        (r) => {
          const n = r.int(3, 12), odd = n % 2, els = []; for (let k = 0; k < n; k++) els.push([k, 1], [k, -1]);
          /* (k,s): x -> s x + k on Z/n */
          const mul = (a, b) => [f.mod(a[0] + a[1] * b[0], n), a[1] * b[1]], inv = (a) => [f.mod(-a[1] * a[0], n), a[1]], seen = new Set(); let cl = 0;
          els.forEach((x) => { if (seen.has(x.join())) return; cl++; els.forEach((g) => seen.add(mul(mul(g, x), inv(g)).join())); });
          return {
            lv: 3, q: R`$X$ is path-connected and $\pi_1(X)$ is the dihedral group of order $${2 * n}$ (symmetries of a regular $${n}$-gon). How many free homotopy classes of maps $S^1\to X$ are there?`,
            a: odd ? (n + 3) / 2 : (n + 6) / 2, v: cl,
            hint: R`Dropping the basepoint condition replaces elements of $\pi_1$ by conjugacy classes.`,
            why: [R`Free homotopy classes of loops are conjugacy classes of $\pi_1(X)$, so count classes in the dihedral group with rotation $\rho$ and reflections.`, odd ? R`Rotations: $\{1\}$ and $${(n - 1) / 2}$ class${n === 3 ? '' : 'es'} $\{\rho^k,\rho^{-k}\}$. The reflections form a single class because $${n}$ is odd.` : R`Rotations: $\{1\}$, $\{\rho^{${n / 2}}\}$ and $${n / 2 - 1}$ class${n === 4 ? '' : 'es'} $\{\rho^k,\rho^{-k}\}$. The reflections split into two classes because $${n}$ is even.`, R`Total: $${odd ? `1+${(n - 1) / 2}+1=${(n + 3) / 2}` : `2+${n / 2 - 1}+2=${(n + 6) / 2}`}$.`],
          };
        },
        {
          lv: 2, q: R`Put the proof of Brouwer's theorem for the disk in order: every continuous $f:D^2\to D^2$ has a fixed point.`,
          order: [R`Suppose $f(x)\ne x$ for every $x\in D^2$`, R`Let $r(x)$ be the point where the ray from $f(x)$ through $x$ leaves the disk`, R`This $r:D^2\to S^1$ is continuous and fixes every point of $S^1$, so $ri=\id_{S^1}$`, R`Then $\id_\Z=r_*i_*$ factors through $\pi_1(D^2)$`, R`Since $\pi_1(D^2)=0$, $\id_\Z$ is the zero map: contradiction`],
          why: [R`The assumption is needed before the ray can be defined: two distinct points determine it.`, R`Being a retraction is what gives $r_*i_*=\id$, and only then does $\pi_1(D^2)=0$ give the contradiction.`],
        },
        {
          lv: 3, q: R`Prove that if $G$ is a topological group with identity $e$, then $\pi_1(G,e)$ is abelian.`,
          proof: {
            model: [R`For loops $\alpha,\beta$ at $e$, define the pointwise product $(\alpha\cdot\beta)(t)=\alpha(t)\beta(t)$, again a loop at $e$. Write $\alpha*\beta$ for concatenation and $c$ for the constant loop.`, R`If $\alpha\simeq\alpha'$ and $\beta\simeq\beta'$ via based homotopies $H,K$, then $H(s,t)K(s,t)$ is a based homotopy $\alpha\cdot\beta\simeq\alpha'\cdot\beta'$. So $\cdot$ is well defined on $\pi_1(G,e)$.`, R`Checking $t\le\frac12$ and $t\ge\frac12$ separately gives $(\alpha*c)\cdot(c*\beta)=\alpha*\beta$, since in each half one factor is $e$. Likewise $(c*\alpha)\cdot(\beta*c)=\beta*\alpha$.`, R`Since $\alpha*c\simeq\alpha\simeq c*\alpha$ and $\beta*c\simeq\beta\simeq c*\beta$, both products are homotopic to $\alpha\cdot\beta$.`, R`Hence $[\alpha][\beta]=[\alpha\cdot\beta]=[\beta][\alpha]$, so $\pi_1(G,e)$ is abelian.`],
            rubric: [R`Introduces pointwise multiplication and shows it respects homotopy`, R`Compares it with concatenation, using constant loops on one half`, R`Gets both $\alpha*\beta$ and $\beta*\alpha$ homotopic to the same loop`],
          },
        },
      ],
    },

    vankampen: {
      guide: {
        ideas: [
          R`**Van Kampen.** Let $X=\bigcup A_\alpha$ with each $A_\alpha$ open, path-connected and containing $x_0$. If all $A_\alpha\cap A_\beta$ are path-connected, $*_\alpha\pi_1(A_\alpha)\to\pi_1(X)$ is onto.`,
          R`If all triple intersections are path-connected too, the kernel is the normal subgroup generated by the words $i_{\alpha\beta}(\omega)\,i_{\beta\alpha}(\omega)^{-1}$, $\omega\in\pi_1(A_\alpha\cap A_\beta)$.`,
          R`For two sets: $\pi_1(U\cup V)=\pi_1(U)*_{\pi_1(U\cap V)}\pi_1(V)$.`,
          R`Attaching a $2$-cell to a path-connected space along $\gamma$ kills the normal closure of $[\gamma]$. Attaching cells of dimension $\ge3$ changes nothing.`,
          R`$\pi_1(\Sigma_g)=\langle a_i,b_i\mid\prod_{i=1}^g[a_i,b_i]\rangle$, and for the nonorientable surface $\pi_1(N_k)=\langle a_1,\dots,a_k\mid a_1^2\cdots a_k^2\rangle$.`,
        ],
        approach: [
          R`If $X$ is a CW complex: generators are the edges outside a maximal tree, and relations are the boundary words of the $2$-cells.`,
          R`Otherwise choose open $U,V$ and check that $U\cap V$ is path-connected **before** writing anything down.`,
          R`Write a generator of $\pi_1(U\cap V)$ once in $\pi_1(U)$ and once in $\pi_1(V)$, then set them equal.`,
          R`To tell two presentations apart, abelianize, or map to a small group you know.`,
        ],
        ex: {
          q: R`Find $\pi_1$ of the Klein bottle from its square, and its abelianization.`,
          s: [R`All four corners are glued together, so the edges form $S^1\vee S^1$ with $\pi_1=\langle a,b\rangle$.`, R`The $2$-cell is attached along $aba^{-1}b$, so $\pi_1(K)=\langle a,b\mid aba^{-1}b\rangle$.`, R`Abelianizing turns the relation into $2b=0$.`],
          a: R`$\langle a,b\mid aba^{-1}b\rangle$, with $H_1=\Z\oplus\Z/2$`,
          fig: pgon(W("a b a' b")),
        },
        traps: [
          R`If $U\cap V$ is disconnected the theorem does not apply. That is why two arcs covering a circle give no contradiction.`,
          R`The relation is killed up to **normal** closure, not just the subgroup it generates.`,
          R`$\pi_1(X\vee Y)=\pi_1(X)*\pi_1(Y)$ needs the basepoints to have contractible neighborhoods (true for CW complexes).`,
        ],
        fig: fig.cd([["π_1(U∩V)", "π_1(U)"], ["π_1(V)", "π_1(X)"]], [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]], { cw: 130 }),
        figcap: R`Van Kampen says this square is a pushout of groups.`,
      },
      qs: [
        (r) => {
          const g = r.int(2, 6), p = g * r.int(1, 4), q = g * r.int(1, 5), d = f.gcd(p, q);
          let k = 1; for (let i = 1; i <= p * q; i++) { let ok = false; for (let x = 0; x < q; x++) if (f.mod(i - x * p, q) === 0) ok = true; if (ok) { k = i; break; } }
          return {
            q: R`Attach two disks to $S^1$, one along $z\mapsto z^{${p}}$ and one along $z\mapsto z^{${q}}$. The fundamental group of the result is cyclic of what order?`, a: d, v: k,
            why: [R`$\pi_1(S^1)=\langle a\rangle$, and the two cells add the relations $a^{${p}}=1$ and $a^{${q}}=1$.`, R`The subgroup of $\Z$ generated by $${p}$ and $${q}$ is $${d}\Z$, since $\gcd(${p},${q})=${d}$.`, R`So $\pi_1=\Z/${d}$${d === 1 ? ", the trivial group" : ""}.`],
          };
        },
        (r) => {
          const k = r.pick([0, 1, 2]), n = r.int(2, 8);
          const c = [
            [R`$\R^3$ minus $${n}$ distinct lines through the origin`, 2 * n - 1, 2 - 2 * n, [R`Radial projection retracts it onto $S^2$ minus the $${2 * n}$ points where the lines hit the sphere.`, R`A sphere minus $${2 * n}$ points is a plane minus $${2 * n - 1}$ points, which retracts to a wedge of $${2 * n - 1}$ circles.`]],
            [R`a torus minus $${n}$ points`, n + 1, -n, [R`Removing a point from each of $${n}$ faces of a cell structure lets the surface retract to its $1$-skeleton, a graph.`, R`That graph has $\chi=\chi(T^2)-${n}=${-n}$, so its group is free of rank $1-\chi=${n + 1}$.`]],
            [R`the complete graph on $${n + 1}$ vertices`, f.binom(n + 1, 2) - n, n + 1 - f.binom(n + 1, 2), [R`Collapse a maximal tree, which has $${n}$ edges. Each remaining edge becomes a circle.`, R`There are $\binom{${n + 1}}2=${f.binom(n + 1, 2)}$ edges, so $${f.binom(n + 1, 2)}-${n}=${f.binom(n + 1, 2) - n}$ circles remain.`]],
          ][k];
          return { lv: 2, q: R`$\pi_1$ of ${c[0]} is a free group. What is its rank?`, a: c[1], v: 1 - c[2], why: c[3] };
        },
        (r) => {
          let M, D; do { M = [[r.nz(-5, 5), r.nz(-5, 5)], [r.nz(-5, 5), r.nz(-5, 5)]]; D = f.det(M); } while (!D);
          const w = ([p, q]) => "a" + (p === 1 ? "" : `^{${p}}`) + "b" + (q === 1 ? "" : `^{${q}}`);
          return {
            lv: 2, q: R`Attach two $2$-cells to $S^1_a\vee S^1_b$ along $${w(M[0])}$ and $${w(M[1])}$. What is the order of the abelianization of $\pi_1$?`, a: Math.abs(D), v: index2(M),
            why: [R`$\pi_1=\langle a,b\mid ${w(M[0])},\ ${w(M[1])}\rangle$.`, R`Abelianized, this is $\Z^2$ modulo the rows of $${f.mat(M)}$.`, R`The determinant is $${D}\ne0$, so the quotient is finite of order $${Math.abs(D)}$.`],
          };
        },
        (r) => {
          let p, q; do { p = r.int(2, 7); q = r.int(3, 9); } while (p >= q || f.gcd(p, q) !== 1);
          return {
            lv: 2, q: R`The $(${p},${q})$ torus knot lies on the torus splitting $S^3$ into two solid tori. Thickening slightly, $S^3\setminus K$ is the union of two open sets $\simeq S^1$ meeting in an annulus. What is $\pi_1(S^3\setminus K)$?`,
            mc: [R`$\langle a,b\mid a^{${p}}=b^{${q}}\rangle$`, R`$\langle a,b\mid a^{${p}}=b^{${q}}=1\rangle$`, R`$\langle a,b\mid ab=ba\rangle$`, R`$\langle a,b\mid (ab)^{${p * q}}=1\rangle$`],
            hint: R`The core of the annulus runs parallel to the knot. How often does it wrap around each solid torus?`,
            why: [R`$\pi_1$ of the two pieces is $\langle a\rangle$ and $\langle b\rangle$, generated by the core circles.`, R`The annulus is the torus minus $K$. Its core is parallel to $K$, so it is $a^{${p}}$ in one solid torus and $b^{${q}}$ in the other.`, R`Van Kampen identifies these two words and adds no other relation: $a^{${p}}=b^{${q}}$.`],
          };
        },
        {
          lv: 2, q: R`**Claim:** $\pi_1(S^1)=0$. Which step fails?`,
          mc: [R`Cover $S^1$ by two overlapping open arcs $U$ and $V$`, R`Each arc is contractible, so $\pi_1(U)=\pi_1(V)=0$`, R`By van Kampen, $\pi_1(S^1)$ is a quotient of $\pi_1(U)*\pi_1(V)$`, R`A quotient of the trivial group is trivial`], keep: true, ans: 2,
          fig: fig.draw(220, 150, [P.arc(110, 75, 48, -25, 205, { c: 1, w: 3 }), P.arc(110, 75, 56, 155, 385, { c: 2, w: 3 }), P.text(110, 14, "U", { c: 1 }), P.text(110, 143, "V", { c: 2 })], "Circle covered by two arcs"),
          why: [R`Van Kampen needs $x_0\in U\cap V$ and $U\cap V$ **path-connected**.`, R`Two arcs covering a circle overlap in two disjoint arcs, so the hypothesis fails and step 3 is unjustified.`, R`The generator of $\pi_1(S^1)$ passes through both components, so it is not a product of loops lying in $U$ or $V$.`],
        },
        {
          lv: 2, q: R`Which statements are correct?`,
          multi: [[R`Attaching a $3$-cell to a path-connected CW complex does not change $\pi_1$`, true], [R`Every group is $\pi_1$ of some $2$-dimensional CW complex`, true], [R`$\pi_1$ of a finite CW complex is always a finite group`, false], [R`If $X,Y$ are connected CW complexes with nontrivial $\pi_1$, then $\pi_1(X\vee Y)$ is nonabelian`, true], [R`Attaching a $2$-cell along a null-homotopic loop makes $\pi_1$ smaller`, false]],
          why: [R`A $3$-cell meets the space in $S^2\times(0,1)$, which is simply connected, so no generators or relations appear.`, R`Given a presentation, take a wedge of circles for generators and attach a disk per relation. Finite complexes give **finitely presented** groups, such as $\Z$, not finite ones.`, R`A free product of two nontrivial groups is never abelian. Killing a trivial element changes nothing.`],
        },
        (r) => {
          const k = r.int(2, 4), m = r.int(2, 6); let n = 0;
          for (let i = 0; i < m ** k; i++) { let s = 0, x = i; for (let j = 0; j < k; j++) { s += x % m; x = Math.floor(x / m); } if ((2 * s) % m === 0) n++; }
          const g = f.gcd(2, m);
          return {
            lv: 3, q: R`$N_{${k}}$ is the connected sum of $${k}$ projective planes. How many homomorphisms $\pi_1(N_{${k}})\to\Z/${m}$ are there?`, a: m ** (k - 1) * g, v: n,
            hint: R`A homomorphism is a choice of image for each generator satisfying the single relation.`,
            why: [R`$\pi_1(N_{${k}})=\langle a_1,\dots,a_{${k}}\mid a_1^2\cdots a_{${k}}^2\rangle$. Choose images $x_i\in\Z/${m}$ with $2(x_1+\dots+x_{${k}})=0$.`, R`The sum $s=x_1+\dots+x_{${k}}$ must satisfy $2s\equiv0\pmod{${m}}$, which has $\gcd(2,${m})=${g}$ solution${g > 1 ? "s" : ""}.`, R`For each $s$, all images but the last are free: $${g}\cdot${m}^{${k - 1}}=${m ** (k - 1) * g}$.`],
          };
        },
        {
          lv: 3, q: R`Prove that the fundamental group of the closed orientable surface $\Sigma_2$ of genus $2$ is not abelian. (You may use its standard presentation.)`,
          proof: {
            model: [R`$\pi_1(\Sigma_2)=\langle a_1,b_1,a_2,b_2\mid[a_1,b_1][a_2,b_2]\rangle$: the octagon gives one $0$-cell, four $1$-cells and one $2$-cell attached along this word.`, R`Let $F$ be free on $x,y$. Define $\varphi$ on generators by $a_1\mapsto x$, $b_1\mapsto1$, $a_2\mapsto y$, $b_2\mapsto1$.`, R`The relator maps to $[x,1][y,1]=1$, so $\varphi$ extends to a homomorphism $\pi_1(\Sigma_2)\to F$.`, R`$\varphi$ is onto since $x,y$ are in its image. If $\pi_1(\Sigma_2)$ were abelian, its quotient $F$ would be abelian.`, R`But $xy\ne yx$ in $F$ (distinct reduced words). So $\pi_1(\Sigma_2)$ is not abelian.`],
            rubric: [R`States the presentation with its source`, R`Defines a map on generators and **checks the relator** goes to the identity`, R`Concludes from surjectivity onto a nonabelian group`],
          },
        },
      ],
    },

    covering: {
      guide: {
        ideas: [
          R`A covering $p:\tilde X\to X$ lifts paths uniquely once the starting point is chosen, and lifts homotopies. So $p_*$ is injective on $\pi_1$.`,
          R`**Lifting criterion.** Let $Y$ be path-connected and locally path-connected. Then $g:(Y,y_0)\to(X,x_0)$ lifts to $(\tilde X,\tilde x_0)$ iff $g_*\pi_1(Y,y_0)\subseteq p_*\pi_1(\tilde X,\tilde x_0)$.`,
          R`**Classification.** If $X$ is path-connected, locally path-connected and semilocally simply connected, connected covers up to isomorphism correspond to **conjugacy classes** of subgroups $H\le\pi_1(X)$. The number of sheets is $[\pi_1(X):H]$.`,
          R`The deck group is $N(H)/H$. The cover is **normal** (deck group transitive on fibers) iff $H$ is a normal subgroup.`,
          R`An $n$-sheeted cover of a finite CW complex has $\chi(\tilde X)=n\chi(X)$.`,
        ],
        approach: [
          R`Turn covers into algebra: subgroups, or actions of $\pi_1(X)$ on the fiber by lifting loops.`,
          R`For a wedge of circles, a cover is a graph where each vertex has one edge of each label going in and one going out.`,
          R`To show a map is null-homotopic, lift it to a contractible cover.`,
          R`For the type of a covering surface, use $\chi$ and orientability.`,
        ],
        ex: {
          q: R`Show that every map $f:S^2\to T^2$ is null-homotopic.`,
          s: [R`$\pi_1(S^2)=0$ and $S^2$ is locally path-connected, so $f$ lifts to $\tilde f:S^2\to\R^2$.`, R`$\R^2$ is contractible, so $\tilde f$ is homotopic to a constant by some $H_t$.`, R`$p\circ H_t$ is a homotopy from $f=p\tilde f$ to a constant.`],
          a: R`Null-homotopic`,
        },
        traps: [
          R`A local homeomorphism need not be a covering: restrict $\R\to S^1$ to $(0,2)$.`,
          R`Subgroups classify covers **with basepoint**. Without it you only get conjugacy classes.`,
          R`Deck transformations fix no point unless they are the identity, so the deck group can be smaller than the number of sheets but never larger (connected covers).`,
        ],
        fig: cover([1, 0], [0, 1]),
        figcap: R`The double cover of $S^1_a\vee S^1_b$ for $H=\langle a^2,b,aba^{-1}\rangle$, free of rank $3$.`,
      },
      qs: [
        (r) => {
          const g = r.int(2, 6), n = r.int(2, 7), h = n * (g - 1) + 1;
          return {
            q: R`A connected surface covers the closed orientable surface of genus $${g}$ with $${n}$ sheets. What is its genus?`, a: h, v: (2 - num.sum(() => 2 - 2 * g, 1, n)) / 2,
            why: [R`A cover of an orientable surface is orientable, and a finite cover of a closed surface is closed.`, R`$\chi$ multiplies: $2-2h=${n}(2-2\cdot${g})=${n * (2 - 2 * g)}$.`, R`So $h=${h}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), n = r.int(2, 9);
          return {
            q: R`A subgroup of index $${n}$ in the free group $F_{${k}}$ is free. What is its rank?`, a: n * (k - 1) + 1, v: n * k - (n - 1),
            hint: R`Realize $F_{${k}}$ as $\pi_1$ of a graph and pass to the cover.`,
            why: [R`$F_{${k}}=\pi_1$ of a wedge of $${k}$ circles, with $\chi=1-${k}=${1 - k}$.`, R`The corresponding cover is a connected graph with $${n}$ vertices and $${n * k}$ edges.`, R`Its group is free of rank $1-\chi=1-(${n}-${n * k})=${n * (k - 1) + 1}$.`],
          };
        },
        {
          lv: 2, q: R`Which of these maps lift through the given covering?`,
          multi: [[R`$\R P^2\to S^1$ (any map), through $\R\to S^1$`, true], [R`$S^1\to S^1$, $z\mapsto z^6$, through $z\mapsto z^2$`, true], [R`$S^1\to S^1$, $z\mapsto z^6$, through $z\mapsto z^4$`, false], [R`The projection $T^2\to S^1$, through $\R\to S^1$`, false], [R`$S^3\to\R P^3$ (any map), through $S^3\to\R P^3$`, true]],
          why: [R`Apply the criterion $g_*\pi_1(Y)\subseteq p_*\pi_1(\tilde X)$.`, R`$\Z/2\to\Z$ is zero, so $\R P^2\to S^1$ lifts. $S^3$ is simply connected, so anything from it lifts.`, R`$6\Z\subseteq2\Z$ but $6\Z\not\subseteq4\Z$.`, R`The projection $T^2\to S^1$ is onto on $\pi_1$, while $\pi_1(\R)=0$.`],
        },
        (r) => {
          const n = r.int(3, 4), S = perms(n); let A, B, G;
          do { A = r.pick(S); B = r.pick(S); G = closure([A, B]); } while (new Set(G.map((g) => g[0])).size < n);
          const id = [...Array(n).keys()].join(), com = S.filter((t) => comp(t, A).join() === comp(A, t).join() && comp(t, B).join() === comp(B, t).join());
          const st = G.filter((g) => g[0] === 0), fx = [...Array(n).keys()].filter((x) => st.every((g) => g[x] === x)).length, d = com.length;
          return {
            lv: 3, fig: cover(A, B), q: R`A connected $${n}$-sheeted cover of $S^1_a\vee S^1_b$ is shown. Lifting $a$ permutes the sheets by $${cyc(A)}$ and $b$ by $${cyc(B)}$. How many deck transformations are there?`, a: d, v: fx,
            hint: R`A deck transformation is a symmetry of the graph that keeps labels and arrows. It is determined by where vertex $1$ goes.`,
            why: [R`Deck transformations are the permutations of the sheets that commute with both $${cyc(A)}$ and $${cyc(B)}$.`, R`Because the cover is connected, each is determined by the image of sheet $1$, so there are at most $${n}$. Try each image and propagate along the edges.`, R`The ones that work: $${com.map((t) => (t.join() === id ? "\\id" : cyc(t))).join(",\\ ")}$. That is $${d}$, so the cover is ${d === n ? "normal" : "not normal"}.`],
          };
        },
        (r) => {
          const t = r.pick(["w", "s", "n"]), k = r.int(t === "s" ? 1 : 2, t === "s" ? 3 : 6), d = t === "s" ? 2 * k : k;
          const nm = t === "w" ? R`the wedge of $${k}$ circles` : t === "s" ? R`the closed orientable surface of genus $${k}$` : R`the connected sum of $${k}$ projective planes`;
          let c = 0; for (let i = 1; i < 2 ** d; i++) c++;
          return {
            lv: 2, q: R`How many connected $2$-sheeted covers does ${nm} have, up to isomorphism of covers?`, a: 2 ** d - 1, v: c,
            hint: R`Index-$2$ subgroups are kernels of surjections onto $\Z/2$.`,
            why: [R`An index-$2$ subgroup is normal and is the kernel of exactly one surjection $\pi_1\to\Z/2$.`, R`$\pi_1$ has $${d}$ generators, and ${t === "w" ? "there are no relations" : "the relation maps to $0$ in $\\Z/2$ automatically"}, so there are $2^{${d}}$ homomorphisms to $\Z/2$.`, R`Remove the trivial one: $2^{${d}}-1=${2 ** d - 1}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 14), dv = []; for (let i = 1; i <= n; i++) if (n % i === 0) dv.push(i);
          let c = 0; for (let a = 1; a <= n; a++) for (let d = 1; d <= n; d++) if (a * d === n) for (let b = 0; b < d; b++) c++;
          const s = dv.reduce((x, y) => x + y, 0);
          return {
            lv: 3, q: R`How many connected $${n}$-sheeted covers of the torus are there, up to isomorphism of covers?`, a: s, v: c,
            hint: R`$\pi_1(T^2)=\Z^2$ is abelian, so conjugacy plays no role. Count sublattices of index $${n}$.`,
            why: [R`Each sublattice of $\Z^2$ of index $${n}$ has a unique basis $(a,b),(0,d)$ with $a,d>0$, $ad=${n}$ and $0\le b<d$.`, R`For each divisor $d$ of $${n}$ there are $d$ choices of $b$.`, R`The total is the sum of divisors: $${dv.join("+")}=${s}$.`],
          };
        },
        {
          lv: 2, q: R`Order the proof that a connected $X$ with $\pi_1(X)$ **finite** (and $X$ locally path-connected) has only null-homotopic maps $f:X\to S^1$.`,
          order: [R`$f_*:\pi_1(X)\to\pi_1(S^1)=\Z$ has finite image`, R`$\Z$ has no nontrivial finite subgroups, so $f_*=0$`, R`By the lifting criterion, $f=p\tilde f$ with $\tilde f:X\to\R$`, R`$\tilde f_t=(1-t)\tilde f$ is a homotopy from $\tilde f$ to a constant`, R`$p\tilde f_t$ is a homotopy from $f$ to a constant`],
          why: [R`The group theory ($f_*=0$) has to come first: it is the hypothesis of the lifting criterion.`, R`The contraction happens upstairs in $\R$, then is pushed down by $p$.`],
        },
        {
          lv: 3, q: R`Prove: a subgroup $H$ of finite index $n$ in the free group $F_k$ is free of rank $n(k-1)+1$.`,
          proof: {
            model: [R`Let $X$ be a wedge of $k$ circles, so $\pi_1(X,x_0)\cong F_k$. $X$ is a connected CW complex, so the classification of covers applies: there is a connected cover $p:\tilde X\to X$ with $p_*\pi_1(\tilde X)=H$, with $[F_k:H]=n$ sheets.`, R`Cells lift to covers, so $\tilde X$ is a graph. It has $n$ vertices (over $x_0$) and $nk$ edges ($n$ over each circle).`, R`A connected graph has a maximal tree $T$, which is contractible. Collapsing $T$ is a homotopy equivalence onto a wedge of circles, one per edge outside $T$. So $\pi_1(\tilde X)$ is free.`, R`A tree on $n$ vertices has $n-1$ edges, so the rank is $nk-(n-1)=n(k-1)+1$.`, R`Since $p_*$ is injective, $H=p_*\pi_1(\tilde X)\cong\pi_1(\tilde X)$ is free of that rank.`],
            rubric: [R`Produces the $n$-sheeted cover from the classification theorem`, R`Explains why the cover is a graph and counts its vertices and edges`, R`Uses a maximal tree to get freeness and the rank`, R`Uses injectivity of $p_*$ to transfer the result to $H$`],
          },
        },
      ],
    },

    homology: {
      guide: {
        ideas: [
          R`A chain complex has $\partial_n\partial_{n+1}=0$, and $H_n=\ker\partial_n/\im\partial_{n+1}$: cycles modulo boundaries.`,
          R`$\partial[v_0,\dots,v_n]=\sum_i(-1)^i[v_0,\dots,\hat v_i,\dots,v_n]$. Singular homology uses maps $\Delta^n\to X$, and agrees with simplicial homology for $\Delta$-complexes.`,
          R`Homotopic maps induce equal maps on $H_*$, so $H_*$ depends only on homotopy type. The proof builds $P$ with $\partial P+P\partial=g_\#-f_\#$.`,
          R`$H_0(X)$ is free on the path components. For $X$ path-connected, $H_1(X)\cong\pi_1(X)^{ab}$.`,
          R`Reduced homology $\tilde H_n$ removes one $\Z$ from $H_0$. Then $\tilde H_*(\text{point})=0$ and $\tilde H_k(S^n)=\Z$ only for $k=n$.`,
        ],
        approach: [
          R`List the chain groups and write each $\partial$ as an integer matrix.`,
          R`Betti numbers: $b_n=\dim C_n-\rank\partial_n-\rank\partial_{n+1}$.`,
          R`Torsion in $H_n$: take the Smith normal form of $\partial_{n+1}$. Diagonal entries $d>1$ give summands $\Z/d$.`,
          R`Check with $\chi=\sum(-1)^n\dim C_n=\sum(-1)^nb_n$.`,
        ],
        ex: {
          q: R`Compute $H_*(\R P^2)$ from the square with boundary word $abab$.`,
          s: [R`Corners glue to two vertices $v,w$, both edges run between them, and there is one face $U$.`, R`$\partial a=w-v$ and $\partial b=v-w$, so $\ker\partial_1=\langle a+b\rangle$.`, R`$\partial U=2(a+b)$, which is injective, so $H_2=0$ and $H_1=\langle a+b\rangle/\langle2(a+b)\rangle$.`],
          a: R`$H_0=\Z,\ H_1=\Z/2,\ H_2=0$`, fig: pgon(W("a b a b"), { mid: "U" }),
        },
        traps: [
          R`$H_n$ over $\Z$ is more than its rank. Torsion is invisible over $\Q$.`,
          R`An injective map of spaces can be zero on homology.`,
          R`Equal homology does not imply homotopy equivalent: compare $T^2$ with $S^1\vee S^1\vee S^2$.`,
        ],
        fig: fig.shape({ pts: { "v_0": [0, 0], "v_1": [4, 0], "v_2": [2, 3] }, polys: [["v_0", "v_1", "v_2"]], segs: [["v_0", "v_1", { arrow: true }], ["v_1", "v_2", { arrow: true }], ["v_0", "v_2", { arrow: true }]] }),
        figcap: R`$\partial[v_0,v_1,v_2]=[v_1,v_2]-[v_0,v_2]+[v_0,v_1]$. Going round counter-clockwise, $[v_0,v_2]$ is traversed backwards, hence the minus sign.`,
      },
      qs: [
        (r) => {
          const r1 = r.int(1, 4), r2 = r.int(1, 4), b0 = r.int(1, 3), b1 = r.int(0, 4), b2 = r.int(0, 3), c0 = b0 + r1, c1 = b1 + r1 + r2, c2 = b2 + r2;
          return {
            q: R`A finite complex has chain groups $0\to\Z^{${c2}}\xrightarrow{\partial_2}\Z^{${c1}}\xrightarrow{\partial_1}\Z^{${c0}}\to0$ with $\rank\partial_2=${r2}$ and $\rank\partial_1=${r1}$. Find the Betti numbers.`,
            a: [b0, b1, b2], labels: ["b_0", "b_1", "b_2"], v: [c0 - r1, c1 - r1 - r2, c2 - r2],
            why: [R`$b_n=\dim\ker\partial_n-\rank\partial_{n+1}$.`, R`$b_0=${c0}-${r1}=${b0}$. $b_1=(${c1}-${r1})-${r2}=${b1}$. $b_2=${c2}-${r2}=${b2}$.`, R`Check: $\chi=${c0}-${c1}+${c2}=${c0 - c1 + c2}$ and $b_0-b_1+b_2=${b0 - b1 + b2}$.`],
          };
        },
        (r) => {
          const p = r.nz(-5, 5); let q; do q = r.nz(-5, 5); while (p + q === 0);
          const bd = (c) => { const b = [0, 0, 0, 0]; c.forEach(([k, i, j]) => { b[j] += k; b[i] -= k; }); return b.every((x) => x === 0); };
          return {
            q: R`In the oriented graph shown, for which $x,y,z$ is $c=${f.lc([p, q], ["[v_0,v_1]", "[v_0,v_2]"])}+x[v_0,v_3]+y[v_1,v_3]+z[v_2,v_3]$ a cycle?`,
            fig: fig.graph({ "v_0": [0, 0.5], "v_1": [0.5, 0], "v_2": [0.5, 1], "v_3": [1, 0.5] }, [["v_0", "v_1"], ["v_0", "v_2"], ["v_0", "v_3"], ["v_1", "v_3"], ["v_2", "v_3"]], { directed: true }),
            a: [-(p + q), p, q], labels: ["x", "y", "z"], v: bd([[p, 0, 1], [q, 0, 2], [-(p + q), 0, 3], [p, 1, 3], [q, 2, 3]]) ? [-(p + q), p, q] : false,
            hint: R`$\partial[v_i,v_j]=v_j-v_i$. Collect the coefficient of each vertex.`,
            why: [R`Coefficient of $v_1$ in $\partial c$: $${p}-y=0$, so $y=${p}$. Coefficient of $v_2$: $${q}-z=0$, so $z=${q}$.`, R`Coefficient of $v_0$: $-(${p})-(${q})-x=0$, so $x=${-(p + q)}$.`, R`The coefficient of $v_3$ is $x+y+z=0$, as it must be. These cycles form $H_1$ of the graph, of rank $2$.`],
          };
        },
        (r) => {
          let M, D, d1; do { M = [[r.int(-6, 6), r.int(-6, 6)], [r.int(-6, 6), r.int(-6, 6)]]; if (r.bool()) M = M.map((w) => w.map((x) => 2 * Math.round(x / 2))); D = Math.abs(f.det(M)); d1 = M.flat().filter((x) => x).reduce((g, x) => f.gcd(g, x), 0); } while (D < 2 || D > 60);
          const T = [[M[0][0], M[1][0]], [M[0][1], M[1][1]]]; let e = 1; while (!(inLat(T, e, 0) && inLat(T, 0, e))) e++;
          return {
            lv: 2, q: R`A chain complex has $\partial_1=0$, $C_1=\Z^2$, and $\partial_2:\Z^2\to\Z^2$ given by $${f.mat(M)}$. Then $H_1\cong\Z/d_1\oplus\Z/d_2$ with $d_1\mid d_2$. Find $d_1,d_2$. ($\Z/1=0$.)`,
            a: [d1, D / d1], labels: ["d_1", "d_2"], v: [index2(T) / e, e],
            hint: R`$d_1$ is the gcd of the entries and $d_1d_2=|\det|$.`,
            why: [R`$H_1=\coker\partial_2$, read off from the Smith normal form.`, R`The gcd of the entries is $d_1=${d1}$.`, R`$|\det|=${D}=d_1d_2$, so $d_2=${D / d1}$ and $H_1\cong${d1 === 1 ? Zn(D) : Zn(d1) + R`\oplus` + Zn(D / d1)}$.`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`the symmetric group $S_3$`, R`\Z/2`, R`The commutator subgroup of $S_3$ is $A_3$, and $S_3/A_3=\Z/2$.`],
            [R`the quaternion group $Q_8$`, R`\Z/2\oplus\Z/2`, R`The commutator subgroup is $\{\pm1\}$, and $Q_8/\{\pm1\}$ has order $4$ with every element of order at most $2$.`],
            [R`the alternating group $A_5$`, "0", R`$A_5$ is simple and nonabelian, so it equals its commutator subgroup.`],
            [R`the trefoil group $\langle a,b\mid a^2=b^3\rangle$`, R`\Z`, R`Abelianized, $2a=3b$ in $\Z^2$. The vector $(2,-3)$ is primitive, so the quotient is $\Z$.`],
            [R`the alternating group $A_4$`, R`\Z/3`, R`The commutator subgroup is the Klein four-group, with quotient of order $3$.`],
            [R`$\langle a,b\mid aba^{-1}b\rangle$`, R`\Z\oplus\Z/2`, R`Abelianized, the relation is $2b=0$ while $a$ is free.`],
            [R`$\Z/4*\Z/2$`, R`\Z/4\oplus\Z/2`, R`Abelianizing a free product gives the direct sum of the abelianizations.`],
          ]);
          const pool = [R`\Z/2`, R`\Z/2\oplus\Z/2`, "0", R`\Z`, R`\Z/3`, R`\Z\oplus\Z/2`, R`\Z/4\oplus\Z/2`].filter((x) => x !== c[1]);
          return { lv: 2, q: R`$X$ is path-connected and $\pi_1(X)$ is ${c[0]}. What is $H_1(X)$?`, mc: ["$" + c[1] + "$", ...r.sample(pool, 3).map((x) => "$" + x + "$")], hint: R`$H_1$ is $\pi_1$ divided by its commutator subgroup.`, why: [R`For path-connected $X$, $H_1(X)$ is the abelianization of $\pi_1(X)$.`, c[2], R`So $H_1(X)=${c[1]}$.`] };
        },
        {
          lv: 2, q: R`Which statements hold for all spaces $X,Y$?`,
          multi: [[R`If $X\simeq Y$ then $H_n(X)\cong H_n(Y)$ for all $n$`, true], [R`If $H_n(X)\cong H_n(Y)$ for all $n$ then $X\simeq Y$`, false], [R`$H_0(X)$ is a free abelian group`, true], [R`If $A\subseteq X$ then $H_n(A)\to H_n(X)$ is injective`, false], [R`If $X$ is path-connected and $H_1(X)=0$ then $\pi_1(X)=0$`, false]],
          why: [R`Homotopy invariance gives the first, and $H_0$ is free on path components.`, R`$T^2$ and $S^1\vee S^1\vee S^2$ have the same homology but $\pi_1$ is $\Z^2$ for one and $F_2$ for the other.`, R`$S^1\subset D^2$ kills $H_1$. And a space with $\pi_1=A_5$ has $H_1=0$.`],
        },
        (r) => {
          const n = r.int(3, 7), k = r.int(1, n - 1), a = f.binom(n, k + 1), chi = num.sum((i) => (i % 2 ? -1 : 1) * f.binom(n + 1, i + 1), 0, k);
          return {
            lv: 3, q: R`Let $X$ be the $${k}$-skeleton of the simplex $\Delta^{${n}}$ (all faces of dimension at most $${k}$). What is the rank of $H_{${k}}(X)$?`, a, v: (k % 2 ? -1 : 1) * (chi - 1),
            hint: R`Homology in degrees below $${k}$ is the same as for the full simplex. Then use $\chi$.`,
            why: [R`Chain groups agree with those of $\Delta^{${n}}$ up to degree $${k}$, so $\tilde H_i(X)=0$ for $i<${k}$. Thus $\chi(X)=1+(-1)^{${k}}b_{${k}}$.`, R`$\chi(X)=\sum_{i=0}^{${k}}(-1)^i\binom{${n + 1}}{i+1}=${chi}$.`, R`So $b_{${k}}=${k % 2 ? `1-(${chi})` : `${chi}-1`}=${a}$, which is $\binom{${n}}{${k + 1}}$.`],
          };
        },
        {
          lv: 2, q: R`Order the proof that chain-homotopic maps $f,g:C_\bullet\to D_\bullet$ induce the same map on $H_n$.`,
          order: [R`Take $P:C_n\to D_{n+1}$ with $\partial P+P\partial=g-f$, and let $z\in C_n$ be a cycle`, R`Since $\partial z=0$, the identity applied to $z$ reads $g(z)-f(z)=\partial P(z)$`, R`So $g(z)-f(z)$ is a boundary in $D_n$`, R`Hence $[g(z)]=[f(z)]$ in $H_n(D)$`],
          why: [R`The term $P\partial z$ vanishes exactly because $z$ is a cycle, so choosing $z$ must come before using the identity.`, R`What survives is a boundary, which is zero in homology.`],
        },
        {
          lv: 2, q: R`Prove that $\partial_{n-1}\partial_n=0$ for the simplicial boundary map, for $n\ge2$.`,
          proof: {
            model: [R`It is enough to check on one simplex $\sigma=[v_0,\dots,v_n]$, where $\partial_n\sigma=\sum_{i}(-1)^i[\dots,\hat v_i,\dots]$.`, R`Apply $\partial_{n-1}$ and split by which vertex is deleted second. If $j<i$, then $v_j$ is still in position $j$, giving sign $(-1)^i(-1)^j$.`, R`If $j>i$, then $v_j$ has moved to position $j-1$, giving sign $(-1)^i(-1)^{j-1}$.`, R`So $\partial\partial\sigma=\sum_{j<i}(-1)^{i+j}[\dots\hat v_j\dots\hat v_i\dots]+\sum_{j>i}(-1)^{i+j-1}[\dots\hat v_i\dots\hat v_j\dots]$.`, R`Swapping the names $i,j$ in the second sum turns it into $-\sum_{j<i}(-1)^{i+j}[\dots\hat v_j\dots\hat v_i\dots]$, which cancels the first.`],
            rubric: [R`Reduces to a single simplex by linearity`, R`Splits into $j<i$ and $j>i$ with the correct position shift`, R`Shows the two sums cancel by relabelling`],
          },
        },
      ],
    },

    exactmv: {
      guide: {
        ideas: [
          R`**Pair:** $\cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\xrightarrow{\partial}H_{n-1}(A)\to\cdots$ is exact, and $\partial$ takes the boundary of a relative cycle.`,
          R`**Excision:** if $\overline Z\subseteq\operatorname{int}A$, then $H_n(X\setminus Z,A\setminus Z)\cong H_n(X,A)$.`,
          R`If $A$ is nonempty, closed and a deformation retract of a neighborhood (a good pair, such as a CW pair), $H_n(X,A)\cong\tilde H_n(X/A)$.`,
          R`**Mayer-Vietoris:** if the interiors of $A,B$ cover $X$, then $\cdots\to H_n(A\cap B)\to H_n(A)\oplus H_n(B)\to H_n(X)\to H_{n-1}(A\cap B)\to\cdots$ is exact. It also holds for subcomplexes of a CW complex.`,
          R`A short exact sequence $0\to A\to B\to C\to0$ splits if $C$ is free. In a bounded exact sequence of finitely generated groups, the alternating sum of ranks is $0$.`,
        ],
        approach: [
          R`Choose $A,B$ with known homology and known intersection, usually contractible pieces or circles.`,
          R`Write down every term, cross out zeros, and cut the sequence into short exact pieces.`,
          R`Compute the one map that matters, normally $H_n(A\cap B)\to H_n(A)\oplus H_n(B)$, on generators.`,
          R`Read off kernel and cokernel. Use reduced homology to avoid fuss in degree $0$.`,
        ],
        ex: {
          q: R`Compute $H_*$ of the Klein bottle as two Möbius bands glued along their boundary.`,
          s: [R`$A,B,A\cap B$ are all homotopy equivalent to circles, so $H_2(K)=\ker(\Z\to\Z^2)$ and $H_1(K)$ contains $\coker(\Z\to\Z^2)$.`, R`The boundary circle wraps twice around each core: $1\mapsto(2,-2)$, which is injective. So $H_2(K)=0$.`, R`$H_1(K)=\Z^2/\langle(2,-2)\rangle$, because $\tilde H_0(A\cap B)=0$.`],
          a: R`$H_1=\Z\oplus\Z/2,\ H_2=0$`,
        },
        traps: [
          R`Exactness gives an extension, not a direct sum: $0\to\Z\xrightarrow{2}\Z\to\Z/2\to0$ does not split.`,
          R`Knowing the groups is not enough. You usually have to know one of the maps.`,
          R`$H_n(X,A)\cong\tilde H_n(X/A)$ can fail for a badly embedded $A$.`,
        ],
        fig: fig.cd([["H_n(A∩B)", "H_n(A)⊕H_n(B)"], ["H_{n-1}(A∩B)", "H_n(X)"]], [[0, 0, 0, 1, "(i, -j)"], [0, 1, 1, 1, "sum"], [1, 1, 1, 0, "∂"]], { cw: 160 }),
        figcap: R`One turn of the Mayer-Vietoris sequence.`,
      },
      qs: [
        (r) => {
          const k = [r.int(1, 4), r.int(1, 4), r.int(1, 4), r.int(0, 3)], rk = [k[0], k[0] + k[1], k[1] + k[2], k[2] + k[3], k[3]].filter((x, i) => i < 4 || x > 0), j = r.int(1, rk.length - 2);
          const s = rk.reduce((t, x, i) => t + (i === j ? 0 : (i % 2 ? -1 : 1) * x), 0);
          return {
            q: R`The sequence $0\to ${rk.map((x, i) => (i === j ? "G" : Zp(x))).join(R`\to `)}\to0$ is exact. What is the rank of $G$?`, a: rk[j], v: j % 2 ? s : -s,
            why: [R`In an exact sequence each rank splits as (rank of the image coming in) + (rank of the image going out), so the alternating sum is $0$.`, R`$${rk.map((x, i) => (i ? (i % 2 ? "-" : "+") : "") + (i === j ? "g" : x)).join("")}=0$.`, R`So $g=${rk[j]}$.`],
          };
        },
        (r) => {
          const b1 = r.int(1, 6), b2 = r.int(1, 6), b3 = r.int(0, 4);
          return {
            q: R`A connected complex $X$ has $H_1(X)=${Zp(b1)}$, $H_2(X)=${Zp(b2)}$ and $H_3(X)=${Zp(b3)}$. Give the ranks of $H_1,H_2,H_3$ of its suspension $\Sigma X$.`, a: [0, b1, b2], labels: [R`\rank H_1`, R`\rank H_2`, R`\rank H_3`],
            hint: R`$\Sigma X$ is the union of two cones meeting in $X$.`,
            why: [R`Apply Mayer-Vietoris to two slightly enlarged cones. Both are contractible and their intersection is $\simeq X$.`, R`The middle terms vanish in reduced homology, so $\tilde H_n(\Sigma X)\cong\tilde H_{n-1}(X)$.`, R`$H_1(\Sigma X)=\tilde H_0(X)=0$, $H_2(\Sigma X)=H_1(X)=${Zp(b1)}$, $H_3(\Sigma X)=H_2(X)=${Zp(b2)}$.`],
          };
        },
        (r) => {
          const g = r.int(0, 5), k = r.int(2, 8);
          return {
            lv: 2, q: R`Identify $${k}$ distinct points of ${g ? R`the closed orientable surface of genus $${g}$` : R`$S^2$`} to a single point. What is the rank of $H_1$ of the quotient?`, a: 2 * g + k - 1, v: 1 + 1 - (2 - 2 * g - k + 1),
            hint: R`Use the sequence of the pair $(X,A)$ with $A$ the $${k}$ points.`,
            why: [R`$H_1(X/A)\cong H_1(X,A)$, and $0=H_1(A)\to H_1(X)\to H_1(X,A)\to\tilde H_0(A)\to\tilde H_0(X)=0$.`, R`$\tilde H_0$ of $${k}$ points is $\Z^{${k - 1}}$, and $H_1(X)=${Zp(2 * g)}$.`, R`The sequence splits because $\Z^{${k - 1}}$ is free: the rank is $${2 * g}+${k - 1}=${2 * g + k - 1}$.`],
          };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(-3, 3); b = r.int(-3, 3); c = r.int(-3, 3); d = r.int(-3, 3); } while (a * d - b * c !== 1 || a + d === 2);
          const M = [[a - 1, b], [c, d - 1]], D = Math.abs(f.det(M));
          return {
            lv: 3, q: R`$M_f$ is the mapping torus of $f:T^2\to T^2$ given by $A=${f.mat([[a, b], [c, d]])}$ (glue the ends of $T^2\times[0,1]$ by $f$). What is the order of the torsion subgroup of $H_1(M_f)$?`, a: D, v: index2([[a - 1, c], [b, d - 1]]),
            hint: R`There is an exact sequence $H_1(T^2)\xrightarrow{A-I}H_1(T^2)\to H_1(M_f)\to H_0(T^2)\xrightarrow{0}H_0(T^2)$.`,
            why: [R`The exact sequence gives $0\to\coker(A-I)\to H_1(M_f)\to\Z\to0$, which splits since $\Z$ is free.`, R`$\det(A-I)=\det A-\tr A+1=2-(${a + d})=${2 - a - d}$, which is nonzero, so $\coker(A-I)$ is finite.`, R`Its order is $${D}$, and $H_1(M_f)\cong\Z\oplus\coker(A-I)$, so the torsion has order $${D}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`$0\to A\to B\to\Z^n\to0$ exact implies $B\cong A\oplus\Z^n$`, true], [R`$0\to\Z^n\to B\to C\to0$ exact implies $B\cong\Z^n\oplus C$`, false], [R`If $A$ is a retract of $X$, then $H_n(X)\cong H_n(A)\oplus H_n(X,A)$`, true], [R`If $H_n(X,A)=0$ for all $n$, then $H_n(A)\to H_n(X)$ is an isomorphism for all $n$`, true], [R`$H_n(X,A)\cong H_n(X)/H_n(A)$ for every pair`, false]],
          why: [R`Surjections onto free groups split. But $0\to\Z\xrightarrow{2}\Z\to\Z/2\to0$ shows a free subgroup need not split off.`, R`A retraction gives a left inverse of $H_n(A)\to H_n(X)$, so the long sequence breaks into split short ones.`, R`If the relative groups vanish, exactness forces isomorphisms. In general $\partial$ is nonzero: $H_2(D^2,S^1)=\Z$ although $H_2(D^2)=0$.`],
        },
        (r) => {
          const n = r.int(4, 12), k = r.int(0, n - 2);
          return {
            lv: 2, q: R`$S^{${k}}$ is embedded in $S^{${n}}$ in any way. The reduced homology of the complement is nonzero in exactly one degree. Which?`, a: n - k - 1,
            hint: R`Try the standard embedding, then recall that the answer does not depend on the embedding.`,
            why: [R`The generalized Jordan curve theorem says $\tilde H_i(S^n\setminus h(S^k))\cong\Z$ for $i=n-k-1$ and $0$ otherwise, proved by induction on $k$ with Mayer-Vietoris.`, R`For the standard embedding, the complement of $S^{${k}}$ deformation retracts to a sphere of dimension $${n}-${k}-1$.`, R`So the degree is $${n - k - 1}$.${k === n - 2 ? " This is the knot complement case: $H_1=\\Z$ for every knot." : ""}`],
          };
        },
        {
          lv: 3, q: R`In the diagram the rows are exact and $\alpha$ and $\gamma$ are surjective, $\delta$ injective. Order the proof that $\beta$ is surjective.`,
          fig: fig.cd([["A", "B", "C", "D"], ["A'", "B'", "C'", "D'"]], [[0, 0, 0, 1, "i"], [0, 1, 0, 2, "j"], [0, 2, 0, 3, "k"], [1, 0, 1, 1, "i'"], [1, 1, 1, 2, "j'"], [1, 2, 1, 3, "k'"], [0, 0, 1, 0, "α"], [0, 1, 1, 1, "β"], [0, 2, 1, 2, "γ"], [0, 3, 1, 3, "δ"]], { cw: 78 }),
          order: [R`Given $b'\in B'$, pick $c\in C$ with $\gamma(c)=j'(b')$`, R`$\delta k(c)=k'\gamma(c)=k'j'(b')=0$, so $k(c)=0$ as $\delta$ is injective`, R`By exactness at $C$, $c=j(b)$ for some $b\in B$`, R`$j'(b'-\beta(b))=0$, so by exactness at $B'$, $b'-\beta(b)=i'(a')$`, R`Pick $a$ with $\alpha(a)=a'$. Then $\beta(b+i(a))=b'$`],
          why: [R`Start from $b'$ and push right to reach $C'$, where surjectivity of $\gamma$ lets you lift.`, R`Injectivity of $\delta$ is what lets $c$ come back to $B$. The resulting $b$ is only correct up to something from $A'$, and surjectivity of $\alpha$ fixes that.`],
        },
        {
          lv: 3, q: R`Prove invariance of dimension: if nonempty open sets $U\subseteq\R^m$ and $V\subseteq\R^n$ are homeomorphic, then $m=n$.`,
          proof: {
            model: [R`For $x\in U$, excise the closed set $\R^m\setminus U$, which lies in the open set $\R^m\setminus\{x\}$. This gives $H_k(U,U\setminus\{x\})\cong H_k(\R^m,\R^m\setminus\{x\})$.`, R`$\R^m$ is contractible, so the sequence of the pair gives $H_k(\R^m,\R^m\setminus\{x\})\cong\tilde H_{k-1}(\R^m\setminus\{x\})$.`, R`$\R^m\setminus\{x\}$ deformation retracts to $S^{m-1}$ if $m\ge1$, so this group is $\Z$ for $k=m$ and $0$ otherwise. For $m=0$, $H_k(\text{pt},\varnothing)$ is $\Z$ for $k=0$ only, the same pattern.`, R`A homeomorphism $h:U\to V$ is a homeomorphism of pairs $(U,U\setminus x)\to(V,V\setminus h(x))$, so it induces isomorphisms on relative homology.`, R`The left side is nonzero only in degree $m$ and the right only in degree $n$. Hence $m=n$.`],
            rubric: [R`Uses excision with the closure/interior hypothesis checked`, R`Computes local homology from the sphere`, R`Uses that a homeomorphism preserves local homology groups`],
          },
        },
      ],
    },

    cellular: {
      guide: {
        ideas: [
          R`The **degree** of $f:S^n\to S^n$ ($n\ge1$) is the integer $d$ with $f_*=d$ on $H_n(S^n)=\Z$. It is multiplicative and homotopy invariant. A reflection has degree $-1$, the antipodal map $(-1)^{n+1}$.`,
          R`If $f^{-1}(y)$ is finite, $\deg f$ is the sum of the local degrees at its points. For local homeomorphisms each is $\pm1$.`,
          R`**Cellular homology:** $C_n$ is free on the $n$-cells, and $d_n(e^n_\alpha)=\sum_\beta d_{\alpha\beta}e^{n-1}_\beta$, with $d_{\alpha\beta}$ the degree of $S^{n-1}\to X^{n-1}\to S^{n-1}_\beta$ ($n\ge2$).`,
          R`$\chi(X)=\sum(-1)^n\#\{n\text{-cells}\}=\sum(-1)^n\rank H_n(X)$ for a finite CW complex. $\chi(X\times Y)=\chi(X)\chi(Y)$.`,
          R`$\R P^n$ has one cell in each dimension $0,\dots,n$ with $d_k=1+(-1)^k$. $\C P^n$ has one cell in each even dimension $0,\dots,2n$.`,
        ],
        approach: [
          R`Find the smallest cell structure you can. If no two cells are in adjacent dimensions, all $d_n=0$.`,
          R`For a $2$-cell attached along a word, the coefficient of $a$ in $d_2$ is the exponent sum of $a$.`,
          R`For a degree, pick a point with few preimages and count with sign, or factor into reflections.`,
          R`Check your answer against $\chi$.`,
        ],
        ex: {
          q: R`Compute $H_*(\R P^3)$.`,
          s: [R`The cellular complex is $0\to\Z\xrightarrow{d_3}\Z\xrightarrow{d_2}\Z\xrightarrow{d_1}\Z\to0$ with $d_k=1+(-1)^k$.`, R`So $d_3=0$, $d_2=2$, $d_1=0$.`, R`$H_3=\ker d_3=\Z$, $H_2=\ker d_2/\im d_3=0$, $H_1=\Z/2$, $H_0=\Z$.`],
          a: R`$\Z,\ \Z/2,\ 0,\ \Z$ in degrees $0,1,2,3$`,
        },
        traps: [
          R`In a glued polygon, the corners often form more than one vertex. Trace them before computing $\chi$.`,
          R`The antipodal map on $S^n$ has degree $(-1)^{n+1}$, not $(-1)^n$: it negates $n+1$ coordinates.`,
          R`A map of degree $0$ between spheres can still be onto, while a map that is not onto always has degree $0$.`,
        ],
        fig: pgon(W("a b a' b' c d c' d'"), { mid: "e^2" }),
        figcap: R`Genus $2$: one vertex, four edges, one $2$-cell, so $\chi=1-4+1=-2$.`,
      },
      qs: [
        (r) => {
          const L = r.shuffle(["a", "a", "b", "b", "c", "c"]), w = L.map((x) => [x, r.pick([1, -1])]), s = surf(w), nm = s.orient ? (s.chi === 2 ? "the sphere" : s.chi === 0 ? "the torus" : "genus " + (2 - s.chi) / 2) : s.chi === 1 ? "the projective plane" : R`a connected sum of $${2 - s.chi}$ projective planes`;
          return {
            lv: 2, fig: pgon(w), q: R`The edges of a hexagon are glued in pairs by the word $${wtex(w)}$ (read counter-clockwise). What is the Euler characteristic of the surface?`, a: s.chi, v: s.V2 - 2,
            hint: R`There are $3$ edges and $1$ face. The work is in counting how many different vertices the corners form.`,
            why: [R`After gluing there are $3$ edges and $1$ face.`, R`Matching tails with tails and heads with heads, the six corners fall into $${s.V}$ ${s.V === 1 ? "class" : "classes"}.`, R`$\chi=${s.V}-3+1=${s.chi}$. ${s.orient ? "Every letter appears once in each direction, so the surface is orientable" : "Some letter appears twice in the same direction, so the surface is nonorientable"}: it is ${nm}.`],
          };
        },
        (r) => {
          const n = r.int(2, 9), k = r.int(1, n), top = k === n, g = k % 2 ? (top ? R`$\Z$` : R`$\Z/2$`) : R`$0$`;
          return {
            q: R`What is $H_{${k}}(\R P^{${n}})$ with integer coefficients?`, mc: [g, ...[R`$0$`, R`$\Z$`, R`$\Z/2$`, R`$\Z\oplus\Z/2$`].filter((x) => x !== g)], hint: R`The cellular complex has one $\Z$ in each degree $0$ to $${n}$ with $d_k=1+(-1)^k$.`,
            why: [R`$d_{${k}}=${k % 2 ? 0 : 2}$${top ? R`, and there is no cell of dimension $${k + 1}$` : R` and $d_{${k + 1}}=${k % 2 ? 2 : 0}$`}.`, k % 2 ? R`$\ker d_{${k}}=\Z$, and the image coming in is $${top ? "0" : R`2\Z`}$.` : R`$d_{${k}}$ is multiplication by $2$, which is injective, so its kernel is $0$.`, R`So $H_{${k}}$ is ${g}.`],
          };
        },
        (r) => {
          const mk = () => { const w = []; while (w.length < r.int(4, 6)) { const x = [r.pick(["a", "b"]), r.pick([1, 1, -1])], p = w[w.length - 1]; if (!p || p[0] !== x[0] || p[1] === x[1]) w.push(x); } return w; };
          const w1 = mk(), w2 = mk(), ex = (w) => ["a", "b"].map((l) => w.filter((x) => x[0] === l).reduce((s, x) => s + x[1], 0)), M = [ex(w1), ex(w2)], D = f.det(M), rk = D ? 2 : M.flat().some((x) => x) ? 1 : 0;
          /* rank by row reduction */
          const rr = (() => { const A = M.map((x) => x.slice()); let k = 0; for (let c = 0; c < 2; c++) { const p = [0, 1].slice(k).find((i) => A[i][c]); if (p === undefined) continue; [A[k], A[p]] = [A[p], A[k]]; for (let i = k + 1; i < 2; i++) { const t = A[i][c] / A[k][c]; A[i] = A[i].map((x, j) => x - t * A[k][j]); } k++; } return k; })();
          return {
            lv: 2, q: R`$X$ has one $0$-cell, two $1$-cells $a,b$, and two $2$-cells attached along $${wtex(w1)}$ and $${wtex(w2)}$. Find the ranks of $H_1(X)$ and $H_2(X)$.`, a: [2 - rk, 2 - rk], labels: [R`\rank H_1`, R`\rank H_2`], v: [2 - rr, 2 - rr],
            hint: R`Only exponent sums matter for $d_2$, and $d_1=0$ with a single vertex.`,
            why: [R`Exponent sums give $d_2(e_1)=${f.lc(M[0], ["a", "b"])}$ and $d_2(e_2)=${f.lc(M[1], ["a", "b"])}$.`, R`The matrix $${f.mat(M)}$ has rank $${rk}$.`, R`$\rank H_1=2-${rk}=${2 - rk}$ and $\rank H_2=2-${rk}=${2 - rk}$, consistent with $\chi=1-2+2=1$.`],
          };
        },
        (r) => {
          const n = r.int(2, 8), m = r.nz(-5, 5), k = r.int(1, n + 1);
          return {
            q: R`$g:S^{${n}}\to S^{${n}}$ has degree $${m}$, and $h$ negates the first $${k}$ of the $${n + 1}$ coordinates. What is $\deg(h\circ g\circ h)$ and $\deg(h\circ g)$?`, a: [m, k % 2 ? -m : m], labels: [R`\deg(hgh)`, R`\deg(hg)`], v: [(-1) ** (2 * k) * m, (-1) ** k * m],
            why: [R`$h$ is a composition of $${k}$ reflection${k > 1 ? "s" : ""}, so $\deg h=(-1)^{${k}}=${k % 2 ? -1 : 1}$.`, R`Degree is multiplicative: $\deg(hgh)=(\deg h)^2\cdot${f.par(m)}=${m}$.`, R`$\deg(hg)=${k % 2 ? "(-1)" : "1"}\cdot${f.par(m)}=${k % 2 ? -m : m}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), z = r.int(1, 9), d = Math.max(a, b);
          return {
            lv: 2, q: R`View $S^2=\C\cup\{\infty\}$. What is the degree of $f(z)=\dfrac{${pw(a)}+${z}}{${pw(b)}}$?`, a: d, v: b + Math.max(a - b, 0),
            hint: R`Holomorphic maps preserve orientation, so every local degree at a regular value is $+1$. Count solutions of $f(z)=c$.`,
            why: [R`The numerator and denominator have no common root, since the numerator is $${z}$ at $z=0$.`, R`For a generic $c$, $f(z)=c$ means $${pw(a)}+${z}-c${pw(b)}=0$, a polynomial of degree $${d}$ with $${d}$ simple roots.`, R`Each root contributes $+1$, so the degree is $${d}$.`],
          };
        },
        (r) => {
          const g = r.pick([0, 2, 3, 4]), k = r.int(1, 5), m = r.int(1, 4), n = r.int(1, 4), x = (2 - 2 * g) * (2 - k) * (m + 1);
          const cp = num.sum(() => 1, 0, m), sg = 1 - 2 * g + 1, nk = 1 - k + 1;
          return {
            q: R`Compute $\chi(\Sigma_{${g}}\times N_{${k}}\times\C P^{${m}}\times\R P^{${2 * n}})$, where $\Sigma_g$ is the orientable surface of genus $g$ and $N_k$ is a connected sum of $k$ projective planes.`, a: x, v: sg * nk * cp * num.sum((i) => (i % 2 ? -1 : 1), 0, 2 * n),
            why: [R`$\chi$ is multiplicative on products of finite complexes.`, R`$\chi(\Sigma_{${g}})=2-2\cdot${g}=${2 - 2 * g}$, $\chi(N_{${k}})=2-${k}=${2 - k}$, $\chi(\C P^{${m}})=${m + 1}$, and $\chi(\R P^{${2 * n}})=1$ (alternating sum of $${2 * n + 1}$ ones).`, R`The product is $${x}$.`],
          };
        },
        {
          lv: 2, q: R`Let $f:S^n\to S^n$ be continuous, $n\ge1$. Which statements are true?`,
          multi: [[R`If $f$ has no fixed point, then $\deg f=(-1)^{n+1}$`, true], [R`If $f$ is not onto, then $\deg f=0$`, true], [R`If $\deg f=0$, then $f$ has a fixed point`, true], [R`If $\deg f=0$, then $f$ is not onto`, false], [R`If $\deg f=1$, then $f$ is a homeomorphism`, false]],
          hint: R`If $f(x)\ne x$ always, the segment from $f(x)$ to $-x$ misses the origin.`,
          why: [R`With no fixed point, $(1-t)f(x)-tx$ never vanishes. Normalizing it gives $f\simeq$ antipodal map, of degree $(-1)^{n+1}\ne0$. That proves the first and third.`, R`A map missing a point factors through $\R^n$, so it is null-homotopic.`, R`Folding a sphere over itself so each point is hit with canceling signs is onto with degree $0$. Degree only sees homotopy, so degree $1$ maps need not be injective.`],
        },
        {
          lv: 3, q: R`Order the proof that $S^n$ has no nowhere-zero tangent vector field when $n$ is even.`,
          order: [R`Suppose $v(x)\perp x$ is a nowhere-zero field. Rescale so that $|v(x)|=1$`, R`Then $(\cos t)\,x+(\sin t)\,v(x)$ has length $1$ for every $t$`, R`For $0\le t\le\pi$ this is a homotopy from the identity to the antipodal map`, R`So $1=\deg(\id)=\deg(-\id)=(-1)^{n+1}$`, R`This forces $n$ to be odd, a contradiction`],
          why: [R`Unit length and orthogonality are what put the homotopy on the sphere.`, R`Homotopic maps have equal degree, and the antipodal map is $n+1$ reflections.`],
        },
        {
          lv: 3, q: R`Prove that a group $G$ acting freely on $S^{2n}$ ($n\ge1$) by homeomorphisms has at most two elements.`,
          proof: {
            model: [R`Each $g\in G$ is a homeomorphism, so $\deg g\cdot\deg g^{-1}=1$ and $\deg g=\pm1$. Degree is multiplicative, so $\deg:G\to\{\pm1\}$ is a homomorphism.`, R`Let $g\ne1$. The action is free, so $g(x)\ne x$ for all $x$. Then $(1-t)g(x)+t(-x)\ne0$: it could vanish only at $t=\frac12$ with $g(x)=x$, because both points have norm $1$.`, R`Dividing by the norm gives a homotopy from $g$ to the antipodal map, so $\deg g=(-1)^{2n+1}=-1$.`, R`So the kernel of $\deg$ contains only the identity, and $\deg$ is injective.`, R`Hence $G$ embeds in $\{\pm1\}$ and $|G|\le2$.`],
            rubric: [R`Shows degree is a homomorphism to $\{\pm1\}$`, R`Proves a fixed-point-free map is homotopic to the antipodal map`, R`Uses that the dimension is even to get degree $-1$`, R`Concludes the kernel is trivial`],
          },
        },
      ],
    },

    cohom: {
      guide: {
        ideas: [
          R`**Universal coefficients:** $0\to\Ext(H_{n-1}(X),G)\to H^n(X;G)\to\Hom(H_n(X),G)\to0$ is exact and splits, though not naturally.`,
          R`$\Ext(\Z,G)=0$, $\Ext(\Z/m,G)=G/mG$. So over $\Z$ with finitely generated homology, $H^n$ is (free part of $H_n$) $\oplus$ (torsion of $H_{n-1}$).`,
          R`The **cup product** makes $H^*(X;R)$ a graded ring, natural under pullback. For commutative $R$: $\alpha\cup\beta=(-1)^{|\alpha||\beta|}\beta\cup\alpha$.`,
          R`**Künneth:** for CW complexes with $H^k(Y;R)$ finitely generated and free for all $k$, $H^*(X;R)\otimes_RH^*(Y;R)\cong H^*(X\times Y;R)$ as rings.`,
          R`$H^*(\C P^n;\Z)=\Z[x]/(x^{n+1})$ with $|x|=2$, and $H^*(\R P^n;\Z/2)=\Z/2[x]/(x^{n+1})$ with $|x|=1$.`,
        ],
        approach: [
          R`Compute $H_*$ first, then apply universal coefficients: $\Hom$ in the same degree, $\Ext$ one degree up.`,
          R`If two spaces have the same groups, compare products.`,
          R`A map $f$ is controlled by $f^*$ on ring generators: $f^*(x^k)=(f^*x)^k$.`,
          R`For homology of a product, add the $\Tor$ terms: $H_n(X\times Y)\cong\bigoplus_{i+j=n}H_i\otimes H_j\ \oplus\bigoplus_{i+j=n-1}\Tor(H_i,H_j)$.`,
        ],
        ex: {
          q: R`Show $\C P^2\not\simeq S^2\vee S^4$, though they have the same homology.`,
          s: [R`Both have $H^0=H^2=H^4=\Z$ and nothing else.`, R`In $\C P^2$ the generator $x\in H^2$ has $x\cup x\ne0$.`, R`In $S^2\vee S^4$, the generator of $H^2$ is pulled back along the collapse to $S^2$, where $H^4(S^2)=0$, so its square is $0$.`],
          a: R`The cohomology rings differ.`,
        },
        traps: [
          R`Torsion shifts up one degree from $H_*$ to $H^*$: $H^2(\R P^2;\Z)=\Z/2$ while $H_2(\R P^2)=0$.`,
          R`In odd degree, $\alpha\cup\alpha$ satisfies $2\alpha^2=0$. It is $0$ if $H^*$ has no $2$-torsion, but not with $\Z/2$ coefficients.`,
          R`The Künneth ring isomorphism uses graded signs: $(a\otimes b)(c\otimes d)=(-1)^{|b||c|}ac\otimes bd$.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 4), p = r.pick([2, 3, 4, 5, 6]), q = r.pick([7, 8, 9, 10, 12]);
          const g = (n, t) => "$" + Zp(n) + (t ? R`\oplus\Z/${t}` : "") + "$";
          return {
            q: R`$H_1(X)=${Zp(a)}\oplus\Z/${p}$ and $H_2(X)=${Zp(b)}\oplus\Z/${q}$. What is $H^2(X;\Z)$?`, mc: [g(b, p), g(b, q), g(b, 0), a === b ? g(b, p * q) : g(a, p)],
            hint: R`$H^2=\Hom(H_2,\Z)\oplus\Ext(H_1,\Z)$.`,
            why: [R`$\Hom(H_2,\Z)=${Zp(b)}$: the torsion $\Z/${q}$ has no nonzero maps to $\Z$.`, R`$\Ext(H_1,\Z)=\Ext(\Z/${p},\Z)=\Z/${p}$, since $\Ext$ of the free part is $0$.`, R`So $H^2(X;\Z)\cong${Zp(b)}\oplus\Z/${p}$. The $\Z/${q}$ shows up in $H^3$ instead.`],
          };
        },
        (r) => {
          const parts = r.sample([["S^2", [1, 0, 1]], ["S^1", [1, 1]], ["S^3", [1, 0, 0, 1]], [R`\C P^2`, [1, 0, 1, 0, 1]], ["T^2", [1, 2, 1]], [R`\Sigma_2`, [1, 4, 1]], [R`\C P^3`, [1, 0, 1, 0, 1, 0, 1]]], 2);
          const A = parts[0][1], B = parts[1][1], pr = f.polyMul(A, B), k = r.pick(pr.map((_, i) => i).filter((i) => i > 1 && i < pr.length - 1 && pr[i] > 0));
          let c = 0; A.forEach((x, i) => B.forEach((y, j) => { if (i + j === k) for (let s = 0; s < x * y; s++) c++; }));
          const P2 = (c2) => f.lc(c2, c2.map((_, i) => (i ? (i === 1 ? "t" : `t^{${i}}`) : "")));
          return {
            q: R`What is the rank of $H^{${k}}(${parts[0][0]}\times ${parts[1][0]};\Z)$?`, a: pr[k], v: c,
            hint: R`Multiply the Poincaré polynomials $\sum b_it^i$.`,
            why: [R`Everything here is free, so Künneth says the Poincaré polynomials multiply.`, R`$(${P2(A)})(${P2(B)})=${P2(pr)}$.`, R`The coefficient of $t^{${k}}$ is $${pr[k]}$.`],
          };
        },
        (r) => {
          const g = r.int(2, 5), m = g * r.int(1, 4), n = g * r.int(1, 4), d = f.gcd(m, n); let c = 0;
          for (let x = 0; x < m; x++) if ((x * n) % m === 0) c++;
          return {
            lv: 2, q: R`$X_k$ is $S^1$ with a disk attached by $z\mapsto z^k$, so $H_1(X_k)=\Z/k$. Find the orders of $H_2$ and $H_3$ of $X_{${m}}\times X_{${n}}$.`, a: [d, d], labels: ["|H_2|", "|H_3|"], v: [c, c],
            hint: R`$H_2$ comes from $H_1\otimes H_1$, and $H_3$ comes from $\Tor(H_1,H_1)$.`,
            why: [R`$X_k$ has $H_0=\Z$, $H_1=\Z/k$ and $H_2=0$.`, R`$H_2(X_{${m}}\times X_{${n}})=\Z/${m}\otimes\Z/${n}=\Z/${d}$. The $\Tor$ terms with $i+j=1$ involve $H_0=\Z$, so they vanish.`, R`$H_3$ has no tensor terms, but $\Tor(H_1,H_1)=\Tor(\Z/${m},\Z/${n})=\Z/${d}$, since $\gcd(${m},${n})=${d}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4); let k = r.pick([-4, -3, -2, 2, 3, 4, 5]);
          return {
            lv: 2, q: R`$f:\C P^{${n}}\to\C P^{${n}}$ satisfies $f^*(x)=${k}x$ on the generator $x\in H^2(\C P^{${n}};\Z)$. What is the degree of $f$ on $H_{${2 * n}}$?`, a: k ** n, v: Array(n).fill(k).reduce((p, x) => p * x, 1),
            why: [R`$x^{${n}}$ generates $H^{${2 * n}}(\C P^{${n}};\Z)=\Z$.`, R`$f^*$ is a ring map: $f^*(x^{${n}})=(${k}x)^{${n}}=${k ** n}x^{${n}}$.`, R`The top cohomology is dual to the top homology, so $\deg f=${k ** n}$.`],
          };
        },
        (r) => {
          let M, D; do { M = [0, 1, 2].map(() => [0, 1, 2].map(() => r.int(-3, 3))); D = f.det(M); } while (!D || M.flat().filter((x) => !x).length > 5);
          const v = M[0][0] * M[1][1] * M[2][2] + M[0][1] * M[1][2] * M[2][0] + M[0][2] * M[1][0] * M[2][1] - M[0][2] * M[1][1] * M[2][0] - M[0][1] * M[1][0] * M[2][2] - M[0][0] * M[1][2] * M[2][1];
          return {
            lv: 2, q: R`$f:T^3\to T^3$ acts on $H^1(T^3)=\langle\alpha_1,\alpha_2,\alpha_3\rangle$ by $f^*\alpha_1=${f.lc(M[0], [R`\alpha_1`, R`\alpha_2`, R`\alpha_3`])}$, $f^*\alpha_2=${f.lc(M[1], [R`\alpha_1`, R`\alpha_2`, R`\alpha_3`])}$, $f^*\alpha_3=${f.lc(M[2], [R`\alpha_1`, R`\alpha_2`, R`\alpha_3`])}$. Find $\deg f$.`, a: D, v,
            hint: R`$H^*(T^3)$ is an exterior algebra and $\alpha_1\alpha_2\alpha_3$ generates $H^3$.`,
            why: [R`$f^*(\alpha_1\alpha_2\alpha_3)=f^*\alpha_1\cdot f^*\alpha_2\cdot f^*\alpha_3$.`, R`Expanding with $\alpha_i\alpha_j=-\alpha_j\alpha_i$ and $\alpha_i^2=0$ leaves the determinant of the coefficient matrix $${f.mat(M)}$ times $\alpha_1\alpha_2\alpha_3$.`, R`So $\deg f=${D}$.`],
          };
        },
        {
          lv: 3, q: R`In which pairs do the spaces have isomorphic integral homology groups, yet the cup product (with some coefficients) shows they are not homotopy equivalent?`,
          multi: [[R`$S^1\times S^1$ and $S^1\vee S^1\vee S^2$`, true], [R`$\R P^3$ and $\R P^2\vee S^3$`, true], [R`$S^2\times S^2$ and $S^2\vee S^2\vee S^4$`, true], [R`$\C P^2$ and $S^4$`, false], [R`$\R P^2\times S^3$ and $\R P^3\times S^2$`, false]],
          why: [R`In $T^2$, $\alpha\cup\beta$ generates $H^2$. In $S^2\times S^2$, $\alpha\cup\beta$ generates $H^4$. In the wedges all products of positive-degree classes from different summands are $0$.`, R`$\R P^3$ and $\R P^2\vee S^3$ both have $H_*=\Z,\Z/2,0,\Z$. With $\Z/2$ coefficients, $x^3\ne0$ in $\R P^3$ but $x^3=0$ in the wedge.`, R`The last two pairs already differ in homology: $H_2(\C P^2)=\Z$, and only $\R P^3\times S^2$ is orientable, so $H_5$ differs.`],
        },
        {
          lv: 3, q: R`Order the proof: if $n>m\ge1$, every map $f:\R P^n\to\R P^m$ induces $0$ on $H^1(\,\cdot\,;\Z/2)$.`,
          order: [R`Let $y\in H^1(\R P^m;\Z/2)$ and $x\in H^1(\R P^n;\Z/2)$ be the generators`, R`$f^*y=\varepsilon x$ for some $\varepsilon\in\Z/2$. Suppose $\varepsilon=1$`, R`$f^*$ is a ring map, so $f^*(y^{m+1})=x^{m+1}$`, R`The left side of this is $f^*(0)=0$, but the right side is not $0$, because $m+1\le n$`, R`This is a contradiction, so $\varepsilon=0$`],
          why: [R`The generators must be named first and the assumption $\varepsilon=1$ made before taking powers.`, R`The heights of $x$ and $y$ differ because $n>m$. This is the algebra behind the Borsuk-Ulam theorem.`],
        },
        (r) => {
          const n = r.int(3, 9), k = r.int(1, n), g = k % 2 === 0 ? R`$\Z/2$` : k === n ? R`$\Z$` : R`$0$`;
          return {
            lv: 2, q: R`What is $H^{${k}}(\R P^{${n}};\Z)$?`, mc: [g, ...[R`$0$`, R`$\Z$`, R`$\Z/2$`, R`$\Z\oplus\Z/2$`].filter((x) => x !== g)], hint: R`$H_i(\R P^n)$ is $\Z/2$ for odd $i<n$, $\Z$ for $i=0$ and for $i=n$ odd, and $0$ otherwise.`,
            why: [R`$\Hom(H_{${k}},\Z)=${k % 2 && k === n ? R`\Hom(\Z,\Z)=\Z` : "0"}$ and $\Ext(H_{${k - 1}},\Z)=${k % 2 === 0 ? R`\Ext(\Z/2,\Z)=\Z/2` : "0"}$.`, R`By universal coefficients $H^{${k}}$ is ${g}.${k % 2 === 0 ? " Torsion from the odd degree below has moved up by one." : ""}`],
          };
        },
        {
          lv: 3, q: R`Let $n\ge2$. Prove that every map $f:S^{2n}\to\C P^n$ induces the zero map on $H_{2n}(\,\cdot\,;\Z)$.`,
          proof: {
            model: [R`Let $x$ generate $H^2(\C P^n;\Z)$. Since $H^*(\C P^n;\Z)=\Z[x]/(x^{n+1})$, the class $x^n$ generates $H^{2n}(\C P^n;\Z)\cong\Z$.`, R`$f^*x\in H^2(S^{2n};\Z)$, which is $0$ because $2n\ge4$. So $f^*(x^n)=(f^*x)^n=0$, and $f^*=0$ on $H^{2n}$.`, R`The groups $H_{2n-1}(\C P^n)$ and $H_{2n-1}(S^{2n})$ are $0$, so universal coefficients gives natural isomorphisms $H^{2n}(\,\cdot\,;\Z)\cong\Hom(H_{2n}(\,\cdot\,),\Z)$.`, R`Under these, $f^*$ is the dual of $f_*:\Z\to\Z$. If $f_*$ is multiplication by $d$, so is $f^*$. Hence $d=0$ and $f_*=0$.`],
            rubric: [R`Uses that $x^n$ generates top cohomology`, R`Uses $H^2(S^{2n})=0$ and naturality of cup products (and where $n\ge2$ enters)`, R`Passes from cohomology back to homology correctly`],
          },
        },
      ],
    },

    duality: {
      guide: {
        ideas: [
          R`**Poincaré duality:** for a closed $R$-orientable $n$-manifold $M$ with fundamental class $[M]$, cap product gives $H^k(M;R)\cong H_{n-k}(M;R)$. Every manifold is $\Z/2$-orientable. With boundary: $H^k(M,\partial M;R)\cong H_{n-k}(M;R)$.`,
          R`For a connected closed $n$-manifold, $H_n(M;\Z)=\Z$ if orientable and $0$ if not. In the orientable case $H_{n-1}(M)$ is free.`,
          R`**Lefschetz:** for $X$ a finite simplicial complex (or a retract of one), let $L(f)=\sum(-1)^i\tr(f_*\mid H_i(X;\Q))$. If $L(f)\ne0$ then $f$ has a fixed point.`,
          R`**Hurewicz:** if $X$ is $(n-1)$-connected, $n\ge2$, then $\tilde H_i(X)=0$ for $i<n$ and $\pi_n(X)\cong H_n(X)$.`,
          R`A fibration $F\to E\to B$ has a long exact sequence $\cdots\to\pi_n(F)\to\pi_n(E)\to\pi_n(B)\to\pi_{n-1}(F)\to\cdots$. **Whitehead:** a map of connected CW complexes inducing isomorphisms on all $\pi_n$ is a homotopy equivalence.`,
        ],
        approach: [
          R`For a closed manifold, fill in homology from both ends: $H_0$ and $H_1$ give $H^1$, then duality gives the top groups.`,
          R`Compute $\pi_n$ for $n\ge2$ on the universal cover, where Hurewicz often applies.`,
          R`Look for a fibration with two known terms, such as $S^1\to S^{2n+1}\to\C P^n$.`,
          R`For fixed points, compute traces on rational homology. On a torus, $L(f)=\det(I-A)$.`,
        ],
        ex: {
          q: R`Compute $\pi_2(S^2)$ and $\pi_3(S^2)$ from the Hopf fibration $S^1\to S^3\to S^2$.`,
          s: [R`$\pi_2(S^3)=0\to\pi_2(S^2)\to\pi_1(S^1)\to\pi_1(S^3)=0$, so $\pi_2(S^2)\cong\Z$.`, R`$\pi_3(S^1)=0\to\pi_3(S^3)\to\pi_3(S^2)\to\pi_2(S^1)=0$.`, R`By Hurewicz $\pi_3(S^3)=\Z$.`],
          a: R`Both are $\Z$. The second is generated by the Hopf map.`,
        },
        traps: [
          R`Duality over $\Z$ needs orientability. For $\R P^2$ it only works with $\Z/2$ coefficients.`,
          R`Hurewicz needs the lower homotopy groups to vanish. $H_2(T^2)=\Z$ but $\pi_2(T^2)=0$.`,
          R`Whitehead needs a **map** inducing the isomorphisms, not just isomorphic groups.`,
        ],
      },
      qs: [
        (r) => {
          const b = r.int(1, 5), t = r.pick([2, 3, 4, 5, 6, 7, 8]), g = (n, s) => "$" + Zp(n) + (s ? R`\oplus\Z/${s}` : "") + "$";
          return {
            q: R`$M$ is a closed connected orientable $3$-manifold with $H_1(M)=${Zp(b)}\oplus\Z/${t}$. What is $H_2(M)$?`, mc: [g(b), g(b, t), g(b + 1), R`$\Z/${t}$`],
            hint: R`$H_2(M)\cong H^1(M)$ by duality.`,
            why: [R`Poincaré duality gives $H_2(M)\cong H^1(M;\Z)$.`, R`$H^1(M;\Z)=\Hom(H_1,\Z)\oplus\Ext(H_0,\Z)$, and $\Ext(\Z,\Z)=0$.`, R`$\Hom(${Zp(b)}\oplus\Z/${t},\Z)=${Zp(b)}$. The torsion disappears.`],
          };
        },
        (r) => {
          const b1 = r.int(0, 4), b2 = r.int(b1 ? 0 : 1, 9), x = 2 - 2 * b1 + b2;
          return {
            q: R`A closed connected orientable $4$-manifold has $\rank H_1=${b1}$ and $\chi=${x}$. What is $\rank H_2$?`, a: b2, v: x - (1 - b1 - b1 + 1),
            why: [R`Duality gives $b_4=b_0=1$ and $b_3=b_1=${b1}$.`, R`$\chi=1-${b1}+b_2-${b1}+1=${x}$.`, R`So $b_2=${x}-2+${2 * b1}=${b2}$.`],
          };
        },
        (r) => {
          let a, b, c, d, L; do { a = r.int(-4, 4); b = r.int(-4, 4); c = r.int(-4, 4); d = r.int(-4, 4); L = 1 - (a + d) + a * d - b * c; } while ((b === 0 && c === 0) || (!L && r.bool(0.7)));
          return {
            lv: 2, q: R`$f:T^2\to T^2$ is homotopic to the map induced by $A=${f.mat([[a, b], [c, d]])}$. Compute the Lefschetz number $L(f)$.`, a: L, v: f.det([[1 - a, -b], [-c, 1 - d]]),
            why: [R`On $H_0$ the trace is $1$. On $H_1$ it is $\tr A=${a + d}$. On $H_2$ it is $\det A=${a * d - b * c}$.`, R`$L(f)=1-${f.par(a + d)}+${f.par(a * d - b * c)}=${L}$, which equals $\det(I-A)$.`, L ? R`Since $L(f)\ne0$, every map homotopic to $f$ has a fixed point.` : R`$L(f)=0$, so the theorem says nothing. Here $A$ has eigenvalue $1$, and adding a suitable translation removes all fixed points.`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`\pi_2(T^2)`, "0", R`The universal cover of $T^2$ is $\R^2$, which is contractible.`],
            [R`\pi_2(\R P^2)`, R`\Z`, R`The universal cover is $S^2$, and $\pi_2(S^2)=\Z$.`],
            [R`\pi_3(S^2)`, R`\Z`, R`The Hopf fibration $S^1\to S^3\to S^2$ gives $\pi_3(S^2)\cong\pi_3(S^3)=\Z$.`],
            [R`\pi_2(\C P^3)`, R`\Z`, R`$\C P^3$ is simply connected, so by Hurewicz $\pi_2\cong H_2=\Z$.`],
            [R`\pi_3(\C P^2)`, "0", R`In $S^1\to S^5\to\C P^2$, $\pi_3(S^5)=0$ and $\pi_2(S^1)=0$ surround it.`],
            [R`\pi_2(S^1\vee S^2)`, R`\bigoplus_{\Z}\Z`, R`The universal cover is a line with a sphere attached at each integer. It is simply connected with $H_2$ free on those spheres.`],
            [R`\pi_2(S^2\times S^2)`, R`\Z\oplus\Z`, R`Homotopy groups of a product are products.`],
            [R`\pi_4(S^5\vee S^6)`, "0", R`The wedge is built from a point and cells of dimension at least $5$, so it is $4$-connected.`],
          ]);
          return { lv: 2, q: R`What is $${c[0]}$?`, mc: ["$" + c[1] + "$", ...["0", R`\Z`, R`\Z/2`, R`\Z\oplus\Z`, R`\bigoplus_{\Z}\Z`].filter((x) => x !== c[1]).slice(0, 4).map((x) => "$" + x + "$")], hint: R`Pass to the universal cover, or use a fibration. Higher homotopy groups do not change under covers.`, why: [c[2], R`So $${c[0]}=${c[1]}$.`] };
        },
        (r) => {
          const n = r.int(2, 6), k = r.pick([-3, -2, -1, 1, 2, 3]), L = k === 1 ? n + 1 : (k ** (n + 1) - 1) / (k - 1);
          return {
            lv: 2, q: R`$f:\C P^{${n}}\to\C P^{${n}}$ acts on $H^2$ as multiplication by $${k}$. Compute $L(f)$.`, a: L, v: num.sum((i) => k ** i, 0, n),
            why: [R`On $H^{2i}$, generated by $x^i$, $f^*$ is multiplication by $(${k})^i$. Traces on cohomology and homology over $\Q$ agree.`, R`$L(f)=\sum_{i=0}^{${n}}(${k})^i=${L}$.`, L ? R`Nonzero, so $f$ has a fixed point.` : R`It is $0$. The only way to get $0$ is multiplication by $-1$ with $${n}$ odd, so for even $n$ every self-map of $\C P^n$ has a fixed point.`],
          };
        },
        {
          lv: 2, q: R`Which graded groups $(H_0,H_1,\dots)$ can be the integral homology of a closed connected **orientable** manifold of the stated dimension?`,
          multi: [[R`Dimension $3$: $\Z,\ \Z/5,\ 0,\ \Z$`, true], [R`Dimension $4$: $\Z,\ 0,\ \Z,\ 0,\ \Z$`, true], [R`Dimension $3$: $\Z,\ \Z,\ 0,\ \Z$`, false], [R`Dimension $4$: $\Z,\ 0,\ 0,\ \Z/3,\ \Z$`, false], [R`Dimension $2$: $\Z,\ \Z^3,\ \Z$`, false]],
          hint: R`Check $b_k=b_{n-k}$ and that $H_{n-1}$ is free. In dimension $2$, the form on $H^1$ is alternating.`,
          why: [R`The lens space $L(5,1)$ and $\C P^2$ realize the first two.`, R`The third has $b_1=1\ne b_2=0$.`, R`The fourth has torsion in $H_{n-1}$, which is impossible when orientable.`, R`On a surface the cup product on $H^1(M;\Q)$ is a nondegenerate alternating form, so $b_1$ is even.`],
        },
        {
          lv: 3, q: R`Order the proof that a closed connected simply connected $3$-manifold $M$ is homotopy equivalent to $S^3$. (Use that $M$ has the homotopy type of a CW complex.)`,
          order: [R`$\pi_1(M)=0$ makes $M$ orientable, so $H_3(M)=\Z$`, R`$H_1(M)=0$, so by duality $H_2(M)\cong H^1(M)=0$`, R`$M$ is $2$-connected by Hurewicz, so $\pi_3(M)\cong H_3(M)=\Z$`, R`A generator is a map $f:S^3\to M$ inducing isomorphisms on all $H_i$`, R`$f$ is a homology isomorphism between simply connected CW complexes, so Whitehead's theorem applies`],
          why: [R`Orientability comes first because integral duality needs it.`, R`$H_2=0$ gives $\pi_2=0$ by Hurewicz, which is needed before Hurewicz can be used in degree $3$.`, R`That gives an actual map, and Whitehead's theorem needs one.`],
        },
        {
          lv: 3, q: R`Which step fails? **Claim:** every map $f:S^1\to S^1$ has a fixed point.`,
          mc: [R`$S^1$ is a finite simplicial complex, so the Lefschetz theorem applies to it`, R`$f_*$ has trace $1$ on $H_0(S^1;\Q)$ and $d=\deg f$ on $H_1(S^1;\Q)$, so $L(f)=1-d$`, R`$L(f)\ne0$ for every $f$`, R`A map with $L(f)\ne0$ has a fixed point`], keep: true, ans: 2,
          why: [R`Steps 1, 2 and 4 are correct.`, R`$L(f)=0$ when $d=1$, for example for rotations, which have no fixed points when the angle is not a multiple of $2\pi$.`, R`So the argument only proves that maps of degree $d\ne1$ have fixed points.`],
        },
        {
          lv: 3, q: R`Prove that a closed manifold $M$ of odd dimension $n$ has $\chi(M)=0$, orientable or not. (You may assume its homology is finitely generated.)`,
          proof: {
            model: [R`Let $F=\Z/2$ and $\beta_k=\dim_FH_k(M;F)$. These are finite, and zero for $k>n$.`, R`$\chi(M)=\sum(-1)^k\beta_k$: by universal coefficients, each $\Z$ in $H_k(M;\Z)$ adds $1$ to $\beta_k$, and each $\Z/2^j$ adds $1$ to both $\beta_k$ and $\beta_{k+1}$, which cancels. Odd torsion adds nothing.`, R`Every manifold is $\Z/2$-orientable, so Poincaré duality gives $H_{n-k}(M;F)\cong H^k(M;F)$. Over a field, $H^k(M;F)\cong\Hom_F(H_k(M;F),F)$, so $\beta_{n-k}=\beta_k$.`, R`In $\sum_{k=0}^n(-1)^k\beta_k$, pair $k$ with $n-k$. Since $n$ is odd, $k\ne n-k$ and the signs $(-1)^k$ and $(-1)^{n-k}$ are opposite.`, R`Each pair contributes $0$, so $\chi(M)=0$.`],
            rubric: [R`Uses $\Z/2$ coefficients to cover the nonorientable case`, R`Justifies that $\chi$ can be computed with field coefficients`, R`Derives $\beta_k=\beta_{n-k}$ and cancels in pairs using $n$ odd`],
          },
        },
      ],
    },
  });
})();
