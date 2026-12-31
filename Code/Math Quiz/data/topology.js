/* Topology */
(function () {
  const { f, fig } = MQ, R = String.raw, P = fig.P;
  const range = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a);
  const pool = (r, T, F, nT, nF) => {
    const a = r.sample(T, nT), b = r.sample(F, nF);
    return { multi: [...a.map((x) => [x[0], true]), ...b.map((x) => [x[0], false])], why: [...a, ...b].map((x) => x[1]) };
  };
  /* finite spaces: points 1..n, subsets are bitmasks */
  const el = (m) => range(12).filter((i) => (m >> i) & 1).map((i) => i + 1);
  const S = (m) => (m ? "\\{" + el(m).join(",") + "\\}" : "\\varnothing");
  const bits = (m) => el(m).length;
  const gen = (n, sub) => { const full = (1 << n) - 1; let T = new Set([0, full, ...sub]); for (;;) { const A = [...T], k = A.length; A.forEach((x) => A.forEach((y) => { T.add(x | y); T.add(x & y); })); if (T.size === k) return [...T].sort((a, b) => bits(a) - bits(b) || a - b); } };
  const nb = (n, sub) => range(n).map((i) => sub.filter((s) => (s >> i) & 1).reduce((a, b) => a & b, (1 << n) - 1));
  const upsets = (n, N) => range(1 << n).filter((U) => range(n).every((i) => !((U >> i) & 1) || (N[i] & ~U) === 0));
  const randSub = (r, n, k) => { const all = range((1 << n) - 2, 1); return r.sample(all, k); };
  const list = (T) => "\\{" + T.map(S).join(",\\ ") + "\\}";
  const letters = fig.draw(340, 90, [
    P.circle(50, 45, 26, { c: 1 }), P.text(50, 82, "circle", { size: 11 }),
    P.line(110, 45, 170, 45, { c: 1 }), P.text(140, 82, "segment", { size: 11 }),
    P.line(225, 45, 225, 15, { c: 1 }), P.line(225, 45, 198, 62, { c: 1 }), P.line(225, 45, 252, 62, { c: 1 }), P.dot(225, 45, "", { c: 2 }), P.text(225, 82, "triod", { size: 11 }),
    P.circle(283, 45, 15, { c: 1 }), P.circle(313, 45, 15, { c: 1 }), P.dot(298, 45, "", { c: 2 }), P.text(298, 82, "figure eight", { size: 11 }),
  ], "Circle, segment, triod, figure eight");
  const poly4 = (w) => {
    const n = w.length, c = [110, 100], V = range(n).map((i) => [c[0] + 74 * Math.sin((2 * Math.PI * (i - 0.5)) / n), c[1] - 74 * Math.cos((2 * Math.PI * (i - 0.5)) / n)]), col = { a: 1, b: 2, c: 3 };
    return fig.draw(220, 200, w.flatMap((s, i) => {
      const A = V[i], B = V[(i + 1) % n], [p, q] = s[1] > 0 ? [A, B] : [B, A], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], h = [m[0] + (q[0] - p[0]) * 0.06, m[1] + (q[1] - p[1]) * 0.06];
      return [P.line(p[0], p[1], q[0], q[1], { c: col[s[0]], w: 2.4 }), P.head(p[0], p[1], h[0], h[1], { c: col[s[0]] }), P.text(c[0] + (m[0] - c[0]) * 1.27, c[1] + (m[1] - c[1]) * 1.27, s[0], { c: col[s[0]] })];
    }), "Polygon with edges to be glued in pairs");
  };
  const wT = (w) => w.map(([x, e]) => x + (e < 0 ? "^{-1}" : "")).join("");
  const free = (w) => { const o = []; w.forEach((g) => { const l = o[o.length - 1]; if (l && l[0] === g[0] && l[1] === -g[1]) o.pop(); else o.push(g); }); return o; };
  const loopFig = fig.draw(300, 150, [P.ellipse(150, 75, 130, 64, { c: 0 }), P.circle(150, 75, 16, { c: 2, fill: true }), P.path("M60 75C80 20 220 10 226 72C230 130 90 140 60 75", { c: 1 }), P.head(140, 30, 153, 29.4, { c: 1 }), P.path("M60 75C70 48 112 34 116 66C118 98 78 104 60 75", { c: 3 }), P.head(86, 49.4, 95, 47.3, { c: 3 }), P.dot(60, 75, "x_0", { c: 4, dx: -16, dy: 0 }), P.text(240, 58, "a", { c: 1 }), P.text(128, 92, "b", { c: 3, size: 13 })], "Annulus with a loop around the hole and a loop that can be shrunk");

  MQ.add("topology", {
    /* ------------------------------------------------------------------ */
    spacest: {
      guide: {
        ideas: [
          R`A **topology** on $X$ is a collection of subsets, the **open sets**, containing $\varnothing$ and $X$ and closed under **arbitrary unions** and **finite intersections**.`,
          R`A **basis** $\mathcal B$: the sets cover $X$, and whenever $x\in B_1\cap B_2$ there is $B_3\in\mathcal B$ with $x\in B_3\subseteq B_1\cap B_2$. Open sets are the unions of basis sets.`,
          R`Any family of sets is a **subbasis**: take finite intersections, then unions. This gives the smallest topology containing the family.`,
          R`$\mathcal T'$ is **finer** than $\mathcal T$ if $\mathcal T\subseteq\mathcal T'$. Finer means more open sets.`,
          R`Examples on $\R$: standard, lower limit (basis $[a,b)$), cofinite (complement finite, or empty), cocountable, rays $(a,\infty)$, discrete, indiscrete.`,
        ],
        approach: [
          R`To show $U$ is open, fit a basis set around each point of $U$. To show it isn't, name a point where none fits.`,
          R`To compare topologies, check that each basis set of one is open in the other.`,
          R`$x_n\to x$ means every open set containing $x$ contains $x_n$ for all large $n$. In odd topologies, use this definition and not distance.`,
          R`On a finite set, find the smallest open set $N(x)$ around each point. They determine everything.`,
        ],
        ex: {
          q: R`Is $[0,1)$ open in the standard topology on $\R$? In the lower limit topology?`,
          s: [R`Standard: every interval $(a,b)$ around $0$ contains negative numbers, so none fits inside $[0,1)$.`, R`Lower limit: $[0,1)$ is itself a basis set.`],
          a: R`No; yes. The lower limit topology is strictly finer.`,
          fig: fig.numline(-1, 2, [[0, 1, true, false]], [[0, "0"], [1, "1"]]),
        },
        traps: [
          R`Infinite intersections of open sets need not be open: $\bigcap(-\frac1n,\frac1n)=\{0\}$.`,
          R`"Not open" doesn't mean "closed". $[0,1)$ is neither in the standard topology, and $\varnothing$ is always both.`,
          R`A union of two topologies is usually not a topology.`,
        ],
      },
      qs: [
        (r) => {
          const n = 4, sub = randSub(r, n, r.int(2, 3)), T = gen(n, sub);
          return {
            q: R`On $X=\{1,2,3,4\}$, how many open sets does the topology generated by the subbasis $${list(sub)}$ have? Count $\varnothing$ and $X$.`, a: T.length, v: upsets(n, nb(n, sub)).length,
            hint: R`Form finite intersections first, then all unions.`,
            why: [R`Every set in the subbasis is open, and so are their intersections and unions, $\varnothing$ and $X$.`, R`The smallest open sets around $1,2,3,4$ are $${nb(n, sub).map(S).join(",\\ ")}$. Open sets are exactly the unions of these.`, R`Complete list: $${list(T)}$, which has $${T.length}$ members.`],
          };
        },
        (r) => {
          let A, B; do { [A, B] = randSub(r, 5, 2); } while ((A & B) === 0 || (A | B) === 31 || (A & ~B) === 0 || (B & ~A) === 0); const I = A & B, U = A | B;
          return {
            q: R`You want $${S(A)}$ and $${S(B)}$ to be open in $X=\{1,2,3,4,5\}$. Which of these lists is a topology?`, mc: [R`$\{\varnothing,${S(I)},${S(A)},${S(B)},${S(U)},X\}$`, R`$\{\varnothing,${S(A)},${S(B)},${S(U)},X\}$`, R`$\{\varnothing,${S(I)},${S(A)},${S(B)},X\}$`, R`$\{\varnothing,${S(I)},${S(A)},${S(B)},${S(U)}\}$`],
            hint: R`Check $X$, then the union and the intersection of the two biggest crossing sets.`,
            why: [R`$${S(A)}\cap${S(B)}=${S(I)}$ must be present. One list omits it.`, R`$${S(A)}\cup${S(B)}=${S(U)}$ must be present. Another omits it.`, R`$X$ itself must be open, and a third list omits that. The remaining list is closed under unions and intersections.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = a + r.int(1, 4), N = ["Standard", "Lower limit", "Cofinite", "Cocountable", "Rays $(c,\\infty)$, with $\\varnothing$ and $\\R$"];
          const c = r.pick([
            [R`[${a},${b})`, [0, 1, 0, 0, 0], R`$[${a},${b})$ is a basis set of the lower limit topology. In the standard topology no interval around $${a}$ fits. Its complement is uncountable, and it isn't a ray.`],
            [R`(${a},${b})`, [1, 1, 0, 0, 0], R`$(${a},${b})$ is a standard basis set, and $(${a},${b})=\bigcup_{c>${a}}[c,${b})$. Its complement is uncountable, and it isn't a ray.`],
            [R`\R\setminus\{${a},${b}\}`, [1, 1, 1, 1, 0], R`The complement $\{${a},${b}\}$ is finite, hence countable, and closed in the standard topology. The set isn't a ray.`],
            [R`\R\setminus\Z`, [1, 1, 0, 1, 0], R`$\R\setminus\Z$ is a union of open intervals. Its complement $\Z$ is countable but not finite.`],
            [R`\R\setminus\Q`, [0, 0, 0, 1, 0], R`Every interval $(a,b)$ or $[a,b)$ contains rationals, so no such basis set fits inside. The complement $\Q$ is countable.`],
            [R`(${a},\infty)`, [1, 1, 0, 0, 1], R`An open ray is a union of intervals $(${a},b)$ and of $[c,d)$ with $c>${a}$. Its complement $(-\infty,${a}]$ is uncountable.`],
            [R`[${a},\infty)`, [0, 1, 0, 0, 0], R`$[${a},\infty)=\bigcup_n[${a},${a}+n)$ is open in the lower limit topology. No open interval around $${a}$ fits, and $[${a},\infty)$ is not of the form $(c,\infty)$.`],
            [R`\R\setminus\{${a}+\tfrac1n:n\ge1\}`, [0, 0, 0, 1, 0], R`Look at the point $${a}$, which is in the set. Every $(u,v)$ or $[u,v)$ containing $${a}$ contains $${a}+\frac1n$ for large $n$. The complement is countable but infinite.`],
          ]);
          return { q: R`In which of these topologies on $\R$ is $${c[0]}$ open?`, multi: N.map((x, i) => [x, !!c[1][i]]), hint: R`For cofinite and cocountable, look at the complement. For the first two, look at the worst point of the set.`, why: [c[2], R`So it is open in: ${N.filter((_, i) => c[1][i]).map((x) => x.toLowerCase().replace("\\r", "\\R")).join("; ")}.`] };
        },
        (r) => {
          const c = r.int(-5, 5), O = [R`To every point of $\R$`, R`Only to $${c}$`, R`To no point`, R`Exactly to the points $x\le${c}$`], cc = f.sg(c).trim();
          const k = r.pick([
            [R`x_n=n${c ? f.sg(c) : ""}`, "cofinite topology", 0, R`A nonempty open set misses only finitely many points, and the $x_n$ are distinct, so it contains all but finitely many $x_n$.`],
            [R`x_n=${c}+\frac1n`, "cocountable topology", 2, R`For any $x$, the set $\R\setminus\{x_n:x_n\ne x\}$ is open and contains $x$, but contains at most one $x_n$. In this topology only eventually constant sequences converge.`],
            [R`x_n=${c}+\frac1n`, "lower limit topology", 1, R`A basis set around $${c}$ contains some $[${c},${c}+\varepsilon)$, which contains $x_n$ for large $n$. Other points are separated from the tail already in the standard topology.`],
            [R`x_n=${c}-\frac1n`, "lower limit topology", 2, R`The open set $[${c},${c + 1})$ contains $${c}$ but no $x_n$, so $x_n\not\to${c}$. Any other limit is impossible already in the coarser standard topology.`],
            [R`x_n=${c}+\frac1n`, "topology of rays $(a,\\infty)$", 3, R`If $x\le${c}$ and $(a,\infty)\ni x$, then $a<${c}<x_n$ for all $n$. If $x>${c}$, pick $a$ with $${c}<a<x$. Then eventually $x_n<a$.`],
            [R`x_n=${c}`, "cofinite topology", 1, R`A constant sequence converges to its value. If $x\ne${c}$, then $\R\setminus\{${c}\}$ is an open set around $x$ containing no $x_n$.`],
            [R`x_n=${c}+(-1)^n`, "indiscrete topology", 0, R`The only open set containing a point is $\R$, which contains every $x_n$.`],
            [R`x_n=${c}+(-1)^n`, "cofinite topology", 2, R`$x_n$ alternates between $${c - 1}$ and $${c + 1}$. Any $x$ differs from one of them, and removing that value gives an open set around $x$ that misses every second term.`],
            [R`x_n=${c}-n`, "topology of rays $(a,\\infty)$", 2, R`For any $x$, the ray $(x-1,\infty)$ is open and contains $x$, but $x_n<x-1$ for all large $n$.`],
          ]);
          return { lv: 2, q: R`To which points does $${k[0]}$ converge in $\R$ with the ${k[1]}?`, mc: O, keep: true, ans: k[2], hint: R`$x_n\to x$ iff each open set containing $x$ contains all but finitely many terms.`, why: [k[3], R`So the sequence converges ${["to every point. Limits are not unique here because the space is not Hausdorff", "only to $" + c + "$", "to no point", "exactly to the points $x\\le" + c + "$, and limits aren't unique"][k[2]]}.`] };
        },
        (r) => ({
          lv: 2, q: R`Select every collection that is a basis for the **standard** topology on $\R^2$.`, hint: R`A basis of open sets must offer arbitrarily small sets around every point.`,
          ...pool(r, [
            [R`Open discs with rational radius and centre in $\Q^2$`, R`Rational discs: between any $x$ and the edge of a ball around it there is room for a rational disc containing $x$.`], [R`Open discs of radius less than $1$`, R`Only small discs matter, so restricting to radius $<1$ loses nothing.`], [R`Open squares $(a,b)\times(c,d)$ with $b-a=d-c$`, R`Every disc contains a square around each of its points and vice versa.`], [R`Interiors of all triangles`, R`Around any point of an open set there is a small triangle inside it.`], [R`Open discs of radius $\frac1n$, $n=1,2,3,\dots$`, R`Radii $\frac1n$ tend to $0$, and all centres are allowed.`],
          ], [
            [R`Open discs of radius at least $1$`, R`Discs of radius $\ge1$ never fit inside a disc of radius $\frac12$.`], [R`Closed discs of positive radius`, R`A closed disc isn't an open set, so it can't be in a basis. (These generate the discrete topology: two closed discs can meet in one point.)`], [R`Open discs centred at the origin`, R`No disc about $0$ fits inside a small disc around $(5,0)$.`], [R`Strips $(a,b)\times\R$`, R`A strip is unbounded in $y$, so it fits in no disc. Strips together with $\R\times(c,d)$ form a subbasis.`], [R`Open half planes`, R`Open half planes are unbounded, so they form only a subbasis.`],
          ], 2, 2),
        }),
        {
          lv: 2, q: R`Select every true statement about topologies on $\R$.`, hint: R`Finer means more open sets. Compare basis sets.`,
          multi: [[R`The lower limit topology is finer than the standard topology`, true], [R`The cofinite topology is finer than the standard topology`, false], [R`The lower limit and upper limit (basis $(a,b]$) topologies are comparable`, false], [R`The smallest topology containing both the lower and upper limit topologies is discrete`, true], [R`If every singleton is open, the topology is discrete`, true], [R`If every singleton is closed, the topology is discrete`, false]],
          why: [R`$(a,b)=\bigcup_{c\in(a,b)}[c,b)$, so standard open sets are lower limit open. $[a,b)$ shows the inclusion is strict.`, R`Cofinite sets are standard open, so the cofinite topology is **coarser**.`, R`$[0,1)$ is not upper limit open at $0$, and $(0,1]$ is not lower limit open at $1$. But $(a-1,a]\cap[a,a+1)=\{a\}$, so together they give all singletons, hence all sets.`, R`In the standard topology singletons are closed but not open.`],
        },
        {
          lv: 2, q: R`"If $\mathcal T_1,\mathcal T_2$ are topologies on $X$, so is $\mathcal T_1\cup\mathcal T_2$." Which step fails?`, keep: true, ans: 1, hint: R`Where do $U$ and $V$ come from?`,
          mc: [R`$\varnothing$ and $X$ lie in both, so they lie in $\mathcal T_1\cup\mathcal T_2$`, R`If $U,V\in\mathcal T_1\cup\mathcal T_2$, then both lie in the same $\mathcal T_i$, so $U\cap V\in\mathcal T_i$`, R`If two sets lie in the same $\mathcal T_i$, then their union also lies in $\mathcal T_i$`],
          why: [R`$U$ may come from $\mathcal T_1$ and $V$ from $\mathcal T_2$. Then nothing puts $U\cap V$ in either.`, R`On $\{1,2,3\}$ take $\mathcal T_1=\{\varnothing,\{1,2\},X\}$ and $\mathcal T_2=\{\varnothing,\{2,3\},X\}$. The union contains $\{1,2\}$ and $\{2,3\}$ but not $\{2\}$.`, R`The **intersection** of topologies is always a topology.`],
        },
        {
          lv: 2, q: R`$\mathcal B$ covers $X$ and satisfies the basis condition. Let $\mathcal T$ be all unions of members of $\mathcal B$. Order the proof that $\mathcal T$ is closed under $U\cap V$.`, hint: R`Work at one point of the intersection.`,
          order: [R`Let $U,V\in\mathcal T$ and let $x\in U\cap V$ be arbitrary`, R`Since $U$ and $V$ are unions of basis sets, there are $B_1,B_2\in\mathcal B$ with $x\in B_1\subseteq U$ and $x\in B_2\subseteq V$`, R`By the basis condition there is $B_x\in\mathcal B$ with $x\in B_x\subseteq B_1\cap B_2$`, R`So $x\in B_x\subseteq U\cap V$, and this holds for every $x\in U\cap V$`, R`Hence $U\cap V=\bigcup_{x\in U\cap V}B_x\in\mathcal T$`],
          why: [R`$B_1,B_2$ must exist before the basis condition can be applied to them.`, R`The union in the last step needs a set $B_x$ for **every** $x$ in $U\cap V$.`],
        },
        {
          lv: 2, q: R`Let $\mathcal T=\{\varnothing,\R\}\cup\{(a,\infty):a\in\R\}$. Prove $\mathcal T$ is a topology, and that the intersection of any two nonempty open sets is nonempty.`, hint: R`For unions, consider the infimum of the left endpoints.`,
          proof: {
            model: [R`$\varnothing,\R\in\mathcal T$ by definition.`, R`Unions: discard empty sets. If some member is $\R$, or there are none left, the union is $\R$ or $\varnothing$. Otherwise it is $\bigcup_i(a_i,\infty)$. Let $m=\inf a_i$. If $m=-\infty$ the union is $\R$.`, R`If $m$ is finite, the union is $(m,\infty)$: each $(a_i,\infty)\subseteq(m,\infty)$, and if $x>m$ then some $a_i<x$ by definition of the infimum, so $x\in(a_i,\infty)$.`, R`Intersections of two: $(a,\infty)\cap(b,\infty)=(\max(a,b),\infty)$, and intersecting with $\R$ or $\varnothing$ changes nothing or gives $\varnothing$. Finite intersections follow by induction.`, R`This formula also shows two nonempty open sets meet. So the space isn't Hausdorff.`],
            rubric: [R`Checks $\varnothing$ and $\R$`, R`Handles arbitrary unions through the infimum, including $-\infty$`, R`Proves both inclusions for the union, with strict inequality $x>m$`, R`Computes finite intersections and draws the final conclusion`],
          },
        },
        {
          lv: 3, q: R`Give $\Z$ the topology with basis the arithmetic progressions $a+n\Z$, $n\ge1$. Show each $a+n\Z$ is closed, and deduce that there are infinitely many primes.`, hint: R`Which integers are not divisible by any prime? Could that set be open?`,
          proof: {
            model: [R`These sets form a basis: they cover $\Z$, and if $x\in(a+n\Z)\cap(b+m\Z)$ then $x\in x+nm\Z\subseteq(a+n\Z)\cap(b+m\Z)$.`, R`The complement of $a+n\Z$ is $\bigcup_{k=1}^{n-1}(a+k+n\Z)$, which is open. So $a+n\Z$ is closed.`, R`Every integer except $\pm1$ is divisible by a prime ($0$ by all of them), so $\Z\setminus\{1,-1\}=\bigcup_pp\Z$.`, R`If there were finitely many primes, this would be a finite union of closed sets, hence closed, and $\{1,-1\}$ would be open.`, R`But a nonempty open set contains some $a+n\Z$, which is infinite. Contradiction.`],
            rubric: [R`Verifies the basis condition`, R`Shows progressions are closed by writing the complement as a union of progressions`, R`Writes $\Z\setminus\{\pm1\}$ as a union over primes`, R`Uses that nonempty open sets are infinite`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    closure: {
      guide: {
        ideas: [
          R`The **closure** $\overline A$ is the smallest closed set containing $A$. The **interior** $\operatorname{int}A$ is the largest open set inside $A$. The **boundary** is $\partial A=\overline A\setminus\operatorname{int}A=\overline A\cap\overline{X\setminus A}$.`,
          R`$x\in\overline A$ iff every open set containing $x$ meets $A$.`,
          R`$x$ is a **limit point** of $A$ if every open set containing $x$ meets $A\setminus\{x\}$. $\overline A=A\cup\{\text{limit points}\}$.`,
          R`$A$ is **dense** if $\overline A=X$: every nonempty open set meets $A$.`,
          R`Duality: $X\setminus\overline A=\operatorname{int}(X\setminus A)$. Also $\overline{A\cup B}=\overline A\cup\overline B$ and $\operatorname{int}(A\cap B)=\operatorname{int}A\cap\operatorname{int}B$.`,
        ],
        approach: [
          R`Test membership with basis sets: does every basis set around $x$ meet $A$? Does some basis set around $x$ stay inside $A$?`,
          R`Always ask: closure in which space, with which topology?`,
          R`For a claimed identity, test $A=\Q$ and $B=\R\setminus\Q$, or two adjacent open intervals.`,
        ],
        ex: {
          q: R`Find the closure of $(0,1)$ in $\R$ with the standard, lower limit and cofinite topologies.`,
          s: [R`Standard: every interval around $0$ or $1$ meets $(0,1)$: $[0,1]$.`, R`Lower limit: $[0,\varepsilon)$ meets $(0,1)$, but $[1,2)$ does not: $[0,1)$.`, R`Cofinite: closed sets are finite or $\R$, and $(0,1)$ is infinite: $\R$.`],
          a: R`$[0,1]$, $[0,1)$, $\R$`,
        },
        traps: [
          R`$\overline{A\cap B}$ can be smaller than $\overline A\cap\overline B$: take $(0,1)$ and $(1,2)$.`,
          R`For infinitely many sets, $\overline{\bigcup A_i}$ can be bigger than $\bigcup\overline{A_i}$.`,
          R`An isolated point of $A$ is in $\overline A$ but is not a limit point.`,
        ],
        fig: fig.draw(320, 150, [P.path("M30 75C30 20 110 15 150 35C195 55 200 110 150 122C100 135 30 130 30 75Z", { c: 1, fill: true, dash: true }), P.circle(90, 78, 20, { c: 3 }), P.dot(90, 78, "x", { c: 3 }), P.circle(184, 78, 20, { c: 2 }), P.dot(184, 78, "y", { c: 2 }), P.circle(265, 78, 20, { c: 4 }), P.dot(265, 78, "z", { c: 4 }), P.text(120, 48, "A", { c: 1 })], "Interior, boundary and exterior points"),
        figcap: R`$x$ is interior, $y$ is a boundary point (every neighbourhood meets $A$ and its complement), and $z$ is in neither $\overline A$ nor $\partial A$.`,
      },
      qs: [
        (r) => {
          const n = 5; let sub, N, A, t, ans, T; const full = 31; do { sub = randSub(r, n, 3); N = nb(n, sub); T = gen(n, sub); A = r.int(1, 30); t = r.int(0, 2); const cl = range(n).reduce((m, i) => m | (N[i] & A ? 1 << i : 0), 0), it = range(n).reduce((m, i) => m | ((N[i] & ~A) === 0 ? 1 << i : 0), 0); ans = [cl, it, cl & ~it][t]; } while (bits(A) < 2 || !ans || T.length < 6 || T.length > 14 || ans === A || ans === full);
          const cl2 = full & ~T.filter((U) => !(U & A)).reduce((a, b) => a | b, 0), in2 = T.filter((U) => !(U & ~A)).reduce((a, b) => a | b, 0), w = ["closure", "interior", "boundary"][t];
          return {
            q: R`$X=\{1,2,3,4,5\}$ has open sets $${list(T)}$. List the points of the **${w}** of $A=${S(A)}$.`, set: el(ans), v: ans === [cl2, in2, cl2 & ~in2][t],
            hint: R`Find the smallest open set around each point.`,
            why: [R`The smallest open sets around $1,\dots,5$ are $${N.map(S).join(",\\ ")}$.`, ...(t !== 1 ? [R`$x\in\overline A$ iff that set meets $A$: $\overline A=${S(cl2)}$.`] : []), ...(t ? [R`$x\in\operatorname{int}A$ iff that set lies inside $A$: $\operatorname{int}A=${S(in2)}$.`] : []), ...(t === 2 ? [R`$\partial A=\overline A\setminus\operatorname{int}A=${S(ans)}$.`] : [])],
          };
        },
        (r) => {
          const a = r.int(-6, -2), b = a + r.int(1, 3), c = b + r.int(1, 3), d = c + r.int(1, 3), e = d + r.int(1, 2), t = r.int(0, 2), br = () => r.bool(), l = br(), m = br(), u = br();
          const sh = R`${l ? "[" : "("}${a},${b})\cup(${b},${c}${m ? "]" : ")"}\cup\{${d}\}\cup\big((${e},${e + 2}${u ? "]" : ")"}\setminus\Q\big)`;
          const K = [["boundary points of $A$ that are integers less than $" + e + "$", [a, b, c, d], R`Each of $${a},${b},${c},${d}$ has points of $A$ and points outside $A$ in every neighbourhood. $${b}$ is a boundary point since it is missing from $A$ but surrounded by it.`], ["integers in $\\overline A\\setminus A$", [...(l ? [] : [a]), b, ...(m ? [] : [c]), e, e + 1, e + 2], R`The missing endpoints and $${b}$ are limits of points in $A$. On $[${e},${e + 2}]$ the irrationals are dense, so the integers $${e},${e + 1},${e + 2}$ are in $\overline A$, and as rationals they are not in $A$.`], ["isolated points of $A$ together with the integer limit points of $A$ that are less than $" + e + "$", [...range(c - a + 1, a), d], R`$${d}$ is isolated: a short interval around it contains no other point of $A$. Every integer from $${a}$ to $${c}$ is a limit point, including $${b}\notin A$.`]][t];
          return { lv: 2, q: R`Let $A=${sh}$ in $\R$ with the standard topology. List the ${K[0]}.`, set: K[1], hint: R`Treat each piece on its own, then check the points where pieces touch.`, why: [K[2], R`So the list is $${K[1].join(",\\ ")}$.`] };
        },
        (r) => {
          const a = r.int(-5, 4), b = a + r.int(1, 5), D = { std: "standard topology", ll: "lower limit topology (basis $[u,v)$)", cof: "cofinite topology", coc: "cocountable topology", ray: "topology of rays $(u,\\infty)$" };
          const I = `(${a},${b})`, c = r.pick([
            [R`(${a},${b})`, "ll", R`[${a},${b})`, [R`[${a},${b}]`, R`(${a},${b})`, R`(${a},${b}]`], R`$[${a},${a}+\varepsilon)$ always meets $A$, so $${a}\in\overline A$. But $[${b},${b + 1})$ is open, contains $${b}$ and misses $A$.`],
            [R`(${a},${b}]`, "ll", R`[${a},${b}]`, [R`(${a},${b}]`, R`[${a},${b})`, R`(${a},${b})`], R`$[${a},${a}+\varepsilon)$ always meets $A$, so $${a}$ is added. $${b}$ is already in $A$, and points beyond $${b}$ have neighbourhoods $[x,v)$ missing $A$.`],
            [R`(${a},${b})`, "ray", R`(-\infty,${b}]`, [R`[${a},${b}]`, R`[${a},\infty)`, R`\R`], R`Closed sets are $\varnothing$, $\R$ and $(-\infty,u]$. The smallest one containing $A$ is $(-\infty,${b}]$.`],
            [R`\{${a}\}`, "ray", R`(-\infty,${a}]`, [R`\{${a}\}`, R`[${a},\infty)`, R`\R`], R`Closed sets are $\varnothing$, $\R$ and $(-\infty,u]$, so the closure of a single point is a whole ray. Points are not closed in this space.`],
            [R`\{${a},${b}\}`, "cof", R`\{${a},${b}\}`, [R`\R`, R`[${a},${b}]`, R`\varnothing`], R`Finite sets are closed in the cofinite topology.`],
            [R`(${a},${b})`, "cof", R`\R`, [R`[${a},${b}]`, R`(${a},${b})`, R`[${a},${b})`], R`Closed sets are the finite sets and $\R$. $A$ is infinite, so only $\R$ contains it.`],
            [R`\Q`, "coc", R`\Q`, [R`\R`, R`\R\setminus\Q`, R`\Z`], R`Closed sets are the countable sets and $\R$. $\Q$ is countable, so it is already closed, although it is dense in the standard topology.`],
            [R`[${a},${b}]`, "coc", R`\R`, [R`[${a},${b}]`, R`(${a},${b})`, R`\Q`], R`Closed sets are the countable sets and $\R$. An interval is uncountable, so only $\R$ contains it.`],
            [R`\{n\in\Z:n\ge${a}\}`, "cof", R`\R`, [R`\{n\in\Z:n\ge${a}\}`, R`[${a},\infty)`, R`\Z`], R`The set is infinite, and the only infinite closed set is $\R$.`],
            [R`\{n\in\Z:n\ge${a}\}`, "ray", R`\R`, [R`\{n\in\Z:n\ge${a}\}`, R`[${a},\infty)`, R`(-\infty,${a}]`], R`Closed sets are $\varnothing$, $\R$ and $(-\infty,u]$. $A$ is unbounded above, so no $(-\infty,u]$ contains it.`],
          ]);
          return { lv: 2, q: R`Find the closure of $A=${c[0]}$ in $\R$ with the ${D[c[1]]}.`, mc: [c[2], ...c[3]].map((x) => `$${x}$`), hint: R`What do the closed sets look like in this topology?`, why: [c[4], R`So $\overline A=${c[2]}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Select every set that is dense in $\R$ (standard topology).`, hint: R`Does it meet every open interval?`,
          ...pool(r, [
            [R`$\{\frac m{2^n}:m\in\Z,\,n\ge0\}$`, R`Dyadic rationals have spacing $2^{-n}$, so they enter every interval.`], [R`$\{m+n\sqrt2:m,n\in\Z\}$`, R`$(\sqrt2-1)^k\to0$ lies in this additive group, and its multiples enter every interval.`], [R`The complement of the Cantor set`, R`The Cantor set contains no interval, so its complement meets every interval.`], [R`$\R\setminus\Q$`, R`Every interval contains irrational numbers.`], [R`$\{\sqrt[3]q:q\in\Q\}$`, R`$x\mapsto\sqrt[3]x$ is a homeomorphism of $\R$, and it carries the dense set $\Q$ to a dense set.`],
          ], [
            [R`$\{n\sqrt2:n\in\Z\}$`, R`$\{n\sqrt2\}$ has gaps of length $\sqrt2$.`], [R`The Cantor set`, R`The Cantor set misses $(\frac13,\frac23)$.`], [R`$\{\frac1n:n\in\Z,\,n\ne0\}$`, R`$\{\frac1n\}$ accumulates only at $0$.`], [R`$\{q\in\Q:q^2>2\}$`, R`Rationals with $q^2>2$ miss $(-\sqrt2,\sqrt2)$.`], [R`$\{x:\sin\frac1x=0\}$`, R`These are $\frac1{k\pi}$, which accumulate only at $0$.`],
          ], 2, 2),
        }),
        {
          lv: 2, q: R`$A,B$ are subsets of an arbitrary space $X$. Select every statement that always holds.`, hint: R`Test with $\Q$ and $\R\setminus\Q$, and with adjacent intervals.`,
          multi: [[R`$\overline{A\cup B}=\overline A\cup\overline B$`, true], [R`$\overline{A\cap B}=\overline A\cap\overline B$`, false], [R`$\operatorname{int}(A\cup B)=\operatorname{int}A\cup\operatorname{int}B$`, false], [R`$\partial A=\partial(X\setminus A)$`, true], [R`$\partial(\overline A)=\partial A$`, false], [R`If $A\subseteq B$ then $\partial A\subseteq\partial B$`, false]],
          why: [R`$\overline A\cup\overline B$ is closed and contains $A\cup B$, which gives one inclusion. Monotonicity gives the other.`, R`$A=(0,1)$, $B=(1,2)$: $\overline{A\cap B}=\varnothing$ but $\overline A\cap\overline B=\{1\}$.`, R`$A=\Q$, $B=\R\setminus\Q$: both interiors are empty but $A\cup B=\R$.`, R`$\partial A=\overline A\cap\overline{X\setminus A}$ is symmetric in $A$ and its complement.`, R`$\partial\Q=\R$ but $\partial\overline\Q=\partial\R=\varnothing$. This also refutes the last one, with $\Q\subseteq\R$.`],
        },
        {
          lv: 2, q: R`"For any family, $\overline{\bigcup_iA_i}\subseteq\bigcup_i\overline{A_i}$." Which step fails?`, keep: true, ans: 2, hint: R`Try $A_q=\{q\}$ for $q\in\Q$.`,
          mc: [R`Let $x\in\overline{\bigcup A_i}$. Every open set containing $x$ meets $\bigcup A_i$`, R`So for every open $U\ni x$ there is an index $i$ with $U\cap A_i\ne\varnothing$`, R`So there is an index $i$ such that every open $U\ni x$ meets $A_i$`, R`If every open $U\ni x$ meets $A_i$, then $x\in\overline{A_i}\subseteq\bigcup\overline{A_i}$`],
          why: [R`The index may depend on $U$. Swapping "for every $U$ there is $i$" into "there is $i$ for every $U$" is not allowed.`, R`With $A_q=\{q\}$, $q\in\Q$, the left side is $\R$ and the right side is $\Q$.`, R`For **finitely** many sets it works: if each $A_i$ were missed by some $U_i$, then $\bigcap U_i$ would be open and miss them all.`],
        },
        {
          lv: 2, q: R`Order the proof: if every open set containing $x$ meets $A$, then $x\in\overline A$.`, hint: R`Prove the contrapositive.`,
          order: [R`Suppose $x\notin\overline A$`, R`$\overline A$ is closed, so $U=X\setminus\overline A$ is open, and $x\in U$ by this assumption`, R`Since $A\subseteq\overline A$, this $U$ satisfies $U\cap A=\varnothing$`, R`So some open set containing $x$ misses $A$. That is the contrapositive of the claim`],
          why: [R`The complement of the closure is the natural open set to use. It must be defined before we can say it misses $A$.`],
        },
        {
          lv: 2, q: R`Prove $\partial A=\varnothing$ if and only if $A$ is both open and closed.`, hint: R`$\operatorname{int}A\subseteq A\subseteq\overline A$.`,
          proof: {
            model: [R`Always $\operatorname{int}A\subseteq A\subseteq\overline A$, and $\partial A=\overline A\setminus\operatorname{int}A$.`, R`If $\partial A=\varnothing$, then $\overline A\subseteq\operatorname{int}A$, so all three sets are equal: $\operatorname{int}A=A=\overline A$.`, R`$A=\operatorname{int}A$ is open and $A=\overline A$ is closed.`, R`Conversely, if $A$ is open then $\operatorname{int}A=A$, and if $A$ is closed then $\overline A=A$. So $\partial A=A\setminus A=\varnothing$.`],
            rubric: [R`Uses the chain $\operatorname{int}A\subseteq A\subseteq\overline A$`, R`Deduces equality from an empty boundary`, R`Concludes both open and closed`, R`Proves the converse`],
          },
        },
        {
          lv: 3, q: R`Let $A$ be dense in $X$ and $U\subseteq X$ open. Prove $\overline{A\cap U}=\overline U$, and show by example that this can fail if $U$ is not open.`, hint: R`For $x\in\overline U$ and an open $V\ni x$, consider $V\cap U$.`,
          proof: {
            model: [R`$A\cap U\subseteq U$ gives $\overline{A\cap U}\subseteq\overline U$.`, R`Let $x\in\overline U$ and let $V$ be any open set containing $x$. Then $V\cap U\ne\varnothing$.`, R`$V\cap U$ is open, as both sets are open, and nonempty. Since $A$ is dense, $A\cap(V\cap U)\ne\varnothing$.`, R`So $V$ meets $A\cap U$. As $V$ was arbitrary, $x\in\overline{A\cap U}$.`, R`Counterexample for non-open sets: $X=\R$, $A=\Q$, $U=\{\sqrt2\}$. Then $\overline{A\cap U}=\varnothing$ but $\overline U=\{\sqrt2\}$.`],
            rubric: [R`Proves the easy inclusion`, R`Takes an arbitrary neighbourhood $V$ of $x\in\overline U$`, R`Uses that $V\cap U$ is open and nonempty, then density`, R`Gives a correct counterexample`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    contt: {
      guide: {
        ideas: [
          R`$f:X\to Y$ is **continuous** if $f^{-1}(V)$ is open for every open $V\subseteq Y$. It is enough to check a basis or subbasis of $Y$. Equivalent: preimages of closed sets are closed; $f(\overline A)\subseteq\overline{f(A)}$ for all $A$.`,
          R`A **homeomorphism** is a continuous bijection with continuous inverse. It carries open sets to open sets both ways.`,
          R`**Pasting lemma:** if $X=A\cup B$ with $A,B$ both closed (or both open) and $f$ is continuous on each, then $f$ is continuous on $X$.`,
          R`The identity $(X,\mathcal T)\to(X,\mathcal T')$ is continuous iff $\mathcal T'\subseteq\mathcal T$.`,
          R`**Topological properties**, kept by homeomorphisms: compactness, connectedness, Hausdorff, number of cut points. Not boundedness, not completeness.`,
        ],
        approach: [
          R`Show spaces are homeomorphic by writing a formula and its inverse, or by composing known ones.`,
          R`Show they aren't by finding a property that differs. Removing a point and counting components is often the quickest.`,
          R`A continuous bijection from a compact space to a Hausdorff space is automatically a homeomorphism.`,
        ],
        ex: {
          q: R`Show $(-1,1)$ is homeomorphic to $\R$, and that $[0,1)$ is not homeomorphic to $(0,1)$.`,
          s: [R`$f(x)=\frac x{1-|x|}$ has inverse $y\mapsto\frac y{1+|y|}$. Both are continuous.`, R`Removing $0$ from $[0,1)$ leaves the connected set $(0,1)$. Removing any point from $(0,1)$ disconnects it.`],
          a: R`$(-1,1)\cong\R$; $[0,1)\not\cong(0,1)$`,
        },
        traps: [
          R`A continuous bijection need not be a homeomorphism: $[0,2\pi)\to S^1$, $t\mapsto e^{it}$.`,
          R`Continuity says nothing about images of open sets: $x\mapsto x^2$ sends $(-1,1)$ to $[0,1)$.`,
          R`Pasting fails for a mix such as $A=[0,\infty)$ and $B=(-\infty,0)$.`,
        ],
        fig: letters,
        figcap: R`No two of these are homeomorphic. Count the pieces left after removing one point: the circle never splits, and the triod is the only one that can fall into three.`,
      },
      qs: [
        (r) => {
          const n = 4; let sub, T; do { sub = randSub(r, n, r.int(2, 3)); T = gen(n, sub); } while (T.length < 4 || T.length > 13);
          const op = new Set(T), cnt = range(1 << n).filter((m) => [0, 2, 3].every((V) => op.has(range(n).reduce((a, i) => a | ((V >> ((m >> i) & 1)) & 1 ? 1 << i : 0), 0)))).length;
          return {
            q: R`$X=\{1,2,3,4\}$ has open sets $${list(T)}$. The Sierpinski space $S=\{0,1\}$ has open sets $\varnothing,\{1\},S$. How many continuous maps $X\to S$ are there?`, a: T.length, v: cnt,
            hint: R`Which single preimage needs checking?`,
            why: [R`A map $f:X\to S$ is determined by $U=f^{-1}(1)$.`, R`The preimages of $\varnothing$ and $S$ are always open, so $f$ is continuous iff $U$ is open.`, R`So continuous maps correspond exactly to open sets of $X$, and there are $${T.length}$ of them.`],
          };
        },
        (r) => {
          const N = ["standard", "lower limit", "cofinite", "cocountable", "ray", "discrete", "indiscrete"], sub = [[0, 2, 4, 6], [0, 1, 2, 4, 6], [2, 6], [2, 3, 6], [4, 6], [0, 1, 2, 3, 4, 5, 6], [6]], W = { "0,1": R`$[0,1)$ is lower limit open but not standard open.`, "0,3": R`$\R\setminus\Q$ is cocountable but not standard open.`, "1,3": R`$\R\setminus\Q$ is cocountable but contains no $[a,b)$.` }, ex = [R`(0,1)`, R`[0,1)`, R`\R\setminus\{0\}`, R`\R\setminus\Q`, R`(0,\infty)`, R`\{0\}`];
          let i, j; do { i = r.int(0, 6); j = r.int(0, 6); } while (i === j); const ok = sub[i].includes(j);
          return {
            lv: 2, q: R`Is the identity map $x\mapsto x$ continuous from $\R$ with the **${N[i]}** topology to $\R$ with the **${N[j]}** topology? (Ray: open sets $(a,\infty)$, $\varnothing$, $\R$.)`, mc: ["Continuous", "Not continuous"], keep: true, ans: ok ? 0 : 1, v: ok === (i === 5 || j === 6 || [[0, 2], [0, 4], [1, 0], [1, 2], [1, 4], [3, 2]].some((p) => p[0] === i && p[1] === j)),
            hint: R`The preimage of $V$ is $V$ itself. What must hold between the two topologies?`,
            why: [R`$\mathrm{id}^{-1}(V)=V$, so the identity is continuous iff every open set of the target is open in the source: the source must be finer.`, ok ? (j === 6 ? R`Only $\varnothing$ and $\R$ are open in the target, so this holds.` : i === 5 ? R`Every set is open in the discrete source, so this holds.` : R`Every ${N[j]} open set is ${N[i]} open, so this holds.`) : W[i + "," + j] || R`$${ex[j]}$ is open in the ${N[j]} topology but not in the ${N[i]} topology.`],
          };
        },
        (r) => {
          const C = [["C", "I", "L", "M", "N", "S", "U", "V", "W", "Z"], ["E", "F", "T", "Y"], ["D", "O"], ["X"], ["H"], ["B"], ["P"]], D = ["a segment: at most two pieces after removing a point, and two endpoints", "a triod: one point whose removal leaves three pieces", "a circle: no point disconnects it", "four arms at one point: removing it leaves four pieces", "two branch points, each leaving three pieces", "two loops sharing an arc, with no cut point at all", "a loop with one tail"];
          const k = r.int(0, 2), [a, b] = r.sample(C[k], 2), W = r.sample(range(7).filter((i) => i !== k), 3).map((i) => [r.pick(C[i]), D[i]]);
          return { q: R`Treat the capital letters as drawn with thin strokes and no serifs: $\mathsf{C\,I\,L\,M\,N\,S\,U\,V\,W\,Z\,E\,F\,T\,Y\,D\,O\,X\,H\,B\,P}$. Which letter is homeomorphic to $\mathsf{${a}}$?`, mc: [b, ...W.map((x) => x[0])].map((x) => `$\\mathsf{${x}}$`), hint: R`Remove one point and count the pieces that remain.`, why: [R`$\mathsf{${a}}$ and $\mathsf{${b}}$ are both ${D[k]}.`, ...W.map((x) => R`$\mathsf{${x[0]}}$ is ${x[1]}.`)] };
        },
        (r) => {
          const [a, b] = [r.nz(-4, 4), r.nz(-4, 4)], n = a * a + b * b, d = n + 1;
          return {
            q: R`Stereographic projection $S^2\setminus\{(0,0,1)\}\to\R^2$ sends a point to where the line through it and the north pole $(0,0,1)$ meets the plane $z=0$. Which point of the sphere goes to $(${a},${b})$?`, a: [f.fr(2 * a, d), f.fr(2 * b, d), f.fr(n - 1, d)], labels: ["x", "y", "z"], v: (() => { const t = 2 / d, p = [t * a, t * b, 1 - t]; return Math.abs(p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - 1) < 1e-9 && Math.abs(p[0] / (1 - p[2]) - a) < 1e-9 && Math.abs(p[2] - (n - 1) / d) < 1e-9; })(),
            hint: R`Parametrize the line from the north pole to $(${a},${b},0)$.`, fig: fig.draw(300, 170, [P.circle(130, 85, 56, { c: 1 }), P.ellipse(130, 85, 56, 14, { c: 1, dash: true, w: 1.4 }), P.line(20, 85, 290, 85, { c: 0 }), P.line(130, 29, 265, 85, { c: 2 }), P.dot(130, 29, "N", { c: 2 }), P.dot(183.5, 51.5, "p", { c: 3 }), P.dot(265, 85, "(" + a + ", " + b + ")", { c: 2, dy: 16, dx: -8 })], "Stereographic projection from the north pole"),
            why: [R`The line is $(0,0,1)+t(${a},${b},-1)$. Put it on the sphere: $${n}t^2+(1-t)^2=1$, so $t(${d}t-2)=0$.`, R`$t=0$ is the north pole. The other point has $t=\frac{2}{${d}}$.`, R`The point is $\left(${f.frac(2 * a, d)},${f.frac(2 * b, d)},${f.frac(n - 1, d)}\right)$. This inverse formula is continuous, so $S^2$ minus a point is homeomorphic to $\R^2$.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every pair of homeomorphic spaces (standard topologies).`, hint: R`For the rest, compare compactness, isolated points, or what remains after removing a point.`,
          ...pool(r, [
            [R`$(0,1)$ and $\R$`, R`$x\mapsto\tan(\pi(x-\frac12))$ is a homeomorphism $(0,1)\to\R$.`], [R`$[0,1)$ and $[0,\infty)$`, R`$x\mapsto\frac x{1-x}$ is a homeomorphism $[0,1)\to[0,\infty)$.`], [R`A closed square and a closed disc`, R`Scaling along rays from the centre takes a square to a disc.`], [R`$\R^2\setminus\{0\}$ and $S^1\times\R$`, R`$x\mapsto(\frac x{|x|},\ln|x|)$ is a homeomorphism $\R^2\setminus\{0\}\to S^1\times\R$.`], [R`$S^2$ minus a point and $\R^2$`, R`Stereographic projection.`], [R`The open unit disc and $\R^2$`, R`$x\mapsto\frac x{1-|x|}$ is a homeomorphism of the open disc with $\R^2$.`],
          ], [
            [R`$[0,1]$ and $(0,1)$`, R`$[0,1]$ is compact and $(0,1)$ is not.`], [R`$\R$ and $\R^2$`, R`Removing a point disconnects $\R$ but not $\R^2$.`], [R`$S^1$ and $[0,1]$`, R`Removing $\frac12$ disconnects $[0,1]$. No point disconnects $S^1$.`], [R`$\Q$ and $\Z$`, R`Every point of $\Z$ is isolated, and no point of $\Q$ is.`], [R`$S^1$ and $S^2$`, R`Removing two points disconnects $S^1$ but not $S^2$.`], [R`$[0,1]$ and $[0,1]\times[0,1]$`, R`Removing $\frac12$ disconnects $[0,1]$, but no point disconnects the square.`],
          ], 2, 2),
        }),
        (r) => {
          let sub, T, n = 4, N, A; const per = []; const rec = (p) => { if (p.length === n) { per.push(p); return; } range(n).forEach((i) => { if (!p.includes(i)) rec([...p, i]); }); }; rec([]); const im = (p, m) => p.reduce((a, t, i) => a | ((m >> i) & 1 ? 1 << t : 0), 0);
          do { sub = randSub(r, n, r.int(1, 3)); T = gen(n, sub); const o = new Set(T); A = per.filter((p) => T.every((U) => o.has(im(p, U)))); } while (T.length < 3 || T.length > 9); N = nb(n, sub); const B = per.filter((p) => range(n).every((i) => im(p, N[i]) === N[p[i]]));
          return {
            lv: 3, q: R`$X=\{1,2,3,4\}$ has open sets $${list(T)}$. How many homeomorphisms $X\to X$ are there, including the identity?`, a: A.length, v: B.length, hint: R`A homeomorphism preserves the number of points in the smallest open set around each point, and in its closure.`,
            why: [R`The smallest open sets around $1,2,3,4$ are $${N.map(S).join(",\\ ")}$. A bijection is a homeomorphism iff it carries each of these to the one around the image point.`, A.length === 1 ? R`Only the identity does this.` : R`The permutations that do, written as the images of $1,2,3,4$: $${A.slice(0, 8).map((p) => "(" + p.map((x) => x + 1).join(",") + ")").join(",\\ ")}${A.length > 8 ? ",\\dots" : ""}$.`, R`That makes $${A.length}$.`],
          };
        },
        {
          lv: 2, q: R`"$f:[0,2\pi)\to S^1$, $f(t)=e^{it}$, is a homeomorphism." Which step fails?`, keep: true, ans: 2, hint: R`Look at a small open set around $t=0$.`,
          mc: [R`$f$ is continuous, since $\cos$ and $\sin$ are`, R`$f$ is a bijection: each point of $S^1$ has exactly one angle in $[0,2\pi)$`, R`$f$ sends open sets to open sets, since $f$ is a continuous bijection`, R`If a continuous bijection sends open sets to open sets, its inverse is continuous`],
          why: [R`$[0,1)$ is open in $[0,2\pi)$, but its image is an arc containing the endpoint $1=f(0)$, which is not open in $S^1$.`, R`So $f^{-1}$ is not continuous: points of $S^1$ just below $1$ go to angles near $2\pi$.`, R`No other map works either: $S^1$ is compact and $[0,2\pi)$ is not.`],
        },
        {
          lv: 2, q: R`$X=A\cup B$ with $A,B$ closed, and $f:X\to Y$ has $f|_A$ and $f|_B$ continuous. Order the proof that $f$ is continuous.`, hint: R`Use preimages of closed sets.`,
          order: [R`Let $C\subseteq Y$ be closed. It suffices to show $f^{-1}(C)$ is closed in $X$`, R`Because $X=A\cup B$, this preimage is $(f|_A)^{-1}(C)\cup(f|_B)^{-1}(C)$`, R`By continuity of the restrictions, the first piece is closed in $A$ and the second is closed in $B$`, R`Since $A$ and $B$ are closed in $X$, these two pieces are closed in $X$ as well`, R`So $f^{-1}(C)$ is a union of two closed sets, hence closed`],
          why: [R`Closedness in the subspace comes from continuity, and is upgraded to closedness in $X$ by the hypothesis on $A$ and $B$.`, R`The finite union at the end is why the lemma fails for infinitely many closed pieces, for example single points.`],
        },
        {
          lv: 2, q: R`Prove that $f:X\to Y$ is continuous if and only if $f(\overline A)\subseteq\overline{f(A)}$ for every $A\subseteq X$.`, hint: R`For the converse apply the condition to $A=f^{-1}(C)$ with $C$ closed.`,
          proof: {
            model: [R`Let $f$ be continuous and $A\subseteq X$. $\overline{f(A)}$ is closed, so $f^{-1}(\overline{f(A)})$ is closed in $X$.`, R`It contains $A$, so it contains $\overline A$. Hence $f(\overline A)\subseteq\overline{f(A)}$.`, R`Conversely, assume the condition and let $C\subseteq Y$ be closed. Put $A=f^{-1}(C)$. Then $f(\overline A)\subseteq\overline{f(A)}\subseteq\overline C=C$.`, R`So $\overline A\subseteq f^{-1}(C)=A$, and $A$ is closed. Preimages of closed sets are closed, so $f$ is continuous.`],
            rubric: [R`Uses that the preimage of the closed set $\overline{f(A)}$ is closed`, R`Uses minimality of $\overline A$`, R`Applies the condition to $f^{-1}(C)$`, R`Concludes through the closed-set form of continuity`],
          },
        },
        {
          lv: 3, q: R`Prove that every continuous map from $\R$ with the **cofinite** topology to $\R$ with the standard topology is constant.`, hint: R`Any two nonempty open sets in the cofinite topology meet.`,
          proof: {
            model: [R`Suppose $f$ is continuous with $f(x)\ne f(y)$ for some $x,y$.`, R`The target is Hausdorff: there are disjoint open intervals $V\ni f(x)$ and $W\ni f(y)$.`, R`$f^{-1}(V)$ and $f^{-1}(W)$ are open, nonempty (they contain $x$ and $y$) and disjoint.`, R`But nonempty cofinite open sets have finite complements, so the complement of their intersection is a union of two finite sets, hence finite. $\R$ is infinite, so the intersection is nonempty. Contradiction.`, R`So $f$ is constant.`],
            rubric: [R`Assumes two different values`, R`Separates them by disjoint open sets in the target`, R`Pulls back to disjoint nonempty open sets`, R`Shows any two nonempty cofinite sets meet, using that $\R$ is infinite`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    products: {
      guide: {
        ideas: [
          R`**Subspace:** open sets of $Y\subseteq X$ are $U\cap Y$ with $U$ open in $X$.`,
          R`**Product:** basis $\prod U_i$ with $U_i$ open and $U_i=X_i$ for all but finitely many $i$. Dropping that last condition gives the **box topology**. They agree for finite products.`,
          R`$f:Z\to\prod X_i$ is continuous (product topology) iff every component $\pi_i\circ f$ is.`,
          R`**Quotient:** for an onto map $q:X\to Q$, $V\subseteq Q$ is open iff $q^{-1}(V)$ is open. A map $g:Q\to Z$ is continuous iff $g\circ q$ is.`,
          R`Gluing a polygon's edges in pairs gives a closed surface with $\chi=V-E+F$. Sphere $2$, projective plane $1$, torus and Klein bottle $0$.`,
        ],
        approach: [
          R`"Open in $Y$" and "open in $X$" are different questions. Say which.`,
          R`To recognise $X/\!\sim$, find an onto continuous $f:X\to Z$ with $f(x)=f(y)$ iff $x\sim y$. If $X$ is compact and $Z$ is Hausdorff, then $X/\!\sim\;\cong Z$.`,
          R`To count open sets in a quotient, count open sets of $X$ that are unions of whole classes.`,
          R`For edge gluings, follow each corner around to find which vertices become one.`,
        ],
        ex: {
          q: R`What is the square with edge word $aba^{-1}b^{-1}$?`,
          s: [R`Opposite sides are glued in parallel. The first gluing gives a cylinder, the second a torus.`, R`All four corners become one point: $V=1$, $E=2$, $F=1$, so $\chi=0$.`],
          a: R`The torus`,
          fig: poly4([["a", 1], ["b", 1], ["a", -1], ["b", -1]]),
        },
        traps: [
          R`$\prod_{n}(-\frac1n,\frac1n)$ is open in the box topology on $\R^\omega$, not in the product topology.`,
          R`Projections are open maps but not closed: $\{xy=1\}$ is closed in $\R^2$ and projects to $\R\setminus\{0\}$.`,
          R`Quotients of Hausdorff spaces need not be Hausdorff: $\R/\Q$ is indiscrete.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(-3, 3), h = a + 0.5;
          return {
            q: R`Let $Y=[${a},${a + 1}]\cup(${a + 2},${a + 3})\cup\{${a + 4}\}$ as a subspace of $\R$. Select every set that is open **in $Y$**.`, hint: R`Which sets are $U\cap Y$ for some open $U\subseteq\R$?`,
            ...pool(r, [
              [R`$[${a},${a + 1}]$`, R`$[${a},${a + 1}]=(${a - 1},${a + 1.5})\cap Y$.`], [R`$[${a},${h})$`, R`$[${a},${h})=(${a - 1},${h})\cap Y$.`], [R`$\{${a + 4}\}$`, R`$\{${a + 4}\}=(${a + 3.5},${a + 5})\cap Y$: it is an isolated point of $Y$.`], [R`$(${a + 2},${a + 3})$`, R`$(${a + 2},${a + 3})$ is already open in $\R$.`], [R`$(${h},${a + 1}]$`, R`$(${h},${a + 1}]=(${h},${a + 1.5})\cap Y$.`],
            ], [
              [R`$\{${a}\}$`, R`Every open interval around $${a}$ contains other points of $[${a},${a + 1}]$, so $\{${a}\}$ is not open in $Y$.`], [R`$[${h},${a + 1}]$`, R`Points of $Y$ just below $${h}$ are missing from $[${h},${a + 1}]$, so it is not open.`], [R`$(${a + 2},${a + 2.5}]$`, R`Points of $Y$ just above $${a + 2.5}$ are missing from $(${a + 2},${a + 2.5}]$, so it is not open.`], [R`$[${a},${h}]$`, R`Points of $Y$ just above $${h}$ are missing from $[${a},${h}]$, so it is not open.`],
            ], 2, 2),
          };
        },
        (r) => {
          const K = [[R`\{\varnothing,\{1\},\{1,2\}\}`, 2, [1, 3], 3], [R`\{\varnothing,\{1,2\}\}`, 2, [3, 3], 2], [R`\{\varnothing,\{1\},\{2\},\{1,2\}\}`, 2, [1, 2], 4], [R`\{\varnothing,\{1\},\{1,2\},\{1,2,3\}\}`, 3, [1, 3, 7], 4], [R`\{\varnothing,\{1\},\{1,2,3\}\}`, 3, [1, 7, 7], 3], [R`\{\varnothing,\{1,2\},\{1,2,3\}\}`, 3, [3, 3, 7], 3], [R`\{\varnothing,\{1\},\{2,3\},\{1,2,3\}\}`, 3, [1, 6, 6], 4]];
          let A, B; do { A = r.pick(K); B = r.pick(K); } while (A === B && A === K[2] || A[1] * B[1] > 6); const n = A[1] * B[1], id = (i, j) => i * B[1] + j, N = range(n).map((k) => { const i = Math.floor(k / B[1]), j = k % B[1]; let m = 0; range(A[1]).forEach((x) => range(B[1]).forEach((y) => { if ((A[2][i] >> x) & 1 && (B[2][j] >> y) & 1) m |= 1 << id(x, y); })); return m; });
          const T = new Set([0]); for (let g = true; g;) { g = false; [...T].forEach((x) => N.forEach((y) => { if (!T.has(x | y)) { T.add(x | y); g = true; } })); }
          const box = new Set(N);
          return {
            lv: 3, q: R`$X$ has the topology $${A[0]}$ and $Y$ has the topology $${B[0]}$. How many open sets does $X\times Y$ have?`, a: T.size, v: upsets(n, N).length, hint: R`Open sets are **unions** of rectangles $U\times V$, not just rectangles.`,
            why: [R`The smallest open set around $(x,y)$ is $N(x)\times N(y)$. There are $${box.size}$ different ones.`, R`Every open set is a union of these, and conversely.`, R`Listing the distinct unions, with $\varnothing$, gives $${T.size}$.${T.size !== A[3] * B[3] ? R` This is not the product $${A[3]}\cdot${B[3]}$ of the numbers of open sets.` : ""}`],
          };
        },
        (r) => {
          const n = 5; let sub, T, i, j, Q; do { sub = randSub(r, n, 3); T = gen(n, sub);[i, j] = r.sample(range(n), 2).sort(); Q = T.filter((U) => ((U >> i) & 1) === ((U >> j) & 1)); } while (T.length < 6 || T.length > 13 || Q.length === T.length || Q.length < 3);
          const op = new Set(T), keep = range(n).filter((k) => k !== j), cnt = range(16).filter((m) => { let U = 0; keep.forEach((k, t) => { if ((m >> t) & 1) U |= 1 << k; }); if ((U >> i) & 1) U |= 1 << j; return op.has(U); }).length;
          return {
            lv: 2, q: R`$X=\{1,2,3,4,5\}$ has open sets $${list(T)}$. Glue $${i + 1}$ to $${j + 1}$. How many open sets does the quotient space have?`, a: Q.length, v: cnt, hint: R`$V$ is open in the quotient iff its preimage is open in $X$.`,
            why: [R`Preimages of subsets of the quotient are the subsets of $X$ that contain both $${i + 1}$ and $${j + 1}$ or neither.`, R`The open sets with this property are $${list(Q)}$.`, R`So the quotient has $${Q.length}$ open sets.`],
          };
        },
        (r) => {
          const k = r.int(2, 3), L = ["a", "b", "c"].slice(0, k); const w = r.shuffle([...L, ...L]).map((x) => [x, r.bool() ? 1 : -1]), n = 2 * k; const par = range(n), fd = (x) => (par[x] === x ? x : fd(par[x])), un = (x, y) => { par[fd(x)] = fd(y); };
          L.forEach((l) => { const [p, q] = range(n).filter((i) => w[i][0] === l), s = (i) => (w[i][1] > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i]), A = s(p), B = s(q); un(A[0], B[0]); un(A[1], B[1]); });
          const V = new Set(range(n).map(fd)).size, or = L.every((l) => { const e = w.filter((x) => x[0] === l); return e[0][1] !== e[1][1]; }), chi = V - k + 1;
          /* second count: walk around the corners */
          const V2 = (() => { const seen = new Set(); let c = 0; for (let v = 0; v < n; v++) { if (seen.has(v)) continue; c++; const st = [v]; seen.add(v); while (st.length) { const x = st.pop(); [[x, 0], [(x + n - 1) % n, 1]].forEach(([e, end]) => { const o = range(n).find((i) => i !== e && w[i][0] === w[e][0]), same = w[o][1] === w[e][1], y = (o + (same ? end : 1 - end)) % n; if (!seen.has(y)) { seen.add(y); st.push(y); } }); } } return c; })();
          const nm = or ? (chi === 2 ? "a sphere" : chi === 0 ? "a torus" : "an orientable surface of genus $" + (2 - chi) / 2 + "$") : chi === 1 ? "a projective plane" : chi === 0 ? "a Klein bottle" : "a non-orientable surface, the sum of $" + (2 - chi) + "$ projective planes";
          return {
            lv: 3, q: R`Glue the edges of this polygon in pairs, matching arrows. Read around, the word is $${wT(w)}$. How many points do the corners become, and what is the Euler characteristic $\chi=V-E+F$?`, a: [V, chi], labels: ["V", "\\chi"], v: [V2, V2 - k + 1], fig: poly4(w),
            hint: R`Gluing an edge identifies start with start and end with end. Follow the corners through all the gluings.`,
            why: [R`Matching the starts and the ends of equal letters puts the $${n}$ corners into $${V}$ class${V > 1 ? "es" : ""}.`, R`After gluing there are $E=${k}$ edges and $F=1$ face, so $\chi=${V}-${k}+1=${chi}$.`, or ? R`Each letter occurs once in each direction, so the surface is orientable: it is ${nm}.` : R`Some letter occurs twice in the same direction, so the surface is non-orientable: it is ${nm}.`],
          };
        },
        (r) => {
          const O = [R`The circle $S^1$`, R`The sphere $S^2$`, R`The torus`, R`The closed disc $D^2$`, R`The figure eight`, R`The segment $[0,1]$`, R`The projective plane`], a = r.int(1, 5);
          const c = r.pick([
            [R`$[0,${a}]$ with $0$ and $${a}$ identified`, 0, [5, 3, 4], R`$t\mapsto e^{2\pi it/${a}}$ is onto $S^1$ and identifies exactly the two endpoints.`], [R`The closed disc $D^2$ with its boundary circle collapsed to one point`, 1, [3, 6, 2], R`$D^2$ minus its boundary is an open disc, homeomorphic to $\R^2$. Adding one point gives $S^2$.`], [R`$\R/${a === 1 ? "" : a}\Z$`, 0, [5, 2, 4], R`$t\mapsto e^{2\pi it/${a}}$ maps $\R$ onto $S^1$ and is open, and it identifies $s,t$ exactly when $s-t\in${a === 1 ? "" : a}\Z$.`],
            [R`$\R^2/\Z^2$`, 2, [1, 6, 0], R`$(s,t)\mapsto(e^{2\pi is},e^{2\pi it})$ identifies points that differ by $\Z^2$, and the image is $S^1\times S^1$.`], [R`$S^1\times[0,1]$ with $S^1\times\{1\}$ collapsed to one point`, 3, [1, 2, 0], R`$(z,t)\mapsto(1-t)z$ maps onto the disc and is injective except that $t=1$ all goes to $0$.`], [R`The cylinder $S^1\times[0,1]$ with each of its two end circles collapsed to its own point`, 1, [2, 3, 6], R`$(z,t)\mapsto$ the point at longitude $z$ and height $2t-1$ on the sphere. The end circles go to the poles.`],
            [R`$S^2$ with every $x$ identified with $-x$`, 6, [1, 2, 3], R`Antipodal points of the sphere correspond to lines through $0$ in $\R^3$, which is the definition of $\mathbb{RP}^2$.`], [R`$S^1$ with $1$ and $-1$ identified`, 4, [0, 3, 5], R`Pinching two points of a circle together makes two loops sharing a point.`], [R`$S^1$ with $(x,y)$ identified with $(x,-y)$`, 5, [0, 4, 3], R`The classes correspond to the value of $x\in[-1,1]$, and $[-1,1]\cong[0,1]$.`], [R`$S^1$ with every $z$ identified with $-z$`, 0, [5, 4, 6], R`$z\mapsto z^2$ maps $S^1$ onto $S^1$ and identifies exactly $z$ and $-z$.`],
          ]);
          return { lv: 2, q: R`Which space is this quotient homeomorphic to? ${c[0]}.`, mc: [O[c[1]], ...c[2].map((i) => O[i])], hint: R`Find a continuous onto map that glues exactly the same points.`, why: [c[3], R`A continuous onto map from a compact space (or an open map) to a Hausdorff space that makes exactly these identifications induces a homeomorphism from the quotient.`] };
        },
        (r) => ({
          lv: 3, q: R`$\R^\omega$ is the set of real sequences $(x_1,x_2,\dots)$. Select every set that is open in the **product** topology.`, hint: R`Around each of its points, an open set must leave all but finitely many coordinates completely free.`,
          ...pool(r, [
            [R`$\{x:0<x_1<1\}$`, R`$\{0<x_1<1\}$ is $\pi_1^{-1}(0,1)$.`], [R`$\{x:x_1+x_2>0\}$`, R`$x\mapsto x_1+x_2$ is continuous, and $(0,\infty)$ is open.`], [R`$\{x:x_n\ne0\text{ for some }n\}$`, R`$\{x_n\ne0\text{ for some }n\}=\bigcup_n\pi_n^{-1}(\R\setminus\{0\})$ is a union of open sets.`], [R`$\{x:|x_n|<1\text{ for all }n\le10\}$`, R`Only ten coordinates are restricted, each to an open interval.`],
          ], [
            [R`$\{x:|x_n|<1\text{ for all }n\}$`, R`$\prod(-1,1)$ restricts every coordinate. Any basis set contains points with some $|x_n|\ge1$.`], [R`$\{x:|x_n|<\frac1n\text{ for all }n\}$`, R`$\prod(-\frac1n,\frac1n)$ is open in the box topology only.`], [R`$\{x:x\text{ is bounded}\}$`, R`Every basis set leaves the tail free, so it contains unbounded sequences.`], [R`$\{x:x_n>0\text{ for all }n\}$`, R`$\{x_n>0\ \forall n\}$ restricts infinitely many coordinates.`], [R`$\{x:x_n\to0\}$`, R`Every basis set contains sequences whose tail is constantly $1$.`],
          ], 2, 2),
        }),
        {
          lv: 2, q: R`Select every true statement.`, hint: R`The hyperbola $xy=1$ and the diagonal are good test sets.`,
          multi: [[R`If $A$ is closed in $Y$ and $Y$ is closed in $X$, then $A$ is closed in $X$`, true], [R`Every open subset of $X\times Y$ has the form $U\times V$`, false], [R`The projection $\R^2\to\R$ sends open sets to open sets`, true], [R`The projection $\R^2\to\R$ sends closed sets to closed sets`, false], [R`$\overline{A\times B}=\overline A\times\overline B$`, true], [R`If $X$ is Hausdorff, every quotient of $X$ is Hausdorff`, false]],
          why: [R`$A=C\cap Y$ with $C$ closed in $X$: an intersection of two closed sets.`, R`An open disc in $\R^2$ is a union of rectangles but not a rectangle.`, R`$\pi(U\times V)=U$ and images respect unions, so projections are open. $\{xy=1\}$ projects to $\R\setminus\{0\}$, so they are not closed.`, R`$(x,y)\in\overline{A\times B}$ iff every $U\times V$ around it meets $A\times B$, iff every $U$ meets $A$ and every $V$ meets $B$.`, R`$\R/\Q$, or $\R$ with $(0,1)$ collapsed to a point, is not Hausdorff.`],
        },
        {
          lv: 3, q: R`"$f:\R\to\R^\omega$, $f(t)=(t,t,t,\dots)$, is continuous for the **box** topology." Which step fails?`, keep: true, ans: 2, hint: R`Try $V=\prod(-\frac1n,\frac1n)$.`,
          mc: [R`It suffices to show $f^{-1}(V)$ is open for each basis set $V=\prod_nV_n$, $V_n\subseteq\R$ open`, R`$f^{-1}(V)=\{t:t\in V_n\text{ for all }n\}=\bigcap_nV_n$`, R`$\bigcap_nV_n$ is open, since each $V_n$ is open`, R`If the preimage of every basis set is open, then $f$ is continuous`],
          why: [R`An infinite intersection of open sets need not be open. With $V_n=(-\frac1n,\frac1n)$ it is $\{0\}$.`, R`In the product topology all but finitely many $V_n$ equal $\R$, so the intersection is effectively finite and $f$ is continuous.`],
        },
        {
          lv: 2, q: R`$f:Z\to X\times Y$ has components $f_1,f_2$. Order the proof that if $f_1$ and $f_2$ are continuous, so is $f$.`, hint: R`Reduce to basis sets.`,
          order: [R`Sets $U\times V$, with $U\subseteq X$ and $V\subseteq Y$ open, form a basis of $X\times Y$`, R`So it suffices to show $f^{-1}(U\times V)$ is open for all such $U,V$`, R`$f(z)\in U\times V$ iff $f_1(z)\in U$ and $f_2(z)\in V$, so this preimage is $f_1^{-1}(U)\cap f_2^{-1}(V)$`, R`Both of these sets are open by hypothesis, so their intersection is open, and $f$ is continuous`],
          why: [R`Testing on a basis is legitimate because preimages commute with unions.`, R`The set computation must come before applying continuity of $f_1$ and $f_2$.`],
        },
        {
          lv: 2, q: R`Let $\sim$ identify $0$ and $1$ in $[0,1]$. Prove $[0,1]/\!\sim$ is homeomorphic to $S^1$.`, hint: R`Induce a map from $t\mapsto e^{2\pi it}$.`,
          proof: {
            model: [R`Let $f:[0,1]\to S^1$, $f(t)=e^{2\pi it}$. It is continuous and onto, and $f(s)=f(t)$ iff $s=t$ or $\{s,t\}=\{0,1\}$, i.e. iff $s\sim t$.`, R`Let $q$ be the quotient map. Since $f$ is constant on classes, there is a well-defined $g:[0,1]/\!\sim\;\to S^1$ with $g\circ q=f$. It is a bijection by the previous line.`, R`$g$ is continuous by the definition of the quotient topology: for $V$ open, $q^{-1}(g^{-1}(V))=f^{-1}(V)$ is open, so $g^{-1}(V)$ is open.`, R`$[0,1]/\!\sim$ is compact as the continuous image of $[0,1]$, and $S^1$ is Hausdorff. A continuous bijection from a compact space to a Hausdorff space is a homeomorphism.`],
            rubric: [R`Chooses $f$ and checks it glues exactly $0$ and $1$`, R`Defines the induced bijection`, R`Proves continuity through the quotient topology`, R`Gets continuity of the inverse from compact-to-Hausdorff`],
          },
        },
        {
          lv: 3, q: R`Let $q:X\to Q$ be an **open** quotient map and $K=\{(x,y):q(x)=q(y)\}\subseteq X\times X$. Prove that if $K$ is closed then $Q$ is Hausdorff.`, hint: R`A point $(x,y)\notin K$ has a basic neighbourhood missing $K$.`,
          proof: {
            model: [R`Let $q(x)\ne q(y)$ be distinct points of $Q$. (Every point of $Q$ has this form since $q$ is onto.) Then $(x,y)\notin K$.`, R`$K$ is closed, so there are open $U\ni x$ and $V\ni y$ with $(U\times V)\cap K=\varnothing$.`, R`Since $q$ is an open map, $q(U)$ and $q(V)$ are open in $Q$, and they contain $q(x)$ and $q(y)$.`, R`They are disjoint: if $q(u)=q(v)$ with $u\in U$, $v\in V$, then $(u,v)\in(U\times V)\cap K$, which is empty.`, R`So $Q$ is Hausdorff.`],
            rubric: [R`Translates distinct points of $Q$ into a point outside $K$`, R`Uses a basic open set $U\times V$ missing $K$`, R`Uses openness of $q$`, R`Checks the images are disjoint`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    connected: {
      guide: {
        ideas: [
          R`$X$ is **connected** if it is not a union of two disjoint nonempty open sets. Equivalent: the only sets both open and closed are $\varnothing$ and $X$; every continuous $X\to\{0,1\}$ (discrete) is constant.`,
          R`Continuous images of connected spaces are connected. The connected subsets of $\R$ are the intervals. Together these give the intermediate value theorem.`,
          R`Unions of connected sets with a common point are connected. If $A$ is connected and $A\subseteq B\subseteq\overline A$, so is $B$. Products of connected spaces are connected.`,
          R`**Path-connected** (any two points joined by a path) implies connected. The converse fails, but holds for open subsets of $\R^n$.`,
          R`**Components** are the maximal connected subsets. They partition $X$ and are closed.`,
        ],
        approach: [
          R`To prove connected, draw paths, or take images, unions or closures of connected sets.`,
          R`To prove disconnected, find a continuous function that misses a value and takes values on both sides of it: $x$, $\det$, $xy$.`,
          R`To tell spaces apart, remove points and count components.`,
        ],
        ex: {
          q: R`Is $GL_2(\R)$ connected?`,
          s: [R`$\det:GL_2(\R)\to\R\setminus\{0\}$ is continuous and takes the values $1$ and $-1$.`, R`So $\{\det>0\}$ and $\{\det<0\}$ are disjoint nonempty open sets that cover it.`],
          a: R`No`,
        },
        traps: [
          R`Intersections of connected sets can be disconnected: two arcs of a circle meeting at both ends.`,
          R`Components need not be open: in $\Q$ they are single points.`,
          R`Interiors can be disconnected: two closed discs touching at a point.`,
        ],
        fig: fig.plot({ x: [-0.05, 1.05], y: [-1.2, 1.2], fns: [{ f: (x) => (x > 0.012 ? Math.sin(1 / x) : NaN), c: 1 }], segs: [[0, -1, 0, 1, { c: 2 }]], nonum: true, alt: "Topologist's sine curve" }),
        figcap: R`The graph of $\sin\frac1x$ for $x>0$, together with the limit segment $\{0\}\times[-1,1]$, is connected but not path-connected.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 9), seg = r.int(2, 9), c = r.pick([
            [R`$\R$ with $${k}$ points removed`, k + 1, R`$${k}$ points cut the line into $${k}+1$ intervals.`], [R`the circle $S^1$ with $${k}$ points removed`, k, R`The first point turns the circle into an open interval. Each of the other $${k - 1}$ adds one piece.`], [R`the plane $\R^2$ with $${k}$ points removed`, 1, R`Any two remaining points can be joined by a path that goes around the missing points.`],
            [R`$\R^2$ with $${k}$ parallel lines removed`, k + 1, R`The lines cut the plane into $${k - 1}$ strips and $2$ half planes.`], [R`$\R^2$ with $${k}$ lines through the origin removed`, 2 * k, R`Each line through $0$ contributes two rays, and $${2 * k}$ rays bound $${2 * k}$ open sectors.`], [R`$\R^2$ with $${k}$ concentric circles removed`, k + 1, R`What is left is a disc, $${k - 1}$ annuli and the outside.`],
            [R`$\R^3$ with $${k}$ lines removed`, 1, R`A line in $\R^3$ can be walked around, so any two remaining points can be joined.`], [R`$\R^2$ with $${k}$ lines in general position removed (no two parallel, no three through a point)`, 1 + k + (k * (k - 1)) / 2, R`The $j$th line is cut by the earlier ones into $j$ pieces and adds $j$ regions: $1+1+2+\dots+${k}$.`], [R`$S^2$ with $${k}$ disjoint circles removed`, k + 1, R`Each circle separates the region that contains it into two, so each adds one component.`],
            [R`$\{(x,y):0<x<${k}\pi,\ \cos x=0\text{ or }y=${seg}\}$`, 1, R`The vertical lines at $x=\frac\pi2,\frac{3\pi}2,\dots$ all meet the horizontal line $y=${seg}$, so everything is joined.`],
          ]);
          return { q: R`How many connected components does this space have? ${c[0][0].toUpperCase() + c[0].slice(1)}.`, a: c[1], hint: R`Can you walk around what was removed?`, why: [c[2], R`So there ${c[1] === 1 ? "is $1$ component" : "are $" + c[1] + "$ components"}.`] };
        },
        (r) => {
          const n = 6; let sub, N, co; do { sub = range(r.int(2, 4)).map(() => r.sample(range(n), r.int(2, 4)).reduce((a, i) => a | (1 << i), 0)).filter((m, i, A) => A.indexOf(m) === i); const cov = sub.reduce((a, b) => a | b, 0); if (cov !== 63) sub.push(63 & ~cov); N = nb(n, sub); const p = range(n), fd = (x) => (p[x] === x ? x : fd(p[x])); range(n).forEach((i) => range(n).forEach((j) => { if ((N[i] >> j) & 1) p[fd(i)] = fd(j); })); co = range(n).map((i) => range(n).filter((j) => fd(j) === fd(i))).filter((c, i) => c[0] === i); } while (sub.length < 2 || N.every((x) => bits(x) === 1) || co.length === 1 && r.bool());
          const U = upsets(n, N), o = new Set(U), cl = U.filter((x) => o.has(63 & ~x)).length;
          return {
            lv: 2, q: R`$X=\{1,\dots,6\}$ has the topology generated by the subbasis $${list(sub)}$. How many connected components does $X$ have?`, a: co.length, v: Math.log2(cl), hint: R`Find the smallest open set $N(x)$ around each point. $x$ and every point of $N(x)$ lie in the same component.`,
            why: [R`Smallest open sets around $1,\dots,6$: $${N.map(S).join(",\\ ")}$. Each is connected, because any open subset containing its centre is all of it.`, R`Join the ones that overlap. The resulting pieces are $${co.map((c) => "\\{" + c.map((x) => x + 1).join(",") + "\\}").join(",\\ ")}$.`, R`Each piece is open, and so is its complement, so these are the components: $${co.length}$.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every connected space.`, hint: R`For each one, look for a path between any two points, or a continuous function that jumps over a value.`,
          ...pool(r, [
            [R`$\R^2\setminus\Q^2$`, R`Through any point of $\R^2\setminus\Q^2$ there are uncountably many lines and only countably many points to avoid, so points can be joined by two segments.`], [R`$\{(x,y):x\in\Q\text{ or }y\in\Q\}$`, R`This set contains all lines with a rational coordinate, and any point can reach the grid of such lines and travel along it.`], [R`$GL_2(\C)$`, R`$\det(A+z(B-A))$ is a polynomial in $z\in\C$ with finitely many zeros, so $z$ can go from $0$ to $1$ avoiding them.`], [R`$\{(x,\sin\frac1x):x>0\}\cup\{(0,0)\}$`, R`The graph is connected, and $(0,0)$ is in its closure.`], [R`$\{(x,y,z):x^2+y^2-z^2=1\}$`, R`The one-sheeted hyperboloid is one piece: each horizontal slice is a circle, and the circles vary continuously.`], [R`$SO(2)$, the rotations of the plane`, R`$\theta\mapsto$ rotation by $\theta$ maps $\R$ onto $SO(2)$.`],
          ], [
            [R`$\{(x,y):xy=1\}$`, R`$xy=1$ has the branches $x>0$ and $x<0$.`], [R`$O(2)$, the $2\times2$ orthogonal matrices`, R`$\det$ takes exactly the values $\pm1$ on $O(2)$.`], [R`$\{(x,y,z):z^2-x^2-y^2=1\}$`, R`Here $z^2\ge1$, so the sheets $z\ge1$ and $z\le-1$ are separate.`], [R`$\Q\times\R$`, R`$x<\sqrt2$ and $x>\sqrt2$ split $\Q\times\R$.`], [R`$\{(x,y):x^2\ne y^2\}$`, R`$x^2-y^2$ is never $0$ there but takes both signs.`], [R`$\R$ with the lower limit topology`, R`$(-\infty,0)$ and $[0,\infty)$ are both open in the lower limit topology.`],
          ], 2, 2),
        }),
        (r) => {
          const c = r.int(-4, 4), O = ["Path-connected", "Connected but not path-connected", "Not connected"], k = r.pick([
            [R`\{(x,\sin\tfrac1x):x>0\}\cup(\{0\}\times[-1,1])`, 1, R`It is the closure of a connected graph, so connected. A path from $(0,0)$ into the graph would have to oscillate between heights $-1$ and $1$ in arbitrarily short time, which continuity forbids.`], [R`\{(x,x\sin\tfrac1x):x>0\}\cup\{(0,0)\}`, 0, R`$x\sin\frac1x\to0$, so $t\mapsto(t,t\sin\frac1t)$, $0\mapsto(0,0)$, is a continuous path.`],
            [R`\R^2\setminus\{(x,0):x\ge${c}\}`, 0, R`A plane with a closed ray removed is still star-shaped about $(${c - 1},0)$.`], [R`\{(x,y):y>x^2\}\cup\{(x,y):y<x^2\}`, 2, R`$y-x^2$ is continuous, never $0$, and takes both signs.`], [R`\{(x,y):y>x^2\}\cup\{(x,y):y<x^2\}\cup\{(${c},${c * c})\}`, 0, R`Both regions are path-connected, and each can be joined to the added point $(${c},${c * c})$ by a vertical segment.`],
            [R`\{(x,y):|y|=|x|\}`, 0, R`Two lines crossing at $(0,0)$: every point can walk to the origin.`], [R`\{(x,y):y=\tfrac1{x-${c < 0 ? "(" + c + ")" : c}}\}\cup\{(${c},0)\}`, 2, R`The branches $x>${c}$ and $x<${c}$ go off to infinity near $x=${c}$, and neither has $(${c},0)$ as a limit. There are three components.`], [R`\{(x,y):0<x\le1,\ y=\tfrac1x\}\cup\{(x,0):x\in\R\}`, 2, R`On the first piece $y\ge1$ and on the second $y=0$, so the two are separated.`],
            [R`\{(x,\sin\tfrac1x):x>0\}\cup\{(0,${["0", "\\tfrac12", "1"][Math.abs(c) % 3]})\}`, 1, R`The added point is in the closure of the connected graph, so the set is connected. No path in it can leave that point, because of the oscillation.`],
          ]);
          return { lv: 2, q: R`Classify this subset of $\R^2$: $${k[0]}$.`, mc: O, keep: true, ans: k[1], hint: R`Is every piece attached to the rest? If so, is it attached by an actual path?`, why: [k[2], R`So it is ${["path-connected, and therefore connected", "connected but not path-connected", "not connected"][k[1]]}.`] };
        },
        {
          lv: 2, q: R`$A$ and $B$ are connected subsets of a space $X$. Select every statement that must be true.`, hint: R`Draw sets in the plane.`,
          multi: [[R`If $A\cap B\ne\varnothing$ then $A\cup B$ is connected`, true], [R`$A\cap B$ is connected`, false], [R`$\overline A$ is connected`, true], [R`$\operatorname{int}A$ is connected`, false], [R`If $\overline A\cap B\ne\varnothing$ then $A\cup B$ is connected`, true], [R`If $\overline A\cap\overline B\ne\varnothing$ then $A\cup B$ is connected`, false]],
          why: [R`A continuous $A\cup B\to\{0,1\}$ is constant on each, and the constants agree at a common point.`, R`Two arcs covering a circle can meet in two separate pieces.`, R`If $b\in\overline A\cap B$, then $A\cup\{b\}$ lies between $A$ and $\overline A$, so it is connected, and it shares $b$ with $B$.`, R`$(0,1)$ and $(1,2)$ have closures sharing $1$, but their union is disconnected.`, R`Two closed discs touching at a point form a connected set with disconnected interior.`],
        },
        (r) => {
          const V = range(8).map((i) => [0.5 + 0.48 * Math.sin((2 * Math.PI * i) / 8), 0.5 - 0.48 * Math.cos((2 * Math.PI * i) / 8)]), n = 8, E = []; r.shuffle(range(n)).forEach((v, i, A) => { if (i) E.push([v, A[r.int(0, i - 1)]]); }); r.shuffle(range(n).flatMap((i) => range(n).filter((j) => j > i).map((j) => [i, j]))).forEach((e) => { if (E.length < 7 + 2 && !E.some((x) => (x[0] === e[0] && x[1] === e[1]) || (x[1] === e[0] && x[0] === e[1]))) E.push(e); });
          const comp = (x) => { const s = new Set([x]); let c = 0; range(n).forEach((v) => { if (s.has(v)) return; c++; const st = [v]; s.add(v); while (st.length) { const u = st.pop(); E.forEach(([a, b]) => { const w = a === u ? b : b === u ? a : -1; if (w >= 0 && !s.has(w)) { s.add(w); st.push(w); } }); } }); return c; };
          const C = range(n).map(comp), ans = range(n).filter((i) => C[i] > 1);
          /* independent check: lowpoint method */
          const low = (() => { const d = {}, l = {}, cut = new Set(); let t = 0; const go = (u, p) => { d[u] = l[u] = t++; let ch = 0; E.forEach(([a, b]) => { const w = a === u ? b : b === u ? a : -1; if (w < 0 || w === p) return; if (w in d) l[u] = Math.min(l[u], d[w]); else { ch++; go(w, u); l[u] = Math.min(l[u], l[w]); if (p >= 0 && l[w] >= d[u]) cut.add(u); } }); if (p < 0 && ch > 1) cut.add(u); }; go(0, -1); return [...cut].sort().join(); })();
          return {
            lv: 2, q: R`The space $X$ is this graph, drawn as points and arcs. (Arcs meet only at the numbered vertices.) List the vertices whose removal leaves a disconnected space.`, set: ans.map((x) => x + 1), v: low === ans.join(), fig: fig.graph(Object.fromEntries(V.map((p, i) => [i + 1, p])), E.map(([a, b]) => [a + 1, b + 1].map(String)), { alt: "A connected graph" }),
            hint: R`Remove a vertex. The arcs that ended there remain as arcs without that endpoint. Is everything still joined?`,
            why: [R`Pieces left after removing each vertex: ${C.map((c, i) => `$${i + 1}$: $${c}$`).join(", ")}.`, ans.length ? R`So the cut vertices are $${ans.map((x) => x + 1).join(",\\ ")}$.` : R`So there are no cut vertices.`, R`Homeomorphisms take cut points to cut points and preserve the number of pieces, which is how such spaces are told apart.`],
          };
        },
        {
          lv: 3, q: R`"Every connected space $X$ is path-connected." Fix $x_0$ and let $P$ be the set of points joined to $x_0$ by a path. Which step fails?`, keep: true, ans: 1, hint: R`What does the step assume about small neighbourhoods?`,
          mc: [R`$P$ is nonempty, since $x_0\in P$`, R`$P$ is open: if $x\in P$, points in a small neighbourhood of $x$ can be joined to $x$, hence to $x_0$`, R`If $P$ is open by that argument, the same argument shows $X\setminus P$ is open`, R`If $P$ is open, closed and nonempty and $X$ is connected, then $P=X$`],
          why: [R`Nearby points need not be joined to $x$ by a path. That requires $X$ to be **locally path-connected**.`, R`In the topologist's sine curve, every neighbourhood of $(0,0)$ contains points of the graph that no path from $(0,0)$ can reach.`, R`For open subsets of $\R^n$ small balls are path-connected, and the proof is correct.`],
        },
        {
          lv: 3, q: R`Order the proof that $[0,1]$ is connected.`, hint: R`Take a supremum and ask which set it lies in.`,
          order: [R`Suppose $[0,1]=U\cup V$ with $U,V$ disjoint, nonempty and open in $[0,1]$, and $0\in U$`, R`Let $s=\sup\{t:[0,t]\subseteq U\}$. Since $0\in U$ and $U$ is open, $s>0$`, R`If $s\in V$, then $(s-\varepsilon,s]\subseteq V$ for some $\varepsilon>0$, which contradicts the definition of this $s$. So $s\in U$`, R`If $s<1$, then since $s\in U$ and $U$ is open, $[0,s+\varepsilon]\subseteq U$ for some $\varepsilon>0$, contradicting that $s$ is an upper bound`, R`So $s=1\in U$ and $[0,1]\subseteq U$, which leaves $V$ empty. Contradiction`],
          why: [R`The argument uses completeness of $\R$ (the supremum) and openness of both sets.`, R`$s\in U$ must be established before extending past $s$.`],
        },
        {
          lv: 2, q: R`Let $A\subseteq X$ be connected and $A\subseteq B\subseteq\overline A$. Prove $B$ is connected.`, hint: R`Take a continuous $g:B\to\{0,1\}$.`,
          proof: {
            model: [R`Let $g:B\to\{0,1\}$ be continuous, with $\{0,1\}$ discrete. We show $g$ is constant. (If $A=\varnothing$ then $B=\varnothing$ and there is nothing to do.)`, R`$g|_A$ is continuous and $A$ is connected, so $g$ is constant on $A$, say $g=c$.`, R`Let $b\in B$. $W=g^{-1}(g(b))$ is open in $B$ and contains $b$, so $W=U\cap B$ with $U$ open in $X$ and $b\in U$.`, R`$b\in\overline A$, so $U$ contains some $a\in A\subseteq B$. Then $a\in W$, so $g(b)=g(a)=c$.`, R`So $g=c$ on $B$, and $B$ is connected.`],
            rubric: [R`Uses a valid characterization of connectedness`, R`Shows constancy on $A$`, R`Uses $b\in\overline A$ with a neighbourhood open in $X$, not only in $B$`, R`Concludes $g$ is constant on $B$`],
          },
        },
        {
          lv: 3, q: R`Prove that $\R^2\setminus C$ is path-connected for every countable $C$, and that $\R$ is not homeomorphic to $\R^2$.`, hint: R`Through a given point there are uncountably many lines.`,
          proof: {
            model: [R`Let $x\ne y$ in $\R^2\setminus C$. Let $\ell$ be the perpendicular bisector of $xy$. For each $z\in\ell$ let $\gamma_z$ be the segment from $x$ to $z$ followed by the segment from $z$ to $y$.`, R`For different $z$, the paths $\gamma_z$ meet only at $x$ and $y$. So each point of $C$ lies on at most one $\gamma_z$.`, R`There are uncountably many $z\in\ell$ and only countably many points of $C$, so some $\gamma_z$ misses $C$. It joins $x$ to $y$ in $\R^2\setminus C$.`, R`Suppose $h:\R\to\R^2$ is a homeomorphism. It restricts to a homeomorphism $\R\setminus\{0\}\to\R^2\setminus\{h(0)\}$.`, R`The right side is path-connected by the first part with $C=\{h(0)\}$. The left side is disconnected. Contradiction.`],
            rubric: [R`Constructs an uncountable family of paths from $x$ to $y$`, R`Shows the paths are disjoint apart from their endpoints`, R`Uses countability to choose a path`, R`Removes a point and compares connectedness`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    compact: {
      guide: {
        ideas: [
          R`$K$ is **compact** if every open cover has a finite subcover. Equivalent: closed sets with the finite intersection property have a common point.`,
          R`**Heine-Borel:** $K\subseteq\R^n$ is compact iff it is closed and bounded.`,
          R`Continuous images of compact sets are compact, so a continuous real function on a nonempty compact space has a maximum and a minimum.`,
          R`Closed subsets of compact spaces are compact. Compact subsets of **Hausdorff** spaces are closed. Products of compact spaces are compact (Tychonoff).`,
          R`**Lebesgue number:** for an open cover of a compact metric space there is $\delta>0$ such that every set of diameter $<\delta$ lies in one member of the cover.`,
        ],
        approach: [
          R`In $\R^n$, check closed (is it a preimage of a closed set?) and bounded.`,
          R`In other spaces, go back to covers. To disprove compactness, name a cover with no finite subcover.`,
          R`To pass from local to global, choose a neighbourhood for each point, then take a finite subcover and a minimum or a finite intersection.`,
          R`**One-point compactification** adds $\infty$, with neighbourhoods the complements of compact sets. For $\R^n$ it gives $S^n$.`,
        ],
        ex: {
          q: R`Show directly from covers that $(0,1]$ is not compact.`,
          s: [R`$U_n=(\frac1n,2)$, $n\ge1$, cover $(0,1]$.`, R`A finite subfamily has a largest index $N$ and its union is $(\frac1N,2)$, which misses $\frac1{N+1}$.`],
          a: R`$\{(\frac1n,2)\}$ has no finite subcover`,
        },
        traps: [
          R`Closed and bounded is not enough in general metric spaces: the unit ball of $\ell^2$, or $[0,\sqrt2]\cap\Q$ in $\Q$.`,
          R`Compact sets needn't be closed without Hausdorff: in the cofinite topology every set is compact.`,
          R`"There is a finite cover" proves nothing, since $\{X\}$ is one. The claim is about **every** cover.`,
        ],
        fig: fig.draw(320, 130, [P.line(20, 20, 300, 20, { c: 0 }), P.line(40, 20, 260, 20, { c: 1, w: 4 }), P.dot(40, 20, "0", { c: 1, open: true, dx: 0, dy: -13 }), P.dot(260, 20, "1", { c: 1, dx: 0, dy: -13 }), ...[2, 3, 4, 6, 10].flatMap((k, i) => [P.line(40 + 220 / k, 42 + 18 * i, 290, 42 + 18 * i, { c: 2 }), P.dot(40 + 220 / k, 42 + 18 * i, "", { c: 2, open: true, r: 3 })])], "Intervals creeping towards 0"),
        figcap: R`The open intervals $(\frac1n,2)$ cover $(0,1]$, but any finite number of them leaves a gap next to $0$. Adding the point $0$ makes the set compact.`,
      },
      qs: [
        (r) => ({
          q: R`Select every compact space.`, hint: R`Closed and bounded, for subsets of $\R^n$.`,
          ...pool(r, [
            [R`$\{(x,y):x^2+4y^2=1\}$`, R`An ellipse is closed (preimage of $\{1\}$) and bounded.`], [R`$\{0\}\cup\{\frac1n:n\ge1\}$`, R`$\{0\}\cup\{\frac1n\}$ contains its only limit point and is bounded.`], [R`$O(n)$, the orthogonal $n\times n$ matrices`, R`$A^TA=I$ is a closed condition, and it makes every row a unit vector.`], [R`The Cantor set`, R`The Cantor set is an intersection of closed subsets of $[0,1]$.`], [R`$\{(x,y):x^4+y^4\le2\}$`, R`$x^4+y^4\le2$ is closed, and $|x|,|y|\le2^{1/4}$.`], [R`$\Z$ with the cofinite topology`, R`One open set of a cover misses only finitely many integers, and finitely many more sets cover those.`],
          ], [
            [R`$SL_2(\R)$`, R`$SL_2(\R)$ is closed but contains $\operatorname{diag}(t,\frac1t)$ for all $t>0$, so it is unbounded.`], [R`$[0,1]\cap\Q$`, R`$[0,1]\cap\Q$ isn't closed in $\R$.`], [R`$\{(x,y):xy=1\}$`, R`$xy=1$ is closed but unbounded.`], [R`$\{\frac1n:n\ge1\}$`, R`$\{\frac1n\}$ misses its limit $0$.`], [R`$\{(x,y):x^2+y^2<1\}$`, R`The open disc isn't closed.`], [R`$\{(x,y):x^2-y^2\le1\}$`, R`$x^2-y^2\le1$ contains the whole line $x=0$.`], [R`An infinite set with the discrete topology`, R`Cover an infinite discrete space by its single points.`],
          ], 3, 2),
        }),
        (r) => {
          const s = r.int(2, 4), w = s * r.int(1, 3) + r.int(1, s - 1 || 1), L = r.int(12, 30), st = range(Math.ceil((L + w) / s) + 1).map((k) => [k * s - 1 - Math.floor(w / 2), k * s - 1 - Math.floor(w / 2) + w + 1]).filter((I) => I[1] > 0 && I[0] < L);
          const cov = st.length && st.some((I) => I[0] < 0) && st.some((I) => I[1] > L), a0 = st[0][0], W = w + 1; let x = 0, inc = true, c = 0, used = []; while (x < L || inc) { const B = st.filter((I) => I[0] < x && I[1] > x).sort((p, q) => q[1] - p[1])[0]; if (!B) { c = -1; break; } c++; used.push(B); x = B[1]; inc = x <= L; if (x > L) break; }
          /* independent: shortest path over intervals */
          const bfs = (() => { let fr = st.map((I, i) => i).filter((i) => st[i][0] < 0 && st[i][1] > 0), d = 1; const seen = new Set(fr); while (fr.length) { if (fr.some((i) => st[i][1] > L)) return d; const nx = []; st.forEach((J, j) => { if (!seen.has(j) && fr.some((i) => J[0] < st[i][1] && J[1] > st[i][1])) { seen.add(j); nx.push(j); } }); fr = nx; d++; } return -1; })();
          return {
            lv: 2, q: R`$[0,${L}]$ is covered by the open intervals $U_k=(${s}k${f.sg(a0)},\ ${s}k${f.sg(a0 + W)})$, $k\in\Z$. What is the smallest number of them that covers $[0,${L}]$?`, a: c, v: bfs, hint: R`Start at $0$ and always take the interval that reaches furthest. The right endpoint of an open interval still needs covering.`,
            why: [R`Greedy choice: among intervals containing the first uncovered point, take the one reaching furthest right.`, R`This gives $${used.map((I) => `(${I[0]},${I[1]})`).join(",\\ ")}$. Each new interval must contain the right endpoint of the last one.`, R`No choice can get further with the same number, so the minimum is $${c}$.`],
          };
        },
        (r) => {
          const D = r.pick([10, 12, 20]), a1 = r.int(2, 4), b1 = a1 + r.int(1, 2), a2 = b1 + r.int(0, 2), b2 = Math.min(a2 + r.int(1, 3), D - 1), d = Math.min(b1 - a1, b2 - a2), F = (n) => f.frac(n, D);
          const good = (x, y) => y < b1 || (x > a1 && y < b2) || x > a2; let bad = Infinity; for (let x = 0; x <= D; x += 0.5) for (let y = x; y <= D; y += 0.5) if (!good(x, y)) bad = Math.min(bad, y - x);
          return {
            lv: 3, q: R`$[0,1]$ is covered by $[0,${F(b1)})$, $(${F(a1)},${F(b2)})$ and $(${F(a2)},1]$. Find the largest $\delta$ such that every subset of $[0,1]$ with diameter **less than** $\delta$ lies inside one of them.`, a: f.fr(d, D), v: bad / D, hint: R`Look for the shortest closed interval that fits in none of the three sets.`,
            why: [R`A set of diameter $d$ lies in a closed interval of length $d$, so it is enough to study closed intervals $[x,y]$.`, R`The shortest ones that fit nowhere are the closed overlaps: $[${F(a1)},${F(b1)}]$, of length $${f.frac(b1 - a1, D)}$, and $[${F(a2)},${F(b2)}]$, of length $${f.frac(b2 - a2, D)}$.`, R`Anything shorter than both fits somewhere, so $\delta=${f.frac(d, D)}$. (Compactness guarantees such a $\delta>0$ for every open cover.)`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = a + r.int(1, 4), k = r.pick([
            [R`[${a},${b}]`, "lower limit", 0, R`$\{[${a},${b}-\frac1n)\}_n\cup\{[${b},${b + 1})\}$ is an open cover. $${b}$ is covered separately, and finitely many of the others leave a gap just below it.`], [R`(${a},${b})`, "cofinite", 1, R`Take one nonempty open set from the cover. It misses finitely many points, and finitely many more sets cover those. In this topology every set is compact.`], [R`[${a},${b}]`, "cocountable", 0, R`Pick distinct $x_1,x_2,\dots$ in the set and let $U_n=\R\setminus\{x_k:k\ge n\}$. These increase and cover, but each misses infinitely many $x_k$.`],
            [R`[${a},\infty)`, "ray", 1, R`An open set containing $${a}$ is $\R$ or $(c,\infty)$ with $c<${a}$, and either contains all of $[${a},\infty)$. One set of the cover suffices.`], [R`(${a},\infty)`, "ray", 0, R`$\{(${a}+\frac1n,\infty)\}_n$ covers it, and a finite subfamily has a smallest left endpoint, so it misses points near $${a}$.`], [R`\Q`, "indiscrete", 1, R`The only nonempty open set is $\R$, so every cover contains a one-element subcover.`], [R`[${a},${b}]`, "discrete", 0, R`Single points are open, and infinitely many are needed.`], [R`\{${a}\}\cup(${a},${b}]`, "standard", 1, R`The set is $[${a},${b}]$, closed and bounded.`], [R`\{${a}+\frac1n:n\ge1\}\cup\{${a}\}`, "lower limit", 1, R`An open set containing $${a}$ contains some $[${a},${a}+\varepsilon)$, hence all but finitely many of the points.`], [R`\{${a}-\frac1n:n\ge1\}\cup\{${a}\}`, "lower limit", 0, R`$[${a},${a + 1})$ contains only $${a}$ from this set, and each $${a}-\frac1n$ is isolated too. So the set is infinite and discrete.`],
          ]);
          return { lv: 2, q: R`Is $${k[0]}$ compact as a subset of $\R$ with the **${k[1]}** topology?${k[1] === "ray" ? R` (Open sets: $(c,\infty)$, $\varnothing$, $\R$.)` : k[1] === "lower limit" ? R` (Basis: $[u,v)$.)` : ""}`, mc: ["Compact", "Not compact"], keep: true, ans: k[2] ? 0 : 1, hint: R`Heine-Borel is only for the standard topology. Work with covers.`, why: [k[3], k[2] ? R`So it is compact.` : R`So it is not compact.`] };
        },
        (r) => {
          const a = r.int(-4, 4), b = a + r.int(1, 5), k = r.pick([
            [R`[${a},${b}]`, R`(0,1)`, 0, R`The image of a compact set is compact, and $(0,1)$ isn't.`], [R`(${a},${b})`, R`[0,1]`, 1, R`Rescale to $(0,1)$ and use $x\mapsto\frac{1+\sin(2\pi x)}2$, which takes all values in $[0,1]$.`], [R`\R`, R`[${a},${b}]`, 1, R`$x\mapsto$ a rescaled $\sin x$ is onto a closed interval.`], [R`[${a},${b}]`, R`\{0,1\}`, 0, R`The image of a connected space is connected, and $\{0,1\}$ isn't.`], [R`[${a},${b}]`, R`S^1`, 1, R`$t\mapsto e^{2\pi i(t-${a < 0 ? "(" + a + ")" : a})/${b - a}}$ wraps the interval around the circle.`], [R`S^1`, R`[${a},${b}]`, 1, R`Project to the $x$-axis to get $[-1,1]$ and rescale.`], [R`S^2`, R`\R`, 0, R`$S^2$ is compact and $\R$ is not.`],
            [R`\R\setminus\{${a}\}`, R`\R`, 1, R`With $u=x-${f.par(a)}$, the map $x\mapsto u-\frac1u$ is already onto $\R$ on the half $x>${a}$.`], [R`\R`, R`\R\setminus\{${a}\}`, 0, R`$\R$ is connected and $\R\setminus\{${a}\}$ isn't.`], [R`\text{the Cantor set}`, R`[${a},${b}]`, 1, R`$\sum\frac{2d_n}{3^n}\mapsto\sum\frac{d_n}{2^n}$, with digits $d_n\in\{0,1\}$, is continuous and onto $[0,1]$. Then rescale.`], [R`\Q`, R`[${a},${b}]`, 0, R`$\Q$ is countable and $[${a},${b}]$ isn't, so no map at all is onto.`],
          ]);
          return { lv: 2, q: R`Is there a continuous map from $${k[0]}$ **onto** $${k[1]}$?`, mc: ["Yes", "No"], keep: true, ans: k[2] ? 0 : 1, hint: R`What do continuous maps preserve: compactness, connectedness? If nothing is violated, look for a formula.`, why: [k[3], k[2] ? R`So such a map exists.` : R`So no such map exists.`] };
        },
        (r) => {
          const O = [R`$S^1$`, R`$S^2$`, R`$[0,1]$`, R`The figure eight (two circles sharing a point)`, R`$\mathbb{RP}^2$`, R`The sphere with two points glued together`, R`Two spheres sharing a point`], a = r.int(0, 5), k = r.pick([
            [R`\R`, 0, [2, 1, 3], R`Both ends of the line run to the one added point.`], [R`\R^2`, 1, [0, 5, 4], R`Inverse stereographic projection sends $\R^2$ onto $S^2$ minus the north pole, and $\infty$ fills the pole.`], [R`[${a},\infty)`, 2, [0, 3, 1], R`One end is already closed, and $\infty$ closes the other.`], [R`(${a},${a + 1})\cup(${a + 2},${a + 3})`, 3, [0, 2, 6], R`Each open interval becomes a circle, and both circles use the same added point.`], [R`\{z\in\C:1<|z|<${a + 2}\}`, 5, [1, 6, 4], R`The open annulus is a sphere minus two points, and both missing points are filled by the same $\infty$.`], [R`(0,1)\times(0,${a + 1})`, 1, [4, 5, 0], R`An open rectangle is homeomorphic to $\R^2$.`], [R`\{(x,y)\in\R^2:x\ne${a}\}`, 6, [1, 5, 3], R`Two open half planes, each homeomorphic to $\R^2$. Each becomes a sphere, and they share $\infty$.`], [R`\text{an open Mobius band}`, 4, [1, 5, 6], R`The projective plane minus a point is an open Mobius band.`],
          ]);
          return { lv: 3, q: R`Which space is the one-point compactification of $${k[0]}$?`, mc: [O[k[1]], ...k[2].map((i) => O[i])], hint: R`All the ways of going off to infinity end at the same new point.`, why: [k[3], R`If $K$ is compact Hausdorff and $K\setminus\{p\}\cong X$ with $X$ not compact, then $K$ is the one-point compactification of $X$.`] };
        },
        {
          lv: 2, q: R`Select every statement that is true for arbitrary topological spaces.`, hint: R`Look for a missing Hausdorff hypothesis.`,
          multi: [[R`A closed subset of a compact space is compact`, true], [R`A compact subset of any space is closed`, false], [R`A finite union of compact sets is compact`, true], [R`The intersection of two compact subsets of a Hausdorff space is compact`, true], [R`If $f:X\to Y$ is continuous and $K\subseteq Y$ is compact, then $f^{-1}(K)$ is compact`, false], [R`Every closed and bounded subset of a metric space is compact`, false]],
          why: [R`Add the open complement to a cover, take a finite subcover, then drop the complement.`, R`In the cofinite topology on $\R$, $(0,1)$ is compact but not closed. In a Hausdorff space compact sets are closed, so an intersection of two is a closed subset of a compact set.`, R`A constant map $\R\to\R$ has $f^{-1}(\{0\})=\R$ or $\varnothing$.`, R`$\R$ with the metric $\min(|x-y|,1)$ is closed and bounded in itself but not compact.`],
        },
        {
          lv: 2, q: R`"Let $C_1\supseteq C_2\supseteq\cdots$ be nonempty closed sets in $\R$. Then $\bigcap C_n\ne\varnothing$." Which step fails?`, keep: true, ans: 1, hint: R`Try $C_n=[n,\infty)$.`,
          mc: [R`Choose $x_n\in C_n$ for each $n$. This is possible because $C_n\ne\varnothing$`, R`By Bolzano-Weierstrass, $(x_n)$ has a subsequence converging to some $x$`, R`If such a subsequence exists, then for each $m$ its terms with index at least $m$ lie in $C_m$`, R`Since $C_m$ is closed, a limit of points of $C_m$ lies in $C_m$, so $x\in C_m$ for all $m$`],
          why: [R`Bolzano-Weierstrass needs a **bounded** sequence. With $C_n=[n,\infty)$, $x_n\ge n$ has no convergent subsequence, and the intersection is empty.`, R`If $C_1$ is bounded, hence compact, every step works. This is Cantor's intersection theorem.`],
        },
        {
          lv: 2, q: R`$X$ is Hausdorff and $K\subseteq X$ is compact. Order the proof that $K$ is closed.`, hint: R`Separate one outside point from every point of $K$.`,
          order: [R`Fix $x\notin K$. It suffices to find an open set containing $x$ that misses $K$`, R`For each $y\in K$ choose disjoint open sets $U_y\ni x$ and $V_y\ni y$`, R`These $V_y$ cover $K$, so by compactness $K\subseteq V_{y_1}\cup\dots\cup V_{y_n}$`, R`Let $U=U_{y_1}\cap\dots\cap U_{y_n}$, with these same points $y_i$. It is open, being a finite intersection, and contains $x$`, R`$U$ misses every $V_{y_i}$, hence misses $K$. So $X\setminus K$ is open`],
          why: [R`Hausdorff gives the pairs, and compactness reduces them to finitely many.`, R`The finite intersection is the crucial point: an infinite intersection of the $U_y$ need not be open.`],
        },
        {
          lv: 2, q: R`Let $X$ be compact, $Y$ Hausdorff, and $f:X\to Y$ a continuous bijection. Prove $f$ is a homeomorphism, and show that the conclusion can fail if $X$ is not compact.`, hint: R`Show $f$ maps closed sets to closed sets.`,
          proof: {
            model: [R`We must show $f^{-1}$ is continuous, i.e. that $(f^{-1})^{-1}(C)=f(C)$ is closed in $Y$ for every closed $C\subseteq X$.`, R`$C$ is a closed subset of a compact space, so $C$ is compact.`, R`$f(C)$ is compact as a continuous image of a compact set.`, R`$Y$ is Hausdorff, so the compact set $f(C)$ is closed. Hence $f^{-1}$ is continuous.`, R`Without compactness: $[0,2\pi)\to S^1$, $t\mapsto e^{it}$, is a continuous bijection, but $S^1$ is compact and $[0,2\pi)$ isn't, so it is not a homeomorphism.`],
            rubric: [R`Reduces to showing $f$ is a closed map`, R`Uses closed in compact is compact, and images of compact sets are compact`, R`Uses Hausdorff to get closed`, R`Gives a correct counterexample`],
          },
        },
        {
          lv: 3, q: R`Let $X$ be any space and $Y$ compact. Prove the projection $\pi:X\times Y\to X$ is a closed map.`, hint: R`Let $C$ be closed and $x\notin\pi(C)$. Cover $\{x\}\times Y$ by boxes missing $C$.`,
          proof: {
            model: [R`Let $C\subseteq X\times Y$ be closed and $x\notin\pi(C)$. Then $\{x\}\times Y$ is disjoint from $C$.`, R`For each $y\in Y$, $(x,y)\notin C$ and $C$ is closed, so there are open $U_y\ni x$ and $V_y\ni y$ with $(U_y\times V_y)\cap C=\varnothing$.`, R`The $V_y$ cover $Y$. By compactness $Y=V_{y_1}\cup\dots\cup V_{y_n}$. Let $U=\bigcap_iU_{y_i}$, an open set containing $x$. (If $Y=\varnothing$ the claim is trivial.)`, R`$U\times Y\subseteq\bigcup_i(U_{y_i}\times V_{y_i})$ misses $C$. So $U\cap\pi(C)=\varnothing$.`, R`Every $x\notin\pi(C)$ has an open neighbourhood missing $\pi(C)$, so $\pi(C)$ is closed.`],
            rubric: [R`Starts with $x\notin\pi(C)$ and the slice $\{x\}\times Y$`, R`Covers the slice by basic open boxes missing $C$`, R`Uses compactness of $Y$ and a finite intersection`, R`Concludes a whole tube misses $C$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    separation: {
      guide: {
        ideas: [
          R`$T_0$: some open set contains exactly one of $x,y$. $T_1$: points are closed. $T_2$ **(Hausdorff):** distinct points have disjoint neighbourhoods.`,
          R`**Regular** ($T_1$, and a point and a closed set not containing it have disjoint neighbourhoods). **Normal** ($T_1$, and disjoint closed sets have disjoint neighbourhoods). Normal $\Rightarrow$ regular $\Rightarrow$ Hausdorff $\Rightarrow T_1\Rightarrow T_0$.`,
          R`Metric spaces and compact Hausdorff spaces are normal. **Urysohn's lemma:** in a normal space, disjoint nonempty closed $A,B$ have a continuous $g:X\to[0,1]$ with $g=0$ on $A$ and $g=1$ on $B$.`,
          R`**First countable:** countable local basis at each point. **Second countable:** countable basis. **Separable:** countable dense set. **Lindelof:** every open cover has a countable subcover.`,
          R`Second countable implies the other three. In metric spaces second countable, separable and Lindelof are equivalent.`,
        ],
        approach: [
          R`Keep a list of test spaces: cofinite, cocountable, lower limit, rays, the line with two origins, uncountable discrete.`,
          R`In a Hausdorff space limits are unique. In a first countable space sequences detect closures.`,
          R`To show a space is not metrizable, find a property of metric spaces that it lacks.`,
        ],
        ex: {
          q: R`Show the lower limit line $\R_\ell$ is separable but not second countable, hence not metrizable.`,
          s: [R`$\Q$ meets every $[a,b)$, so it is dense.`, R`Let $\mathcal B$ be a basis. For each $x$ pick $B_x\in\mathcal B$ with $x\in B_x\subseteq[x,x+1)$. Then $\min B_x=x$, so the $B_x$ are all different and $\mathcal B$ is uncountable.`, R`A separable metric space is second countable.`],
          a: R`$\R_\ell$ is not metrizable`,
        },
        traps: [
          R`Unique limits of sequences don't imply Hausdorff: the cocountable topology on $\R$.`,
          R`Products of normal spaces need not be normal: $\R_\ell\times\R_\ell$.`,
          R`Subspaces of separable spaces need not be separable, though subspaces of second countable spaces are second countable.`,
        ],
        fig: fig.draw(300, 110, [P.line(10, 55, 140, 55, { c: 1, w: 2.6 }), P.line(160, 55, 290, 55, { c: 1, w: 2.6 }), P.dot(150, 38, "0′", { c: 2, dy: -14, dx: 0 }), P.dot(150, 72, "0″", { c: 3, dy: 15, dx: 0 }), P.line(100, 46, 146, 38, { c: 2, w: 1.5 }), P.line(154, 38, 200, 46, { c: 2, w: 1.5 }), P.line(100, 64, 146, 72, { c: 3, w: 1.5 }), P.line(154, 72, 200, 64, { c: 3, w: 1.5 })], "The line with two origins"),
        figcap: R`The line with two origins. Every neighbourhood of $0'$ meets every neighbourhood of $0''$, so it is $T_1$ but not Hausdorff.`,
      },
      qs: [
        (r) => {
          const n = r.int(3, 9), O = ["Not $T_0$", "$T_0$ but not $T_1$", "$T_1$ but not Hausdorff", "Hausdorff"], k = r.pick([
            [R`$\R$ with open sets $(a,\infty)$, $\varnothing$, $\R$`, 1, R`If $x<y$, then $(x,\infty)$ contains $y$ but not $x$. No open set contains $x$ but not $y$.`], [R`$\Z$ with the cofinite topology`, 2, R`Finite sets are closed, so points are closed. Any two nonempty open sets meet.`], [R`$\R$ with the cocountable topology`, 2, R`Countable sets are closed, so points are closed. Any two nonempty open sets meet, since their complements are countable.`], [R`$\R$ with the lower limit topology`, 3, R`If $x<y$, then $[x,y)$ and $[y,y+1)$ are disjoint neighbourhoods.`], [R`The set $\{1,\dots,${n}\}$ with the indiscrete topology`, 0, R`The only nonempty open set contains all points, so none can be told apart.`], [R`The set $\{1,\dots,${n}\}$ with open sets $\varnothing$ and $\{1,\dots,k\}$, $1\le k\le${n}$`, 1, R`If $i<j$, $\{1,\dots,i\}$ contains $i$ but not $j$. Every open set containing $j$ contains $i$.`],
            [R`The line with two origins`, 2, R`Each point is closed, but every neighbourhood of one origin meets every neighbourhood of the other.`], [R`$\C^{${n}}$ with the Zariski topology (closed sets are solution sets of polynomial equations)`, 2, R`A point is the solution set of $z_i=a_i$, so points are closed. Two nonempty open sets always meet: if $g$ and $h$ are nonzero polynomials, $gh$ is nonzero somewhere.`], [R`$\R^2$ with the pseudometric topology from $d(p,q)=|p_1-q_1|$`, 0, R`$(0,0)$ and $(0,1)$ are at distance $0$, so every open set contains both or neither.`], [R`The quotient $\R/\Q$`, 0, R`A nonempty open set in the quotient has an open preimage invariant under adding rationals, which is all of $\R$. So the quotient is indiscrete.`], [R`$\R$ with the cofinite topology made finer by also declaring $(-\infty,0)$ and $[0,\infty)$ open`, 2, R`Points are closed. Two points on the same side of $0$ have neighbourhoods that are cofinite in that half line, and these always meet.`], [R`The subspace $\{0\}\cup\{\frac1n:n\ge${n}\}$ of $\R$`, 3, R`Every subspace of a metric space is Hausdorff.`],
          ]);
          return { lv: 2, q: R`Which separation property does this space have? ${k[0]}.`, mc: O, keep: true, ans: k[1], hint: R`Are points closed? Can two nonempty open sets be disjoint?`, why: [k[2], R`So the space is ${["not $T_0$", "$T_0$ but not $T_1$", "$T_1$ but not Hausdorff", "Hausdorff"][k[1]]}.`] };
        },
        (r) => ({
          lv: 2, q: R`Select every true statement. ($\R_\ell$ is the lower limit line.)`, hint: R`For each claim, find the countable set, or an uncountable family that blocks it.`,
          ...pool(r, [
            [R`$\R_\ell$ is separable`, R`$\Q$ meets every $[a,b)$, so $\R_\ell$ is separable.`], [R`$\R_\ell$ is first countable`, R`$[x,x+\frac1n)$, $n\ge1$, is a local basis at $x$ in $\R_\ell$.`], [R`An uncountable discrete space is first countable`, R`In a discrete space $\{\{x\}\}$ is a local basis at $x$.`], [R`$\R$ with the cofinite topology is separable`, R`In the cofinite topology every infinite set, such as $\Z$, is dense.`], [R`Every separable metric space is second countable`, R`Balls of rational radius around a countable dense set form a basis.`], [R`Every subspace of a second countable space is separable`, R`Subspaces of second countable spaces are second countable, hence separable.`],
          ], [
            [R`$\R_\ell$ is second countable`, R`Any basis of $\R_\ell$ contains, for each $x$, a set with minimum $x$, so it is uncountable.`], [R`$\R$ with the cocountable topology is separable`, R`In the cocountable topology countable sets are closed, so none is dense.`], [R`$\R$ with the cofinite topology is first countable`, R`For a countable local basis $\{B_n\}$ at $x$ in the cofinite topology, $\bigcap B_n$ would have countable complement. It must also be $\{x\}$. Contradiction.`], [R`An uncountable discrete space is second countable`, R`Every basis of a discrete space contains all the singletons.`], [R`Every first countable separable space is second countable`, R`$\R_\ell$ is first countable and separable but not second countable.`], [R`Every metric space is separable`, R`An uncountable set with the discrete metric has no countable dense set.`],
          ], 2, 2),
        }),
        (r) => {
          const n = 5; let sub, N, T, pr, t; do { sub = randSub(r, n, 4); N = nb(n, sub); T = upsets(n, N); t = r.int(0, 1); pr = range(n).flatMap((i) => range(n).filter((j) => j > i && (t ? (N[i] & N[j]) === 0 : N[i] !== N[j])).map((j) => [i + 1, j + 1])); } while (pr.length < 1 || pr.length === 10);
          const br = range(n).flatMap((i) => range(n).filter((j) => j > i && (t ? T.some((U) => (U >> i) & 1 && T.some((V) => (V >> j) & 1 && !(U & V))) : T.some((U) => ((U >> i) & 1) !== ((U >> j) & 1)))).map((j) => [i, j])).length;
          return {
            lv: 2, q: R`$X=\{1,\dots,5\}$ has the topology generated by $${list(sub)}$. For how many of the $10$ pairs $\{x,y\}$ with $x\neq y$ ${t ? "do $x$ and $y$ have **disjoint** open neighbourhoods" : "is there an open set containing **exactly one** of $x$ and $y$"}?`, a: pr.length, v: br, hint: R`Work with the smallest open set $N(x)$ around each point.`,
            why: [R`Smallest open sets around $1,\dots,5$: $${N.map(S).join(",\\ ")}$.`, t ? R`$x,y$ have disjoint neighbourhoods iff $N(x)\cap N(y)=\varnothing$.` : R`Some open set contains exactly one of $x,y$ iff $N(x)\ne N(y)$.`, R`The pairs are $${pr.map((p) => "\\{" + p + "\\}").join(",\\ ")}$: $${pr.length}$ of them.`],
          };
        },
        (r) => {
          const t = r.bool(), a = r.int(-5, 0), b = a + r.int(3, 7), c = b + r.int(1, 4), x = t ? r.int(a + 1, b - 1) : r.pick([c + r.int(1, 5), a - r.int(1, 5)]), dA = Math.abs(x - a), dB = x < b ? b - x : x > c ? x - c : 0;
          return {
            q: R`In $\R$ let $A=\{${a}\}$ and $B=[${b},${c}]$. Urysohn's function for a metric space is $g(x)=\dfrac{d(x,A)}{d(x,A)+d(x,B)}$. Find $g(${x})$.`, a: f.fr(dA, dA + dB), v: (() => { let m = Infinity; for (let i = 0; i <= 1000; i++) m = Math.min(m, Math.abs(x - b - ((c - b) * i) / 1000)); return Math.abs(x - a) / (Math.abs(x - a) + m); })(),
            hint: R`$d(x,B)$ is the distance to the nearest point of $B$.`,
            why: [R`$d(${x},A)=|${x}${f.sg(-a)}|=${dA}$.`, R`The nearest point of $B$ to $${x}$ is $${x < b ? b : c}$, so $d(${x},B)=${dB}$.`, R`$g(${x})=\frac{${dA}}{${dA}+${dB}}=${f.frac(dA, dA + dB)}$. The denominator is never $0$ because $A$ and $B$ are closed and disjoint.`],
          };
        },
        (r) => {
          const a = r.int(-3, 3), b = a + r.int(1, 4), k = r.pick([
            [R`$\R$ with $[${a},${b}]$ collapsed to a point`, 1, R`Points of $\R$ outside $[${a},${b}]$ are at positive distance from it, and the collapsed point has neighbourhoods coming from $(${a}-\varepsilon,${b}+\varepsilon)$. The quotient is homeomorphic to $\R$.`], [R`$\R$ with $(${a},${b})$ collapsed to a point`, 0, R`The collapsed point isn't closed: its preimage $(${a},${b})$ is not closed. So the quotient isn't even $T_1$.`], [R`$\R/${b - a > 1 ? b - a : ""}\Z$`, 1, R`It is a circle.`], [R`$\R$ with $x\sim y$ iff $x-y\in\Q$`, 0, R`The classes are dense, so the preimage of a nonempty open set is all of $\R$, and the quotient is indiscrete.`], [R`$\R^2$ with $p\sim q$ iff $q=\lambda p$ for some $\lambda\ne0$`, 0, R`Every neighbourhood of $0$ meets every line through $0$, so the class of $0$ can't be separated from any other.`], [R`$\R^2\setminus\{0\}$ with $p\sim q$ iff $q=\lambda p$ for some $\lambda\ne0$`, 1, R`This is the projective line, homeomorphic to a circle: two different lines lie in disjoint open double cones.`], [R`$\R\times\{0,1\}$ with $(x,0)\sim(x,1)$ for all $x\ne${a}$`, 0, R`This is the line with two origins, at $${a}$. The two copies of $${a}$ can't be separated.`], [R`$\R\times\{0,1\}$ with $(x,0)\sim(x,1)$ for all $x\le${a}$`, 1, R`The line branches at $${a}$, and the two copies of $${a}$ are identified too. Points on the branches with $x>${a}$ have disjoint intervals around them.`], [R`$\R\times\{0,1\}$ with $(x,0)\sim(x,1)$ for all $x<${a}$`, 0, R`$(${a},0)$ and $(${a},1)$ stay distinct, but every neighbourhood of either contains the common points just left of $${a}$.`],
          ]);
          return { lv: 3, q: R`Is this quotient space Hausdorff? ${k[0]}.`, mc: ["Hausdorff", "Not Hausdorff"], keep: true, ans: k[1] ? 0 : 1, hint: R`Look at the preimage of a neighbourhood of the special point. Are the equivalence classes closed?`, why: [k[2], k[1] ? R`So distinct points have disjoint neighbourhoods.` : R`So the space is not Hausdorff.`] };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`The cofinite topology on $\R$ is a compact space with closed points.`,
          multi: [[R`Every compact Hausdorff space is normal`, true], [R`Every compact $T_1$ space is Hausdorff`, false], [R`Every subspace of a Hausdorff space is Hausdorff`, true], [R`A finite $T_1$ space is discrete`, true], [R`If every convergent sequence in $X$ has a unique limit, then $X$ is Hausdorff`, false], [R`If $X$ is metrizable, then $X$ is first countable`, true]],
          why: [R`Compactness turns separation of points into separation of disjoint closed sets, by two finite-subcover arguments.`, R`The cofinite topology on an infinite set is compact and $T_1$ but not Hausdorff.`, R`Intersect the disjoint neighbourhoods with the subspace. In a finite $T_1$ space every set is a finite union of closed points, so all sets are closed.`, R`In the cocountable topology on $\R$ only eventually constant sequences converge, so limits are unique, yet any two nonempty open sets meet.`, R`The balls $B(x,\frac1n)$ form a countable local basis.`],
        },
        {
          lv: 3, q: R`"If $x\in\overline A$, then some sequence in $A$ converges to $x$" (in any space). Which step fails?`, keep: true, ans: 0, hint: R`What does this need near $x$?`,
          mc: [R`Let $U_1\supseteq U_2\supseteq\cdots$ be open sets containing $x$ such that each open set containing $x$ contains some $U_n$`, R`Since $x\in\overline A$, each $U_n$ meets $A$, so we can choose $a_n\in U_n\cap A$`, R`If $V$ is open with $x\in V$ and $U_N\subseteq V$, then $a_n\in U_n\subseteq U_N\subseteq V$ for $n\ge N$`, R`By definition this says $a_n\to x$`],
          why: [R`Such a sequence $U_n$ exists only if $x$ has a countable local basis, i.e. if $X$ is first countable at $x$.`, R`In $\R$ with the cocountable topology let $A=\R\setminus\{0\}$. Then $0\in\overline A$, as $A$ is uncountable, but a sequence in $A$ never converges to $0$: remove its terms from $\R$ to get a neighbourhood of $0$.`, R`In metric spaces $U_n=B(x,\frac1n)$ works.`],
        },
        {
          lv: 3, q: R`$X$ is a metric space with countable dense set $D$. Order the proof that $X$ is second countable.`, hint: R`Fit a rational ball between $x$ and the edge of an open set.`,
          order: [R`Let $\mathcal B=\{B(d,q):d\in D,\ q\in\Q,\ q>0\}$, a countable family of open sets`, R`To see that this is a basis, let $U$ be open and $x\in U$, and pick $\varepsilon>0$ with $B(x,\varepsilon)\subseteq U$`, R`By density pick $d\in D$ with $d(x,d)<\frac\varepsilon3$, for this $\varepsilon$, and a rational $q$ with $\frac\varepsilon3<q<\frac\varepsilon2$`, R`Then $x\in B(d,q)$, because $d(x,d)<q$`, R`If also $y\in B(d,q)$, then $d(x,y)<\frac\varepsilon3+q<\varepsilon$, so $x\in B(d,q)\subseteq B(x,\varepsilon)\subseteq U$ and $\mathcal B$ is a basis`],
          why: [R`$\varepsilon$ must be fixed before choosing the centre and the radius.`, R`$q$ has to be large enough that the ball contains $x$ and small enough that it stays in $U$.`],
        },
        {
          lv: 2, q: R`Prove that $X$ is Hausdorff if and only if the diagonal $\Delta=\{(x,x)\}$ is closed in $X\times X$.`, hint: R`$(U\times V)\cap\Delta=\varnothing$ iff $U\cap V=\varnothing$.`,
          proof: {
            model: [R`For $U,V\subseteq X$: $(U\times V)\cap\Delta=\{(z,z):z\in U\cap V\}$, so $(U\times V)\cap\Delta=\varnothing$ iff $U\cap V=\varnothing$.`, R`Let $X$ be Hausdorff and $(x,y)\notin\Delta$, so $x\ne y$. Take disjoint open $U\ni x$, $V\ni y$. Then $U\times V$ is an open set containing $(x,y)$ and missing $\Delta$. So the complement of $\Delta$ is open.`, R`Conversely let $\Delta$ be closed and $x\ne y$. Then $(x,y)$ is in the open set $(X\times X)\setminus\Delta$, so there is a basis set $U\times V$ with $(x,y)\in U\times V\subseteq(X\times X)\setminus\Delta$.`, R`So $U\ni x$ and $V\ni y$ are open and disjoint, and $X$ is Hausdorff.`],
            rubric: [R`States the link between $U\cap V$ and $(U\times V)\cap\Delta$`, R`Proves Hausdorff implies closed diagonal`, R`Uses a basic open box for the converse`, R`Concludes disjointness`],
          },
        },
        {
          lv: 3, q: R`Let $f,g:X\to Y$ be continuous with $Y$ Hausdorff. Prove $E=\{x:f(x)=g(x)\}$ is closed. Deduce that if $f=g$ on a dense set then $f=g$, and show this can fail if $Y$ is not Hausdorff.`, hint: R`Separate $f(x)$ and $g(x)$ and pull back.`,
          proof: {
            model: [R`Let $x\notin E$, so $f(x)\ne g(x)$. Choose disjoint open $U\ni f(x)$ and $V\ni g(x)$ in $Y$.`, R`$W=f^{-1}(U)\cap g^{-1}(V)$ is open and contains $x$. For $w\in W$, $f(w)\in U$ and $g(w)\in V$ are different, so $W\cap E=\varnothing$. Hence $X\setminus E$ is open and $E$ is closed.`, R`If $f=g$ on a dense set $D$, then $D\subseteq E$ and $E$ is closed, so $X=\overline D\subseteq E$.`, R`Counterexample: let $Y$ be the line with two origins $0',0''$, $X=\R$, and let $f,g$ be the two inclusions, equal for $x\ne0$ with $f(0)=0'$ and $g(0)=0''$. Both are continuous and agree on the dense set $\R\setminus\{0\}$, but $f\ne g$.`],
            rubric: [R`Uses Hausdorff to separate the two values`, R`Intersects the preimages to get a neighbourhood missing $E$`, R`Deduces equality from density and closedness`, R`Gives a valid non-Hausdorff example`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    fundgp: {
      guide: {
        ideas: [
          R`Two loops at $x_0$ are **homotopic** if one deforms continuously into the other with the base point fixed. The classes form a group $\pi_1(X,x_0)$ under "first this loop, then that one".`,
          R`$X$ is **simply connected** if it is path-connected and $\pi_1(X)$ is trivial. Convex sets and $S^n$ with $n\ge2$ are simply connected.`,
          R`$\pi_1(S^1)\cong\Z$, by winding number. A continuous $f:X\to Y$ induces a homomorphism $f_*$, with $(g\circ f)_*=g_*\circ f_*$. So homeomorphic spaces have isomorphic groups.`,
          R`$\pi_1(X\times Y)\cong\pi_1(X)\times\pi_1(Y)$: the torus has $\Z\times\Z$. The figure eight has the **free group** $F_2$, which is not abelian.`,
          R`Deformation retracts keep $\pi_1$: $\R^2\setminus\{0\}$, an annulus and a Mobius band all have $\pi_1\cong\Z$.`,
        ],
        approach: [
          R`Shrink the space to something thin (a circle, a graph, a point) before computing.`,
          R`A connected graph with $V$ vertices and $E$ edges has free $\pi_1$ of rank $E-V+1$.`,
          R`To show a map can't exist, assume it does and apply $(\cdot)_*$ to get an impossible homomorphism.`,
          R`For loops in $\R^2\setminus\{0\}$, count how often the angle goes around.`,
        ],
        ex: {
          q: R`Find $\pi_1$ of $\R^3$ with the $z$-axis removed.`,
          s: [R`Slide every point vertically to the plane $z=0$. This deforms the space to $\R^2\setminus\{0\}$.`, R`Then slide radially to the unit circle.`],
          a: R`$\Z$`,
        },
        traps: [
          R`$\pi_1$ need not be abelian. In the figure eight, $ab\ne ba$.`,
          R`Removing a **point** from $\R^3$ leaves it simply connected. Removing a **line** does not.`,
          R`The converse fails: $\pi_1(S^2)$ and $\pi_1(\R^2)$ are both trivial, but $S^2\not\cong\R^2$.`,
        ],
        fig: loopFig,
        figcap: R`In this annulus $b$ shrinks to the base point. $a$ goes once around the hole, so it can't, and it generates $\pi_1\cong\Z$.`,
      },
      qs: [
        (r) => {
          const O = ["Trivial", R`$\Z$`, R`$\Z\times\Z$`, R`The free group $F_2$`, R`$\Z/2$`], n = r.int(3, 9), k = r.pick([
            [R`$\R^2$ with one point removed`, 1, R`It deforms radially to a circle.`], [R`$\R^3$ with one point removed`, 0, R`It deforms to $S^2$, which is simply connected.`], [R`$\R^3$ with a line removed`, 1, R`It deforms to a plane minus a point, then to a circle.`], [R`The torus $S^1\times S^1$`, 2, R`$\pi_1(S^1\times S^1)\cong\pi_1(S^1)\times\pi_1(S^1)$.`], [R`The solid torus $S^1\times D^2$`, 1, R`The disc factor shrinks to a point, leaving $S^1$.`], [R`$\R^2$ with two points removed`, 3, R`It deforms to a figure eight, one loop around each missing point.`], [R`The sphere $S^2$ with two points removed`, 1, R`It is homeomorphic to a cylinder $S^1\times\R$.`], [R`The sphere $S^2$ with three points removed`, 3, R`Removing one point gives $\R^2$. Removing two more gives a plane minus two points.`], [R`The projective plane $\mathbb{RP}^2$`, 4, R`$S^2\to\mathbb{RP}^2$ is a two-sheeted covering by a simply connected space, so the group has $2$ elements.`], [R`The Mobius band`, 1, R`It deforms to its central circle.`], [R`$S^1\times S^{${n}}$`, 1, R`$\pi_1(S^1)\times\pi_1(S^{${n}})\cong\Z\times1$.`], [R`The torus with one point removed`, 3, R`A square minus its centre deforms to its boundary, which glues to a figure eight.`], [R`$\R^{${n}}$ with one point removed`, 0, R`It deforms to $S^{${n - 1}}$, which is simply connected since $${n - 1}\ge2$.`], [R`The space of rotations $SO(3)$`, 4, R`$SO(3)$ is homeomorphic to $\mathbb{RP}^3$, whose double cover $S^3$ is simply connected.`], [R`$\{(z,w)\in\C^2:zw\ne0\}$`, 2, R`This is $\C^\times\times\C^\times$, and each factor deforms to a circle.`],
          ]);
          return { lv: 2, q: R`What is the fundamental group of this space? ${k[0]}.`, mc: O, keep: true, ans: k[1], hint: R`Deform the space to something smaller, or recognise a product.`, why: [k[2], R`So $\pi_1$ is ${["trivial", "$\\Z$", "$\\Z\\times\\Z$", "the free group on two generators", "$\\Z/2$"][k[1]]}.`] };
        },
        (r) => {
          let p, q; do { p = r.nz(-3, 3); q = r.nz(-4, 4); } while (p === q); const big = r.bool(), [a, b] = big ? [3, r.int(1, 2)] : [r.int(1, 2), 3], w = big ? p : q, X = (t) => a * Math.cos(p * t) + b * Math.cos(q * t), Y = (t) => a * Math.sin(p * t) + b * Math.sin(q * t);
          let s = 0, th = Math.atan2(Y(0), X(0)); for (let i = 1; i <= 4000; i++) { const u = Math.atan2(Y((i * Math.PI) / 2000), X((i * Math.PI) / 2000)); let d = u - th; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; s += d; th = u; }
          const E = (k) => `e^{${k === 1 ? "" : k === -1 ? "-" : k}it}`, M = a + b + 0.4, t0 = 0.4, h = 0.12;
          return {
            lv: 2, q: R`The loop $\gamma(t)=${a === 1 ? "" : a}${E(p)}+${b === 1 ? "" : b}${E(q)}$, $0\le t\le2\pi$, lies in $\C\setminus\{0\}$. Which integer does it represent in $\pi_1(\C\setminus\{0\})\cong\Z$ (counterclockwise positive)?`, a: w, v: Math.round(s / (2 * Math.PI)), fig: fig.plot({ x: [-M, M], y: [-M, M], equal: true, w: 260, nonum: true, par: [{ x: X, y: Y, t: [0, 2 * Math.PI], c: 1 }], pts: [[0, 0, "", { c: 2 }]], segs: [[X(t0), Y(t0), X(t0 + h), Y(t0 + h), { c: 2, arrow: true }]], alt: "A closed loop around the origin" }),
            hint: R`One term is always larger in absolute value. Shrink the other one to $0$.`,
            why: [R`$\gamma_s(t)=${big ? R`${a}${E(p)}+s\cdot${b}${E(q)}` : R`s\cdot${a}${E(p)}+${b}${E(q)}`}$, $0\le s\le1$, is a homotopy of loops.`, R`It never hits $0$: $|\gamma_s(t)|\ge3-${Math.min(a, b)}s>0$.`, R`At $s=0$ it is $3${E(w)}$, which winds $${w}$ time${Math.abs(w) === 1 ? "" : "s"} around $0$. (The base point moves, but $\Z$ is abelian, so the winding number is unaffected.)`],
          };
        },
        (r) => {
          const L = r.int(6, 9); let w, z; do { w = []; while (w.length < L) { if (w.length && r.int(0, 2) === 0) { const g = w[w.length - 1]; w.push([g[0], -g[1]]); } else w.push([r.pick(["a", "b"]), r.bool() ? 1 : -1]); } z = free(w); } while (z.length === L || z.length < 1); const e = (x) => w.filter((g) => g[0] === x).reduce((s, g) => s + g[1], 0);
          const back = (() => { let A = w.slice(); for (;;) { let i = A.length - 2; while (i >= 0 && !(A[i][0] === A[i + 1][0] && A[i][1] === -A[i + 1][1])) i--; if (i < 0) return A.length; A.splice(i, 2); } })();
          return {
            lv: 2, q: R`In the figure eight, $a$ and $b$ go around the two circles. How many letters remain when the loop $${wT(w)}$ is fully reduced? Which element $(m,n)$ of $\pi_1(S^1\times S^1)=\Z\times\Z$ does the same word give on the torus, with $a=(1,0)$ and $b=(0,1)$?`, a: [z.length, e("a"), e("b")], labels: ["\\text{letters}", "m", "n"], v: [back, e("a"), e("b")],
            hint: R`In the figure eight you may only cancel neighbours such as $aa^{-1}$. On the torus $ab=ba$.`,
            why: [R`Cancelling adjacent inverse pairs leaves $${wT(z)}$, with $${z.length}$ letter${z.length === 1 ? "" : "s"}. In a free group the reduced word is unique.`, R`On the torus the order doesn't matter: the exponents of $a$ add to $${e("a")}$ and those of $b$ to $${e("b")}$.`, e("a") === 0 && e("b") === 0 ? R`So this loop can be shrunk on the torus but not in the figure eight.` : R`So the loop is $(${e("a")},${e("b")})$ on the torus.`],
          };
        },
        (r) => {
          const m = r.nz(-4, 5), k = r.nz(-4, 5), E = (n) => (n === 1 ? "z" : n === -1 ? "\\bar z" : n > 0 ? `z^{${n}}` : `\\bar z^{${-n}}`), wd = (h) => { let s = 0, p = h(0); for (let i = 1; i <= 2000; i++) { const u = h((i * Math.PI) / 1000); let d = u - p; s += Math.atan2(Math.sin(d), Math.cos(d)); p = u; } return Math.round(s / (2 * Math.PI)); };
          return {
            q: R`On $S^1=\{|z|=1\}$ let $f(z)=${E(m)}$ and $g(z)=${E(k)}$. The degree of a map $S^1\to S^1$ is the integer by which it multiplies in $\pi_1(S^1)=\Z$. Find the degrees of $g\circ f$ and of the pointwise product $f(z)g(z)$.`, a: [m * k, m + k], labels: ["\\deg(g\\circ f)", "\\deg(fg)"], v: [wd((t) => k * (m * t)), wd((t) => m * t + k * t)],
            hint: R`On the circle $\bar z=z^{-1}$.`,
            why: [R`On $|z|=1$, $\bar z=z^{-1}$, so $\deg f=${m}$ and $\deg g=${k}$.`, R`$(g\circ f)_*=g_*\circ f_*$ multiplies by $${f.par(k)}\cdot${f.par(m)}=${m * k}$.`, R`$f(z)g(z)=z^{${m}}z^{${k}}$ has degree $${m}${f.sg(k)}=${m + k}$: angles add.`],
          };
        },
        (r) => {
          const n = r.int(2, 12), k = r.int(1, 20), g = f.gcd(n, k); let x = 0, t = 0; do { x = (x + k) % n; t++; } while (x);
          return {
            lv: 3, q: R`Let $p:S^1\to S^1$, $p(z)=z^{${n}}$, be the $${n}$-sheeted covering, and let $\gamma$ be a loop at $1$ that winds $${k}$ time${k > 1 ? "s" : ""} around. Lift $\gamma$ starting at $1$, then keep lifting $\gamma$ from wherever the last lift ended. After how many copies of $\gamma$ is the lifted path first a closed loop, and how often does it then wind around the upper circle?`, a: [n / g, k / g], labels: ["\\text{copies}", "\\text{winds}"], v: [t, (t * k) / n],
            hint: R`One lift moves by the angle $\frac{2\pi\cdot${k}}{${n}}$.`,
            why: [R`$\gamma(t)=e^{2\pi i\cdot${k}t}$ lifts to $e^{2\pi i\cdot${k}t/${n}}$, which ends at $e^{2\pi i\cdot${k}/${n}}$.`, R`After $m$ copies the end is $e^{2\pi i\cdot${k}m/${n}}$, equal to $1$ iff $${n}\mid${k}m$. The least $m$ is $\frac{${n}}{\gcd(${n},${k})}=${n / g}$.`, R`By then the lift has wound $\frac{${k}\cdot${n / g}}{${n}}=${k / g}$ time${k / g > 1 ? "s" : ""}. This reflects that $p_*\pi_1=${n}\Z\subseteq\Z$.`],
          };
        },
        (r) => {
          const V = r.int(5, 8), P0 = range(V).map((i) => [0.5 + 0.48 * Math.sin((2 * Math.PI * i) / V), 0.5 - 0.48 * Math.cos((2 * Math.PI * i) / V)]), E = []; r.shuffle(range(V)).forEach((v, i, A) => { if (i) E.push([v, A[r.int(0, i - 1)]]); }); const ex = r.int(1, Math.min(5, (V * (V - 1)) / 2 - V)); r.shuffle(range(V).flatMap((i) => range(V).filter((j) => j > i).map((j) => [i, j]))).forEach((e) => { if (E.length < V - 1 + ex && !E.some((x) => (x[0] === e[0] && x[1] === e[1]) || (x[1] === e[0] && x[0] === e[1]))) E.push(e); });
          const p = range(V), fd = (x) => (p[x] === x ? x : fd(p[x])); let cyc = 0; E.forEach(([a, b]) => { if (fd(a) === fd(b)) cyc++; else p[fd(a)] = fd(b); });
          return {
            lv: 2, q: R`$X$ is this graph, with edges meeting only at the numbered vertices. $\pi_1(X)$ is a free group. On how many generators?`, a: E.length - V + 1, v: cyc, fig: fig.graph(Object.fromEntries(P0.map((q, i) => [i + 1, q])), E.map(([a, b]) => [String(a + 1), String(b + 1)]), { alt: "Connected graph" }), hint: R`Collapse a spanning tree to a point. What remains?`,
            why: [R`$V=${V}$ and $E=${E.length}$. A spanning tree uses $V-1=${V - 1}$ edges and can be collapsed to a point without changing $\pi_1$.`, R`The other $${E.length}-${V - 1}=${E.length - V + 1}$ edge${E.length - V + 1 === 1 ? " becomes a circle" : "s become circles sharing that one point"}.`, R`So $\pi_1(X)$ is free on $E-V+1=${E.length - V + 1}$ generator${E.length - V + 1 === 1 ? "" : "s"}.`],
          };
        },
        {
          lv: 2, q: R`Select every true statement.`, hint: R`For inclusions, see what happens to the generator.`,
          multi: [[R`If $A\subseteq X$ is a subspace, then $\pi_1(A)\to\pi_1(X)$ is injective`, false], [R`If $A$ is a retract of $X$, then $\pi_1(A)\to\pi_1(X)$ is injective`, true], [R`If $f:X\to Y$ is continuous and onto, then $f_*$ is onto`, false], [R`If $X$ is path-connected, $\pi_1(X,x_0)\cong\pi_1(X,x_1)$ for all $x_0,x_1\in X$`, true], [R`Any two paths with the same endpoints in a simply connected space are homotopic with endpoints fixed`, true], [R`If $\pi_1(X)\cong\pi_1(Y)$ then $X$ and $Y$ are homeomorphic`, false]],
          why: [R`$S^1\subset D^2$: the generator of $\Z$ becomes trivial in the disc.`, R`If $r:X\to A$ is a retraction with inclusion $i$, then $r_*i_*=\mathrm{id}$, so $i_*$ is injective.`, R`$\R\to S^1$, $t\mapsto e^{it}$, is onto, but $\pi_1(\R)$ is trivial.`, R`A path $\alpha$ from $x_0$ to $x_1$ gives an isomorphism by going along $\alpha$, around the loop, and back. Two paths with equal endpoints form a loop, which is trivial.`, R`$\R$ and a point both have trivial $\pi_1$.`],
        },
        {
          lv: 3, q: R`"If $X=U\cup V$ with $U,V$ open and simply connected and $U\cap V\ne\varnothing$, then $X$ is simply connected." Which step fails?`, keep: true, ans: 2, hint: R`Cover a circle by two arcs.`,
          mc: [R`$X$ is path-connected, since $U$ and $V$ are and they share a point $x_0$`, R`By compactness a loop at $x_0$ splits into finitely many pieces, each lying in $U$ or in $V$, with the break points in $U\cap V$`, R`Join each break point to $x_0$ by a path inside $U\cap V$, so the loop becomes a product of loops, each in $U$ or in $V$`, R`A loop contained in $U$ or in $V$ is trivial, so a product of such loops is trivial`],
          why: [R`Paths inside $U\cap V$ exist only if $U\cap V$ is **path-connected**.`, R`$S^1$ is the union of two open arcs, each simply connected, whose intersection is two separate arcs. And $\pi_1(S^1)=\Z$.`, R`With $U\cap V$ path-connected the proof is correct. It shows $S^n$ is simply connected for $n\ge2$.`],
        },
        {
          lv: 2, q: R`Order the proof that there is no retraction $\rho:D^2\to S^1$.`, hint: R`Apply $\pi_1$ to $S^1\to D^2\to S^1$.`,
          order: [R`Suppose $\rho:D^2\to S^1$ is continuous with $\rho(x)=x$ for $x\in S^1$, and let $i:S^1\to D^2$ be the inclusion`, R`Then $\rho\circ i=\mathrm{id}_{S^1}$, so $\rho_*\circ i_*$ is the identity on $\pi_1(S^1)\cong\Z$`, R`This composite factors through $\pi_1(D^2)$, which is trivial since $D^2$ is convex, so $\rho_*\circ i_*$ is also the trivial map`, R`The identity of $\Z$ is not the trivial map. Contradiction`],
          why: [R`The functor property $(\rho\circ i)_*=\rho_*i_*$ turns a statement about spaces into one about groups.`, R`The contradiction compares two descriptions of the same homomorphism $\Z\to\Z$.`],
        },
        {
          lv: 3, q: R`Assume there is no retraction $D^2\to S^1$. Prove Brouwer's theorem: every continuous $f:D^2\to D^2$ has a fixed point.`, hint: R`If $f(x)\ne x$, shoot a ray from $f(x)$ through $x$.`,
          proof: {
            model: [R`Suppose $f(x)\ne x$ for all $x\in D^2$. Let $\rho(x)$ be the point where the ray starting at $f(x)$ and passing through $x$ leaves the disc, so $\rho(x)\in S^1$.`, R`Formula: $\rho(x)=x+tu$ with $u=\frac{x-f(x)}{|x-f(x)|}$ and $t\ge0$ solving $|x+tu|=1$, so $t=-x\cdot u+\sqrt{(x\cdot u)^2+1-|x|^2}$.`, R`$f(x)\neq x$ makes $u$ continuous, and the expression under the root is never negative as $|x|\le1$. So $\rho$ is continuous.`, R`If $|x|=1$, then $x\cdot(x-f(x))=1-x\cdot f(x)\ge0$, so $x\cdot u\ge0$ and $t=-x\cdot u+|x\cdot u|=0$. Thus $\rho(x)=x$.`, R`So $\rho$ is a retraction $D^2\to S^1$, a contradiction. Hence $f$ has a fixed point.`],
            rubric: [R`Constructs $\rho$ by the ray from $f(x)$ through $x$`, R`Justifies continuity, using $f(x)\ne x$`, R`Checks $\rho(x)=x$ on the boundary`, R`Derives the contradiction`],
          },
          whyfig: fig.draw(220, 190, [P.circle(110, 95, 78, { c: 1 }), P.line(70, 120, 180.6, 61.5, { c: 2, arrow: true }), P.dot(70, 120, "f(x)", { c: 3, dy: 16, dx: 0 }), P.dot(118, 94.6, "x", { c: 3, dy: -13, dx: -4 }), P.dot(179, 62, "ρ(x)", { c: 2, dx: 18, dy: -10 })], "Ray from f(x) through x to the boundary"),
        },
        {
          lv: 3, q: R`Let $G$ be a topological group with identity $e$. Prove $\pi_1(G,e)$ is abelian.`, hint: R`For loops $\alpha,\beta$ consider $H(s,t)=\alpha(s)\beta(t)$ on the square.`,
          proof: {
            model: [R`Let $\alpha,\beta:[0,1]\to G$ be loops at $e$. Define $H:[0,1]^2\to G$ by $H(s,t)=\alpha(s)\beta(t)$. It is continuous because multiplication is.`, R`On the edges: $H(s,0)=H(s,1)=\alpha(s)$ and $H(0,t)=H(1,t)=\beta(t)$, as $\alpha(0)=\alpha(1)=\beta(0)=\beta(1)=e$.`, R`The path along the bottom and then up the right side maps to $\alpha$ followed by $\beta$. The path up the left side and then along the top maps to $\beta$ followed by $\alpha$.`, R`These two paths in the square have the same endpoints $(0,0)$ and $(1,1)$. The square is convex, so the straight-line homotopy joins them with endpoints fixed.`, R`Composing that homotopy with $H$ gives a homotopy from $\alpha\beta$ to $\beta\alpha$ fixing the base point $e$. So $[\alpha][\beta]=[\beta][\alpha]$.`],
            rubric: [R`Defines a continuous $H$ using the group multiplication`, R`Computes $H$ on all four edges`, R`Reads $\alpha\beta$ and $\beta\alpha$ off two boundary paths`, R`Uses convexity of the square to get a base-point-fixing homotopy`],
          },
        },
      ],
    },
  });
})();
