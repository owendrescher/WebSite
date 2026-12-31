/* Logic and Set Theory */
(function () {
  const { f, fig } = MQ, R = String.raw, P = fig.P;

  /* ---------- ordinals below omega^omega as lists [c0, c1, c2, ...] of coefficients of 1, w, w^2 ---------- */
  const om = (cs) => cs.map((c, k) => (c ? (k === 0 ? String(c) : (k === 1 ? R`\omega` : R`\omega^{${k}}`) + (c > 1 ? R`\cdot${c}` : "")) : "")).reverse().filter(Boolean).join("+") || "0";
  const br = (cs) => (cs.filter(Boolean).length > 1 ? `(${om(cs)})` : om(cs));
  /* check: a sum of powers of omega, where a term is absorbed by any later bigger one */
  const absorb = (t) => { const o = [0, 0, 0, 0, 0]; t.forEach((k, i) => { if (!t.slice(i + 1).some((m) => m > k)) o[k]++; }); return o; };
  const terms = (cs) => { const t = []; for (let k = cs.length - 1; k >= 0; k--) for (let i = 0; i < cs[k]; i++) t.push(k); return t; };
  const times = (a, b) => { const A = terms(a), top = A.length ? A[0] : 0; return absorb(terms(b).flatMap((k) => (k === 0 ? A : [top + k]))); };

  /* ---------- counting ---------- */
  const bell = (n) => { const B = [1]; for (let m = 1; m <= n; m++) { let s = 0; for (let k = 0; k < m; k++) s += f.binom(m - 1, k) * B[k]; B.push(s); } return B[n]; };
  const fub = (n) => { const B = [1]; for (let m = 1; m <= n; m++) { let s = 0; for (let k = 1; k <= m; k++) s += f.binom(m, k) * B[m - k]; B.push(s); } return B[n]; };
  const blocks = (n, g, i = 0, k = 0) => { if (i === n) return g(k); let s = 0; for (let b = 0; b <= k; b++) s += blocks(n, g, i + 1, Math.max(k, b + 1)); return s; };

  /* ---------- hereditarily finite sets as nested arrays ---------- */
  const key = (s) => "{" + s.map(key).sort().join(",") + "}", stex = (s) => (s.length ? R`\{` + s.map(stex).join(",") + R`\}` : R`\varnothing`), rank = (s) => s.reduce((m, x) => Math.max(m, rank(x) + 1), 0);
  const gen = (r, d) => { if (d === 0) return []; const o = [gen(r, d - 1)]; if (r.bool(0.55)) { const x = gen(r, r.int(0, d - 1)); if (key(x) !== key(o[0])) o.push(x); } return r.shuffle(o); };

  const q1 = "\\ulcorner ", q2 = "\\urcorner ";

  MQ.add("logic", {
    fol: {
      guide: {
        ideas: [
          R`A **language** $L$ lists relation, function and constant symbols. An $L$-**structure** $\mathcal M$ is a nonempty set $M$ with interpretations of them. $\mathcal M\models\varphi$ is defined by recursion on $\varphi$ (Tarski).`,
          R`$\mathcal M\equiv\mathcal N$ (**elementarily equivalent**): they satisfy the same sentences. $\mathcal M\preceq\mathcal N$ (**elementary substructure**): $\mathcal M\subseteq\mathcal N$ and the same formulas hold of tuples from $M$.`,
          R`**Tarski-Vaught test:** for $\mathcal M\subseteq\mathcal N$: $\mathcal M\preceq\mathcal N$ iff whenever $\mathcal N\models\exists x\,\varphi(x,\bar a)$ with $\bar a$ in $M$, there is $b\in M$ with $\mathcal N\models\varphi(b,\bar a)$.`,
          R`$D\subseteq M^n$ is **definable** over $A$ if $D=\{\bar x:\mathcal M\models\varphi(\bar x,\bar a)\}$ with $\bar a$ in $A$. Automorphisms fixing $A$ pointwise map such a $D$ onto itself.`,
          R`Isomorphic structures are elementarily equivalent. The converse holds for finite structures but fails for infinite ones.`,
        ],
        approach: [
          R`To evaluate a sentence, read quantifiers from the left as a game: you choose for $\exists$, an opponent chooses for $\forall$.`,
          R`To show structures are not elementarily equivalent, find one sentence that separates them.`,
          R`To show a set is **not** definable, find an automorphism that moves it.`,
          R`For prenex form, rename bound variables, then pull quantifiers out. They flip when they leave the left side of $\to$ or a negation.`,
        ],
        ex: {
          q: R`Is the order $<$ on $\R$ definable without parameters in $(\R,+)$? In $(\R,+,\cdot)$?`,
          s: [R`In $(\R,+)$, $x\mapsto-x$ is an automorphism and reverses $<$. A definable relation would be preserved.`, R`In $(\R,+,\cdot)$: $x\le y$ iff $\exists z\,(x+z\cdot z=y)$.`],
          a: R`Not in $(\R,+)$, but yes in $(\R,+,\cdot)$`,
        },
        traps: [
          R`A substructure need not be elementary: $(2\Z,+)\subseteq(\Z,+)$ are isomorphic, yet $\exists x\,(x+x=2)$ holds only in the larger one.`,
          R`$\forall x\exists y$ and $\exists y\forall x$ are different statements.`,
          R`When substituting a term for $x$, its variables must not be captured by a quantifier.`,
        ],
        fig: fig.graph({ a: [0, 0.15], b: [1, 0.15], c: [0.5, 1] }, [["a", "b"], ["b", "c"], ["c", "a"]], { directed: true, w: 240, h: 150 }),
        figcap: R`Arrows show $E$. Here $\forall x\exists y\,E(x,y)$ is true, $\exists y\forall x\,E(x,y)$ is false, and rotation is an automorphism.`,
      },
      qs: [
        (r) => {
          const V = ["1", "2", "3", "4"], N = [0, 1, 2, 3];
          const mk = () => N.map((i) => N.map((j) => (r.bool(i === j ? 0.25 : 0.42) ? 1 : 0)));
          const S = [
            [R`$\forall x\exists y\,E(x,y)$`, (E) => { const b = N.find((i) => !E[i].some(Boolean)); return b === undefined ? [true, R`every vertex has an outgoing arrow`] : [false, R`no arrow leaves $${V[b]}$`]; }],
            [R`$\exists y\forall x\,E(x,y)$`, (E) => { const b = N.find((j) => N.every((i) => E[i][j])); return b === undefined ? [false, R`no vertex receives an arrow from all four, itself included`] : [true, R`$y=${V[b]}$ receives an arrow from every vertex, itself included`]; }],
            [R`$\forall x\exists y\,E(y,x)$`, (E) => { const b = N.find((j) => !N.some((i) => E[i][j])); return b === undefined ? [true, R`every vertex has an incoming arrow`] : [false, R`no arrow ends at $${V[b]}$`]; }],
            [R`$\forall x\forall y\,(E(x,y)\to E(y,x))$`, (E) => { for (const i of N) for (const j of N) if (E[i][j] && !E[j][i]) return [false, R`there is an arrow from $${V[i]}$ to $${V[j]}$ but none back`]; return [true, R`every arrow has a return arrow`]; }],
            [R`$\forall x\forall y\forall z\,(E(x,y)\wedge E(y,z)\to E(x,z))$`, (E) => { for (const i of N) for (const j of N) for (const k of N) if (E[i][j] && E[j][k] && !E[i][k]) return [false, R`take $x=${V[i]}$, $y=${V[j]}$, $z=${V[k]}$: two arrows in a row without the direct one`]; return [true, R`every path of length $2$ has a direct arrow`]; }],
            [R`$\exists x\,E(x,x)$`, (E) => { const b = N.find((i) => E[i][i]); return b === undefined ? [false, R`there are no loops`] : [true, R`there is a loop at $${V[b]}$`]; }],
            [R`$\forall x\forall y\exists z\,(E(x,z)\wedge E(y,z))$`, (E) => { for (const i of N) for (const j of N) if (!N.some((k) => E[i][k] && E[j][k])) return [false, i === j ? R`no arrow leaves $${V[i]}$ (take $x=y$)` : R`$${V[i]}$ and $${V[j]}$ have no common target`]; return [true, R`any two vertices have a common target`]; }],
            [R`$\forall x\forall y\,(E(x,y)\wedge E(y,x)\to x=y)$`, (E) => { for (const i of N) for (const j of N) if (i !== j && E[i][j] && E[j][i]) return [false, R`$${V[i]}$ and $${V[j]}$ have arrows both ways`]; return [true, R`no two different vertices have arrows both ways`]; }],
          ];
          let E, ch, res; do { E = mk(); ch = r.sample(S, 5); res = ch.map((s) => s[1](E)); } while (!res.some((x) => x[0]) || res.every((x) => x[0]));
          return {
            fig: fig.graph({ 1: [0.05, 0.22], 2: [0.95, 0.22], 3: [0.95, 1], 4: [0.05, 1] }, N.flatMap((i) => N.filter((j) => E[i][j]).map((j) => [V[i], V[j]])), { directed: true, w: 260, h: 210 }),
            q: R`The structure has domain $\{1,2,3,4\}$, and $E(x,y)$ means there is an arrow from $x$ to $y$ (a circle on a vertex is a loop). Which sentences are true in it?`, multi: ch.map((s, i) => [s[0], res[i][0]]),
            why: ch.map((s, i) => R`${s[0]} is ${res[i][0]}: ${res[i][1]}.`),
          };
        },
        (r) => {
          const n = r.int(2, 3), p = r.int(0, 2), b = r.int(0, 1), g = r.int(0, 1), c = r.int(p + b + g === 0 ? 1 : 0, 2), parts = [], fx = []; let v = 1;
          if (p) { parts.push(p === 1 ? "one unary relation symbol" : "two unary relation symbols"); fx.push(R`2^{${n}}`.repeat(1) + (p === 2 ? R`\cdot2^{${n}}` : "")); for (let i = 0; i < p * n; i++) v *= 2; }
          if (b) { parts.push("one binary relation symbol"); fx.push(R`2^{${n * n}}`); for (let i = 0; i < n * n; i++) v *= 2; }
          if (g) { parts.push("one unary function symbol"); fx.push(R`${n}^{${n}}`); for (let i = 0; i < n; i++) v *= n; }
          if (c) { parts.push(c === 1 ? "one constant symbol" : "two constant symbols"); fx.push(c === 1 ? String(n) : R`${n}^{2}`); for (let i = 0; i < c; i++) v *= n; }
          const a = 2 ** (p * n + b * n * n) * n ** (g * n + c);
          return {
            q: R`$L$ has ${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0]}. How many $L$-structures have domain $\{${n === 2 ? "0,1" : "0,1,2"}\}$? (Count different structures, even if they are isomorphic.)`, a, v,
            why: [R`The interpretations are chosen independently: a $k$-ary relation is any subset of $M^k$ ($2^{${n}^k}$ ways), a unary function any map ($${n}^{${n}}$ ways), a constant any element.`, parts.length > 1 || p === 2 ? R`The product is $${fx.join(R`\cdot`)}=${a}$.` : R`This gives $${fx[0]}=${a}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`(\forall x\,A(x))\to B`, R`\exists x\,(A(x)\to B)`, [R`\forall x\,(A(x)\to B)`, R`\exists x\,(A(x)\wedge B)`, R`\forall x\,(\neg A(x)\vee B)`], R`It says $\neg\forall x\,A(x)\vee B$, that is $\exists x\,\neg A(x)\vee B$. The quantifier flips as it leaves the hypothesis.`],
            [R`(\exists x\,A(x))\to B`, R`\forall x\,(A(x)\to B)`, [R`\exists x\,(A(x)\to B)`, R`\forall x\,(A(x)\wedge B)`, R`\exists x\,(\neg A(x)\vee B)`], R`It says $\neg\exists x\,A(x)\vee B$, that is $\forall x\,(\neg A(x)\vee B)$.`],
            [R`B\to\forall x\,A(x)`, R`\forall x\,(B\to A(x))`, [R`\exists x\,(B\to A(x))`, R`\forall x\,(A(x)\to B)`, R`\exists x\,(A(x)\to B)`], R`The quantifier is in the conclusion, so it does not flip: $\neg B\vee\forall x\,A(x)$.`],
            [R`\forall x\,A(x)\vee\forall x\,C(x)`, R`\forall x\forall y\,(A(x)\vee C(y))`, [R`\forall x\,(A(x)\vee C(x))`, R`\exists x\forall y\,(A(x)\vee C(y))`, R`\forall x\exists y\,(A(x)\vee C(y))`], R`The bound variable must be renamed first. With one shared variable you get a weaker statement: every integer is even or odd.`],
            [R`\neg\forall x\exists y\,E(x,y)`, R`\exists x\forall y\,\neg E(x,y)`, [R`\exists x\exists y\,\neg E(x,y)`, R`\forall x\exists y\,\neg E(x,y)`, R`\exists y\forall x\,\neg E(x,y)`], R`The negation passes each quantifier and flips it, keeping the order of the variables.`],
            [R`\exists x\,A(x)\wedge\exists x\,C(x)`, R`\exists x\exists y\,(A(x)\wedge C(y))`, [R`\exists x\,(A(x)\wedge C(x))`, R`\forall x\exists y\,(A(x)\wedge C(y))`, R`\exists x\forall y\,(A(x)\wedge C(y))`], R`The two witnesses may differ, so two variables are needed. There are even and odd integers, but none is both.`],
          ]);
          return {
            q: R`Which formula is equivalent to $${C[0]}$?${C[0].includes("B") ? R` ($x$ is not free in $B$.)` : ""}`, mc: [C[1], ...C[2]].map((s) => `$${s}$`),
            hint: R`Rewrite $\to$ with $\neg$ and $\vee$.`,
            why: [C[3], R`To reject the others, try a domain with two elements on which the predicates differ.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), s = Array.from({ length: k }, () => r.int(1, 5)).sort((a, b) => a - b), D = [...new Set(s)], n = s.reduce((a, b) => a + b, 0), au = s.reduce((p, x) => p * f.fact(x), 1) * D.reduce((p, x) => p * f.fact(s.filter((y) => y === x).length), 1), t = r.bool() && au < 1e7;
          return {
            lv: 2, q: R`$E$ is an equivalence relation on a set of $${n}$ elements, with classes of sizes $${s.join(",\\,")}$. ${t ? R`How many automorphisms does the structure have?` : R`How many subsets of the domain are definable without parameters?`}`, a: t ? au : 2 ** D.length,
            hint: t ? R`Permute inside classes, and permute classes of equal size.` : R`In a finite structure a set is definable iff every automorphism maps it to itself.`,
            why: t ? [R`Inside the classes: $${s.map((x) => x + "!").join(R`\cdot`)}$ permutations.`, R`Classes of equal size can also be exchanged${D.length === k ? ", but here all sizes differ" : R`: factor $${D.map((x) => s.filter((y) => y === x).length).filter((c) => c > 1).map((c) => c + "!").join(R`\cdot`)}$`}.`, R`Total: $${au}$.`] : [R`Two elements are in one orbit of the automorphism group iff their classes have the same size. So the orbits correspond to the sizes $${D.join(",\\,")}$.`, R`The elements in classes of size $m$ are defined by "exactly $m$ elements are equivalent to $x$".`, R`The definable sets are the unions of orbits: $2^{${D.length}}=${2 ** D.length}$.`],
          };
        },
        {
          q: R`In which formulas may the term $g(y)$ be substituted for $x$ without capturing a variable?`,
          multi: [[R`$\forall z\,E(x,z)$`, true], [R`$\forall y\,E(x,y)$`, false], [R`$(\forall y\,A(y))\wedge A(x)$`, true], [R`$\exists y\,(y\ne x)$`, false], [R`$\forall y\forall x\,E(x,y)$`, true]],
          hint: R`Look at the free occurrences of $x$. Is one inside the scope of a quantifier over $y$?`,
          why: [R`$\forall y\,E(x,y)$ would become $\forall y\,E(g(y),y)$, with a different meaning. $\exists y\,(y\ne x)$ would become $\exists y\,(y\ne g(y))$, which can fail in models with two elements.`, R`In the third the free $x$ is outside the scope of $\forall y$. In the last $x$ has no free occurrence, so nothing is substituted.`],
        },
        {
          lv: 2, q: R`Which pairs of structures are elementarily equivalent?`,
          multi: [[R`$(\Q,<)$ and $(\R,<)$`, true], [R`$(\Z,<)$ and $(\Q,<)$`, false], [R`$(\overline{\Q},+,\cdot)$ and $(\C,+,\cdot)$`, true], [R`$(\Z,+)$ and $(\Q,+)$`, false], [R`$(\N,<)$ and $\N$ followed by a copy of $\Z$, with $<$`, true]],
          why: [R`Dense linear orders without endpoints form a complete theory. So do algebraically closed fields of characteristic $0$.`, R`$(\Z,<)$ is not dense. In $(\Q,+)$ every element is divisible by $2$: $\forall x\exists y\,(y+y=x)$.`, R`$\N+\Z$ is a model of the complete theory of discrete orders with a first and no last element. The extra copy of $\Z$ is invisible to first-order sentences.`],
        },
        {
          lv: 2, q: R`Which sets are definable **without parameters** in the given structure?`,
          multi: [[R`$\{x:x\ge0\}$ in $(\R,+,\cdot)$`, true], [R`$\N$ in $(\Z,+,\cdot)$`, true], [R`$\{1\}$ in $(\Z,+)$`, false], [R`$\{i\}$ in $(\C,+,\cdot)$`, false], [R`$\{0\}$ in $(\Z,+)$`, true]],
          hint: R`Try squares and automorphisms.`,
          why: [R`$x\ge0$ iff $x$ is a square in $\R$. By Lagrange, $x\in\N$ iff $x$ is a sum of four squares in $\Z$. $0$ is the solution of $x+x=x$.`, R`$x\mapsto-x$ is an automorphism of $(\Z,+)$ moving $1$. Complex conjugation moves $i$.`],
        },
        {
          lv: 3, q: R`$\mathcal M\subseteq\mathcal N$ satisfies the Tarski-Vaught condition. Order the proof that $\mathcal M\preceq\mathcal N$.`,
          order: [R`Claim: $\mathcal M\models\varphi(\bar a)$ iff $\mathcal N\models\varphi(\bar a)$ for $\bar a$ in $M$. Use induction on $\varphi$`, R`Atomic $\varphi$: true because $\mathcal M$ is a substructure`, R`Having the atomic case, $\neg$ and $\wedge$ follow directly from the induction hypothesis`, R`For $\exists x\,\psi$: a witness $b\in M$ in $\mathcal M$ is also a witness in $\mathcal N$, by the hypothesis for $\psi$`, R`Conversely, if $\mathcal N\models\exists x\,\psi(x,\bar a)$, the condition gives a witness $b\in M$, and the hypothesis for $\psi$ returns it to $\mathcal M$`],
          why: [R`Only the last step needs the Tarski-Vaught condition. Without it the witness could lie outside $M$.`],
        },
        {
          lv: 2, q: R`Let $h$ be an automorphism of $\mathcal M$ and $D\subseteq M^n$ definable without parameters. Prove $h(D)=D$. Deduce that $\{x:x>0\}$ is not definable without parameters in $(\R,+)$, nor is $\{\sqrt2\}$ in the field $\Q(\sqrt2)$.`,
          proof: {
            model: [R`**Claim:** $\mathcal M\models\varphi(\bar a)$ iff $\mathcal M\models\varphi(h(\bar a))$ for all formulas and tuples. First, $h(t(\bar a))=t(h(\bar a))$ for terms, by induction on $t$, because $h$ commutes with functions and constants.`, R`Atomic formulas: $h$ is injective, so equations are preserved both ways. $h$ preserves relations both ways by definition. Connectives are immediate.`, R`$\exists x\,\psi$: if $\mathcal M\models\psi(b,\bar a)$, then $\mathcal M\models\psi(h(b),h(\bar a))$. Conversely, if $\mathcal M\models\psi(c,h(\bar a))$, write $c=h(b)$ by surjectivity and apply the hypothesis.`, R`If $\varphi$ defines $D$: $\bar a\in D$ iff $h(\bar a)\in D$. With $h$ bijective this gives $h(D)=D$.`, R`**Applications.** $x\mapsto-x$ is an automorphism of $(\R,+)$ and does not preserve $\{x>0\}$. $a+b\sqrt2\mapsto a-b\sqrt2$ is an automorphism of $\Q(\sqrt2)$ and moves $\sqrt2$.`],
            rubric: [R`Induction on formulas including terms and atomic formulas`, R`Uses surjectivity of $h$ in the quantifier step`, R`Names an automorphism for each application`],
          },
        },
      ],
    },

    deduct: {
      guide: {
        ideas: [
          R`$T\vdash\varphi$: there is a finite formal proof from axioms in $T$. $T\models\varphi$: every model of $T$ satisfies $\varphi$.`,
          R`**Soundness:** $T\vdash\varphi\Rightarrow T\models\varphi$. **Completeness (Gödel):** $T\models\varphi\Rightarrow T\vdash\varphi$. Equivalently, every consistent $T$ has a model.`,
          R`**Deduction theorem:** if $\sigma$ is a **sentence**, $T\cup\{\sigma\}\vdash\varphi$ iff $T\vdash\sigma\to\varphi$.`,
          R`**Lindenbaum:** every consistent $T$ extends to a complete consistent theory (maximal consistent set of sentences).`,
          R`A theory $T$ is **complete** if it is consistent and $T\vdash\sigma$ or $T\vdash\neg\sigma$ for every sentence. If $T$ is also computably axiomatized, it is decidable.`,
        ],
        approach: [
          R`To show $T\vdash\varphi$, argue informally in an arbitrary model and quote completeness.`,
          R`To show $T\nvdash\varphi$, find a model of $T\cup\{\neg\varphi\}$ and quote soundness.`,
          R`Countermodels: start with domains of one or two elements, then look for more structure.`,
          R`Consistency arguments: proofs are finite, so an inconsistency uses only finitely many axioms.`,
        ],
        ex: {
          q: R`Show that the group axioms neither prove nor refute $\forall x\forall y\,(xy=yx)$.`,
          s: [R`$\Z$ is a group where it is true. By soundness the axioms do not refute it.`, R`$S_3$ is a group where it is false. By soundness they do not prove it.`],
          a: R`It is independent, so the theory of groups is incomplete`,
        },
        traps: [
          R`"Complete" has two meanings: the proof system is complete, while a theory such as that of groups may be incomplete.`,
          R`From $A(x)$ you may infer $\forall x\,A(x)$ in systems with generalization, but $A(x)\to\forall x\,A(x)$ is **not** valid.`,
          R`Completeness is about truth in **all** models, not about truth in one intended model.`,
        ],
      },
      qs: [
        (r) => {
          const C = r.pick([
            [R`every group is abelian`, 6, R`Groups of order $1,2,3,5$ are cyclic, and both groups of order $4$ are abelian.`, R`$S_3$ has $6$ elements and is not abelian.`],
            [R`every ring with $1$ is commutative`, 8, R`If the order is at most $7$, the ring is generated by $1$ and at most one more element, so it is commutative.`, R`The upper triangular $2\times2$ matrices over $\F_2$ form a noncommutative ring with $8$ elements.`],
            [R`every field with $1+1=0$ has only the elements $0$ and $1$`, 4, R`A finite field of characteristic $2$ has $2^k$ elements, so a third element forces at least $4$.`, R`$\F_4$ is a countermodel.`],
            [R`$\forall x\exists y\,E(x,y)\to\exists y\forall x\,E(x,y)$`, 2, R`With one element both sides say $E(a,a)$.`, R`On $\{1,2\}$ let $E$ be equality. Then everyone is related to someone, but nobody receives from all.`],
            [R`every partial order with a least and a greatest element is a lattice`, 6, R`To break the lattice property you need two elements with two incomparable minimal upper bounds. Add bottom and top: $2+2+2$ elements.`, R`Bottom, $a,b$, then $c,d$ both above $a,b$, then top: $a,b$ have no least upper bound.`],
            [R`every tournament has a vertex that no other vertex beats`, 3, R`With $1$ or $2$ vertices there is always an unbeaten one.`, R`In the cyclic tournament (rock, paper, scissors) every vertex is beaten.`],
            [R`every equivalence relation with at least two classes has a class with exactly one element`, 4, R`A countermodel has at least two classes with at least two elements each.`, R`Two classes of size $2$ do it.`],
            [R`every graph without triangles in which all vertices have at least two neighbors contains a $4$-cycle`, 5, R`A graph with all degrees at least $2$ contains a cycle. Without $3$- and $4$-cycles it has length at least $5$.`, R`The $5$-cycle is a countermodel.`],
          ]);
          return {
            lv: 2, q: R`**Statement:** ${C[0]}. It is not provable from the usual axioms. How many elements does the smallest countermodel have?`, a: C[1],
            hint: R`By soundness any model of the axioms where the statement is false refutes provability. Try small sizes.`,
            why: [C[2], C[3], R`So the smallest size is $${C[1]}$. By soundness one countermodel is enough to show there is no proof.`],
          };
        },
        (r) => {
          const n = r.int(2, 5), m = r.int(0, 3), t = r.int(0, 3), N = n + m, p = Array.from({ length: n }, (_, i) => `p_{${i + 1}}`);
          const ok = [(w) => w.every((x, i) => i === 0 || !w[i - 1] || x), (w) => w.filter(Boolean).length === 1, (w) => w.every((x) => x === w[0]), (w) => w.some(Boolean)][t], c = [n + 1, n, 2, 2 ** n - 1][t];
          let v = 0; for (let b = 0; b < 2 ** N; b++) if (ok(p.map((_, i) => !!((b >> i) & 1)))) v++;
          const ax = [R`$p_i\to p_{i+1}$ for $1\le i<${n}$`, R`"exactly one of $p_1,\dots,p_{${n}}$ is true"`, R`$p_i\leftrightarrow p_j$ for all $i,j\le${n}$`, R`$p_1\vee\dots\vee p_{${n}}$`][t];
          return {
            lv: 2, q: R`A propositional language has the variables $p_1,\dots,p_{${N}}$. The theory $T$ has the axioms ${ax}. How many maximal consistent sets of formulas contain $T$?`, a: c * 2 ** m, v,
            hint: R`A maximal consistent set decides every variable. What does it correspond to?`,
            why: [R`By completeness, maximal consistent sets correspond exactly to truth assignments satisfying $T$: $\Gamma\mapsto$ the assignment making $p_i$ true iff $p_i\in\Gamma$.`, [R`The true variables among the first $${n}$ form a final segment: $${n + 1}$ choices.`, R`Choose the true one among the first $${n}$: $${n}$ choices.`, R`The first $${n}$ are all true or all false: $2$ choices.`, R`Only the all-false choice is excluded: $2^{${n}}-1=${2 ** n - 1}$ choices.`][t], m ? R`The other $${m}$ variable${m > 1 ? "s are" : " is"} free: $${c}\cdot2^{${m}}=${c * 2 ** m}$.` : R`No variable is left free, so the number is $${c}$.`],
          };
        },
        {
          lv: 2, q: R`Which formulas are valid (true in every structure)?`,
          multi: [[R`$\exists y\forall x\,E(x,y)\to\forall x\exists y\,E(x,y)$`, true], [R`$\forall x\exists y\,E(x,y)\to\exists y\forall x\,E(x,y)$`, false], [R`$\exists x\,(A(x)\to\forall y\,A(y))$`, true], [R`$\forall x\,(A(x)\vee C(x))\to\forall x\,A(x)\vee\forall x\,C(x)$`, false], [R`$\neg\exists y\forall x\,(E(x,y)\leftrightarrow\neg E(x,x))$`, true]],
          hint: R`For the third, consider the cases where everything satisfies $A$, and where something does not.`,
          why: [R`A $y$ that works for all $x$ works for each $x$. The converse fails for equality on two elements.`, R`Third: if some $a$ has $\neg A(a)$, take $x=a$. Otherwise $\forall y\,A(y)$ holds and any $x$ works, since domains are nonempty.`, R`Fourth: even and odd integers. Fifth: take $x=y$, as in Russell's paradox.`],
        },
        {
          lv: 2, q: R`**Claim:** $A(x)\to\forall x\,A(x)$ is valid. Which step fails?`,
          mc: [R`Assume $A(x)$ as a hypothesis`, R`Generalization gives $\forall x\,A(x)$, so $\{A(x)\}\vdash\forall x\,A(x)$`, R`By the deduction theorem $\vdash A(x)\to\forall x\,A(x)$`, R`By soundness, every provable formula is valid`], keep: true, ans: 2,
          hint: R`Read the hypotheses of the deduction theorem.`,
          why: [R`In systems with a generalization rule, $\{A(x)\}\vdash\forall x\,A(x)$ is correct: if $A(x)$ holds for all values, so does $\forall x\,A(x)$.`, R`The deduction theorem requires that the hypothesis is a sentence, or at least that generalization was not applied to its free variables.`, R`The conclusion is false: in $\N$ with $A(x)$ meaning "$x$ is even", it fails at $x=2$.`],
        },
        {
          lv: 2, q: R`$T$ is a theory in a countable language. Which statements are true?`,
          multi: [[R`If every finite subset of $T$ is consistent, then $T$ is consistent`, true], [R`If $T$ is consistent and $T\nvdash\sigma$, then $T\cup\{\neg\sigma\}$ has a model`, true], [R`If $T$ is complete, all models of $T$ are isomorphic`, false], [R`If $T$ is complete and computably axiomatized, the set of its theorems is decidable`, true], [R`Every consistent $T$ has exactly one complete consistent extension`, false]],
          why: [R`Proofs are finite. For the second, $T\cup\{\neg\sigma\}$ is consistent by the deduction theorem, so completeness gives a model.`, R`$(\Q,<)\equiv(\R,<)$ share a complete theory but are not isomorphic.`, R`Decision method: list all proofs until $\sigma$ or $\neg\sigma$ appears. The theory of groups has many complete extensions, for example those of $\Z$ and $S_3$.`],
        },
        {
          lv: 3, q: R`Order Henkin's proof that a consistent theory $T$ has a model.`,
          order: [R`Add a new constant $c_\varphi$ and an axiom $\exists x\,\varphi(x)\to\varphi(c_\varphi)$ for each formula $\varphi(x)$. Repeat $\omega$ times`, R`Check that the enlarged theory is still consistent`, R`Extend it to a maximal consistent set $T^*$ (Lindenbaum)`, R`Let $M$ be the closed terms modulo $s\sim t$ iff $(s=t)\in T^*$, and read off relations and functions from $T^*$`, R`Prove $\mathcal M\models\sigma$ iff $\sigma\in T^*$ by induction on $\sigma$. Forget the new constants to get a model of $T$`],
          why: [R`The witnesses must come before maximality, because the new constants enlarge the language.`, R`Maximality handles $\neg$ in the last induction, and the Henkin axioms handle $\exists$.`],
        },
        {
          lv: 2, q: R`Let $L$ be countable and $T$ a consistent set of $L$-sentences. Prove that $T$ is contained in a maximal consistent set $T^*$, and that for every sentence exactly one of $\sigma,\neg\sigma$ is in $T^*$.`,
          proof: {
            model: [R`There are countably many sentences. List them as $\sigma_0,\sigma_1,\dots$ Put $T_0=T$, and $T_{n+1}=T_n\cup\{\sigma_n\}$ if that is consistent, $T_{n+1}=T_n$ otherwise. Let $T^*=\bigcup_nT_n$.`, R`**Consistent.** Each $T_n$ is consistent by construction. A proof of a contradiction from $T^*$ uses finitely many sentences, which all lie in some $T_n$. That is impossible.`, R`**Maximal.** If $\sigma_n\notin T^*$, then $T_n\cup\{\sigma_n\}$ was inconsistent, so $T^*\cup\{\sigma_n\}$ is inconsistent as well.`, R`**Not both.** $\sigma,\neg\sigma\in T^*$ would make $T^*$ inconsistent.`, R`**At least one.** If neither is in $T^*$, then $T^*\cup\{\sigma\}$ and $T^*\cup\{\neg\sigma\}$ are inconsistent by maximality. By the deduction theorem $T^*\vdash\neg\sigma$ and $T^*\vdash\neg\neg\sigma$, so $T^*$ is inconsistent, a contradiction.`],
            rubric: [R`Builds the chain along an enumeration of sentences`, R`Uses finiteness of proofs for the union`, R`Proves maximality from the construction`, R`Uses the deduction theorem to show that $\sigma$ or $\neg\sigma$ is in $T^*$`],
          },
        },
        {
          lv: 2, q: R`Show that these are equivalent (given soundness): (a) every consistent set of sentences has a model, (b) $T\models\sigma$ implies $T\vdash\sigma$. Then deduce the compactness theorem.`,
          proof: {
            model: [R`**(a)$\Rightarrow$(b).** Suppose $T\nvdash\sigma$. If $T\cup\{\neg\sigma\}$ were inconsistent, the deduction theorem would give $T\vdash\neg\sigma\to\bot$, hence $T\vdash\sigma$. So it is consistent, and by (a) it has a model. In it $T$ holds and $\sigma$ fails, so $T\not\models\sigma$.`, R`**(b)$\Rightarrow$(a).** Suppose $T$ has no model. Then $T\models\sigma\wedge\neg\sigma$ vacuously. By (b) $T\vdash\sigma\wedge\neg\sigma$, so $T$ is inconsistent.`, R`**Compactness.** Let every finite subset of $T$ have a model. If $T$ had no model, it would be inconsistent by (a).`, R`A proof of a contradiction uses a finite subset $T_0\subseteq T$, so $T_0$ is inconsistent. By soundness $T_0$ has no model, a contradiction. So $T$ has a model.`],
            rubric: [R`Uses the deduction theorem to pass between $T\nvdash\sigma$ and consistency of $T\cup\{\neg\sigma\}$`, R`Handles the vacuous case in the converse`, R`Uses finiteness of proofs and soundness for compactness`],
          },
        },
      ],
    },

    compactl: {
      guide: {
        ideas: [
          R`**Compactness:** if every finite subset of $T$ has a model, then $T$ has a model. Equivalently, if $T\models\sigma$, then $T_0\models\sigma$ for some finite $T_0\subseteq T$.`,
          R`**Downward Löwenheim-Skolem:** if $A\subseteq N$ and $|A|+|L|+\aleph_0\le\kappa\le|N|$, there is $\mathcal M\preceq\mathcal N$ with $A\subseteq M$ and $|M|=\kappa$.`,
          R`**Upward:** an infinite $\mathcal N$ has elementary extensions of every cardinality $\ge|N|+|L|$.`,
          R`If $T$ has arbitrarily large finite models, it has an infinite model.`,
          R`**Vaught's test:** if $T$ is consistent, has no finite models and is $\kappa$-categorical for some $\kappa\ge|L|+\aleph_0$ (one model of size $\kappa$ up to isomorphism), then $T$ is complete.`,
        ],
        approach: [
          R`To build a strange model, add constants and infinitely many sentences, each finite part of which holds in a known model.`,
          R`To show a class is not axiomatizable, assume axioms and add sentences that force something outside the class.`,
          R`To show a class is not **finitely** axiomatizable, show that its complement is not axiomatizable.`,
          R`For completeness of a theory, find a cardinal in which it is categorical.`,
        ],
        ex: {
          q: R`Show that the class of torsion groups is not axiomatizable.`,
          s: [R`Suppose $T$ axiomatizes it. Add a constant $c$ and the sentences $c^n\ne1$ for $n\ge1$.`, R`A finite part mentions only $n\le N$ and holds in $\Z/(N+1)$ with $c$ a generator.`, R`By compactness there is a model. It is a model of $T$ with an element of infinite order.`],
          a: R`Contradiction, so no such $T$ exists`,
        },
        traps: [
          R`Compactness gives **some** model, over which you have little control. It may be nonstandard.`,
          R`"Infinite" is axiomatizable (by infinitely many sentences), "finite" is not.`,
          R`Vaught's test needs the assumption that there are no finite models.`,
        ],
        fig: fig.draw(330, 70, [P.line(14, 34, 120, 34, { w: 1.4 }), ...[20, 42, 64, 86, 108].map((x) => P.dot(x, 34, "", { c: 1 })), P.text(134, 34, "…"), P.line(160, 34, 316, 34, { w: 1.4 }), ...[178, 200, 222, 244, 266, 288].map((x) => P.dot(x, 34, "", { c: 2 })), P.text(148, 34, "…"), P.text(322, 34, "…"), P.text(64, 14, "ℕ", { c: 1 }), P.text(244, 14, "c", { c: 2 }), P.text(266, 54, "c+1", { c: 2, size: 12 }), P.text(222, 54, "c−1", { c: 2, size: 12 })], "Standard numbers followed by nonstandard ones"),
        figcap: R`In a nonstandard model of arithmetic, an infinite number $c$ sits in a copy of $\Z$ beyond all of $\N$.`,
      },
      qs: [
        (r) => {
          let a, b; do { a = r.int(2, 8); b = r.int(a + 1, 11); } while (f.gcd(a, b) !== 1);
          const S = new Set([0]); for (let k = 1; k <= 300; k++) if ((k >= a && S.has(k - a)) || (k >= b && S.has(k - b))) S.add(k); let v = 0; for (let k = 1; k <= 300; k++) if (!S.has(k)) v = k;
          return {
            q: R`$\varphi$ says: $E$ is an equivalence relation, and every class has exactly $${a}$ or exactly $${b}$ elements. What is the largest $n$ for which $\varphi$ has **no** model with $n$ elements?`, a: a * b - a - b, v,
            hint: R`For which $n$ is $n=${a}x+${b}y$ solvable with $x,y\ge0$?`,
            why: [R`$\varphi$ is first-order, since "exactly $k$ elements are equivalent to $x$" is. A model of size $n$ exists iff $n=${a}x+${b}y$ with $x,y\ge0$.`, R`Since $\gcd(${a},${b})=1$, the largest $n$ not of this form is $${a}\cdot${b}-${a}-${b}=${a * b - a - b}$.`, R`$\varphi$ has arbitrarily large finite models, so by compactness it has infinite ones, and by Löwenheim-Skolem models of every infinite size.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), k = r.int(2, 9), m = r.int(1, 4);
          const a = [k, 3 ** m, 4 * 3 ** m][t];
          const nest = m === 1 ? R`a predicate $U_1$` : R`predicates $U_1\subset\dots\subset U_{${m}}$`;
          return {
            lv: 3, q: [R`$T$: $E$ is an equivalence relation with exactly $${k}$ classes, each of them infinite or of size $1$, and at least one infinite. How many countable models does $T$ have up to isomorphism?`, R`$T$: $<$ is a dense linear order without endpoints, with ${nest} for ${m > 1 ? "nonempty proper initial segments" : "a nonempty proper initial segment"}${m > 1 ? R`, each $U_{i+1}\setminus U_i$ having at least two elements` : ""}. How many countable models does $T$ have up to isomorphism?`, R`$T$: $<$ is a dense linear order, endpoints allowed, with ${nest} for ${m > 1 ? "proper initial segments" : "a proper initial segment"}, where $U_1$, the complement of $U_{${m}}$${m > 1 ? R` and each $U_{i+1}\setminus U_i$ have` : " each have"} at least two elements. How many countable models up to isomorphism?`][t], a,
            hint: t === 0 ? R`Which numbers determine the model?` : R`At each cut, look for a last element below or a first element above. Use that countable dense orders without endpoints are isomorphic.`,
            why: t === 0 ? [R`Each infinite class of a countable model is countably infinite, so a model is determined by the number $j$ of infinite classes.`, R`$j$ can be $1,2,\dots,${k}$, which gives $${k}$ models. So $T$ is not complete.`] : [R`At each cut there are three cases: the lower part has a last element, the upper part has a first element, or neither. Both at once would contradict density.`, R`${m > 1 ? "The cuts are independent, because the pieces between them are infinite" : "The pieces on both sides are infinite"}. By Cantor's theorem the pieces are determined by their endpoints, so the cut${m > 1 ? "s give" : " gives"} $3^{${m}}=${3 ** m}$ possibilities.`, t === 2 ? R`The whole order may or may not have a first and a last element: $4\cdot3^{${m}}=${a}$.` : R`So there are $${a}$ countable models.`],
          };
        },
        {
          lv: 2, q: R`Which classes are the models of some (possibly infinite) set of first-order sentences?`,
          multi: [[R`Infinite groups`, true], [R`Fields of characteristic $0$`, true], [R`Finite fields`, false], [R`Connected graphs`, false], [R`Torsion-free groups`, true], [R`Well-ordered sets`, false]],
          hint: R`For a negative answer, look for a finite-by-finite condition that compactness breaks.`,
          why: [R`Axioms: "at least $n$ elements" for all $n$, $p\ne0$ for all primes $p$, and $x^n=1\to x=1$ for all $n\ge1$.`, R`Finite fields are arbitrarily large, so any axioms for them have an infinite model.`, R`Connected: add constants $a,b$ and "no path of length $n$ from $a$ to $b$" for every $n$. Well-ordered: add constants $c_0>c_1>c_2>\dots$`],
        },
        {
          lv: 2, q: R`ZFC proves that $\R$ is uncountable. If ZFC is consistent, it has a countable model $\mathcal M$. What resolves the apparent contradiction (Skolem's paradox)?`,
          mc: [R`The bijection between $\N$ and the reals of $\mathcal M$ exists, but not as an element of $\mathcal M$`, R`Such an $\mathcal M$ contains only countably many ordinals, so $\mathcal M\models\R$ is countable`, R`Löwenheim-Skolem does not apply, because the language of set theory is infinite`, R`The model $\mathcal M$ cannot satisfy the power set axiom`],
          why: [R`$\mathcal M\models$ "there is no bijection $\N\to\R$" speaks about functions that are elements of $M$.`, R`From outside, $\R^{\mathcal M}$ is countable. The enumeration just is not in $M$, so uncountability is relative to the model.`, R`The language has the single symbol $\in$, so Löwenheim-Skolem does apply, and $\mathcal M$ satisfies every axiom.`],
        },
        {
          lv: 2, q: R`Which theories are categorical in some **uncountable** cardinal?`,
          multi: [[R`Algebraically closed fields of characteristic $0$`, true], [R`Dense linear orders without endpoints`, false], [R`Infinite vector spaces over $\F_2$`, true], [R`Nontrivial torsion-free divisible abelian groups`, true], [R`An equivalence relation with exactly two classes, both infinite`, false]],
          hint: R`Is an uncountable model determined by one dimension?`,
          why: [R`An uncountable algebraically closed field is determined by its transcendence degree, which equals its size. The vector spaces over $\F_2$ and over $\Q$ (the divisible groups) are determined by their dimension.`, R`$\R$ and $\R$ with one interval replaced by a rational one are dense orders of the same size, but not isomorphic.`, R`In size $\aleph_1$ the second class can have size $\aleph_0$ or $\aleph_1$. That theory is categorical only in $\aleph_0$.`],
        },
        {
          lv: 2, q: R`Order the construction of a countable nonstandard model of true arithmetic $\text{Th}(\N,+,\cdot,0,1,<)$.`,
          order: [R`Add a constant $c$ and let $T'=\text{Th}(\N)\cup\{c>\underbrace{1+\dots+1}_n:n\in\N\}$`, R`A finite part of $T'$ contains only finitely many sentences about $c$, with bounds at most some $N$`, R`It holds in $\N$ with $c$ interpreted as $N+1$`, R`By compactness $T'$ has a model, and by downward Löwenheim-Skolem a countable one`, R`Its element $c$ is larger than every standard number, so the model is not isomorphic to $\N$`],
          why: [R`Every finite part is satisfied in $\N$ itself. Only the whole set forces a nonstandard element.`],
        },
        {
          lv: 3, q: R`$L$ is countable, $\mathcal N$ is an infinite $L$-structure and $A\subseteq N$ is countable. Order the proof that there is a countable $\mathcal M\preceq\mathcal N$ containing $A$.`,
          order: [R`Choose Skolem functions: for each $\varphi(x,\bar y)$ a map $g_\varphi$ giving a witness $x$ in $N$ whenever one exists`, R`Put $A_0=A\cup\{n_0\}$ with $n_0\in N$, and $A_{k+1}=A_k\cup\bigcup_\varphi g_\varphi(A_k)$`, R`Each $A_k$ is countable, as there are countably many formulas and finite tuples. So $M=\bigcup_kA_k$ is countable`, R`A tuple $\bar a$ of $M$ lies in some $A_k$. So if $\mathcal N\models\exists x\,\varphi(x,\bar a)$, there is a witness in $A_{k+1}\subseteq M$`, R`Applied to $\varphi:\ x=F(\bar y)$, this shows that $M$ is a substructure. By Tarski-Vaught $\mathcal M\preceq\mathcal N$`],
          why: [R`The countable union closes $M$ under witnesses, which is what Tarski-Vaught asks for.`],
        },
        {
          lv: 2, q: R`Prove: (a) if $T$ has arbitrarily large finite models, it has an infinite model. (b) The class of finite groups is not axiomatizable. (c) The class of infinite groups is axiomatizable, but not by finitely many sentences.`,
          proof: {
            model: [R`**(a)** Let $\lambda_n$ say "there are at least $n$ elements": $\exists x_1\dots\exists x_n\bigwedge_{i<j}x_i\ne x_j$. Let $T'=T\cup\{\lambda_n:n\ge1\}$. A finite part of $T'$ contains $\lambda_n$ only for $n\le N$, so it holds in a finite model of $T$ with at least $N$ elements. By compactness $T'$ has a model, an infinite model of $T$.`, R`**(b)** If $T$ axiomatized the finite groups, then, as $\Z/n$ exists for every $n$, (a) would give an infinite model of $T$, which is not a finite group.`, R`**(c)** The group axioms with all $\lambda_n$ axiomatize the infinite groups.`, R`Suppose finitely many sentences did, and let $\sigma$ be their conjunction. Then the group axioms with $\neg\sigma$ have as models exactly the groups that are not infinite, that is the finite groups. This contradicts (b).`],
            rubric: [R`Writes a sentence for "at least $n$ elements"`, R`Checks finite satisfiability`, R`Derives (c) from (b) by negating the conjunction`],
          },
        },
        {
          lv: 3, q: R`Let $k\ge1$ and let $G$ be an infinite graph all of whose finite subgraphs are $k$-colorable. Prove that $G$ is $k$-colorable.`,
          proof: {
            model: [R`Use a language with a constant $c_v$ for each vertex $v$ of $G$, unary predicates $C_1,\dots,C_k$ and a binary relation $E$.`, R`Let $T$ consist of: $\forall x$ exactly one of $C_1(x),\dots,C_k(x)$ holds, $\forall x\forall y\,\big(E(x,y)\to\neg(C_i(x)\wedge C_i(y))\big)$ for each $i$, and $E(c_v,c_w)$ for each edge $vw$ of $G$.`, R`**Finite parts.** A finite $T_0\subseteq T$ mentions finitely many constants. Let $H$ be the subgraph of $G$ induced on those vertices (add one vertex if there are none). Color $H$ with $k$ colors. $H$ with this coloring is a model of $T_0$, with $c_v=v$ for the mentioned constants and arbitrary values otherwise.`, R`By compactness $T$ has a model $\mathcal M$.`, R`Give $v$ the color $i$ for which $\mathcal M\models C_i(c_v)$. It exists and is unique. If $vw$ is an edge, then $\mathcal M\models E(c_v,c_w)$, so the colors differ. This is a proper $k$-coloring of $G$.`],
            rubric: [R`Sets up a language with names for the vertices`, R`Verifies that finite parts have models using finite subgraphs`, R`Reads the coloring off the model`],
          },
        },
      ],
    },

    models: {
      guide: {
        ideas: [
          R`$T$ has **quantifier elimination** (QE) if every formula is equivalent modulo $T$ to a quantifier-free one. It is enough to eliminate $\exists x$ from conjunctions of atomic and negated atomic formulas.`,
          R`Theories with QE: dense linear orders without endpoints (DLO), algebraically closed fields (ACF), real closed **ordered** fields (RCF with $<$). In these languages $(\R,+,\cdot)$ without $<$ does not have QE.`,
          R`An $n$-**type** of a complete $T$ is a maximal set of formulas $\varphi(x_1,\dots,x_n)$ consistent with $T$. It is **isolated** if one formula in it implies all the others.`,
          R`**Omitting types:** if $L$ is countable, $T$ is complete and $p$ is a non-isolated type, then some countable model omits $p$.`,
          R`**Ryll-Nardzewski:** for countable $L$, a complete $T$ with infinite models is $\aleph_0$-categorical iff it has finitely many $n$-types for every $n$.`,
        ],
        approach: [
          R`Eliminate $\exists x$: put the condition on $x$ in solved form, then ask when a solution exists.`,
          R`Count types by QE: an $n$-type is a complete, consistent list of atomic facts about $x_1,\dots,x_n$.`,
          R`To refute QE, find two tuples with the same quantifier-free formulas but different formulas, or a definable set of the wrong shape.`,
          R`Transfer: prove a sentence in one convenient model of a complete theory, and conclude it for all models.`,
        ],
        ex: {
          q: R`Eliminate the quantifier in ACF: $\exists x\,(ax+b=0)$.`,
          s: [R`If $a\ne0$, then $x=-\frac ba$ is a solution.`, R`If $a=0$, a solution exists iff $b=0$.`],
          a: R`$a\ne0\vee b=0$`,
        },
        traps: [
          R`QE depends on the language. $\exists y\,(y^2=x)$ defines $x\ge0$ in $\R$, which is not quantifier-free without $<$.`,
          R`A type need not be realized in a given model. It is realized in some elementary extension.`,
          R`QE alone does not give completeness: ACF has QE but does not decide the characteristic.`,
        ],
      },
      qs: [
        (r) => {
          const C = r.pick([
            ["DLO", R`\exists x\,(y<x\wedge x<z)`, R`y<z`, [R`y\le z`, R`y\ne z`, R`\top`], R`By density there is a point between $y$ and $z$ iff $y<z$.`],
            ["DLO", R`\exists x\,(y<x\wedge z<x)`, R`\top`, [R`y<z\vee z<y`, R`y=z`, R`y<z`], R`There is no last element, so some $x$ is above both, always.`],
            ["DLO", R`\exists x\,(y<x\wedge x<z\wedge x<w)`, R`y<z\wedge y<w`, [R`y<z\vee y<w`, R`y<z\wedge z<w`, R`y<w`], R`Take $x$ between $y$ and the smaller of $z,w$. This exists iff $y<\min(z,w)$.`],
            ["DLO", R`\exists x\,(y<x\wedge x<z\wedge x\ne w)`, R`y<z`, [R`y<z\wedge w\ne y`, R`y<w\wedge w<z`, R`y<z\wedge\neg(y<w\wedge w<z)`], R`An interval is empty or infinite by density, so excluding one point changes nothing.`],
            ["ACF", R`\exists x\,(ax^2+bx+c=0)`, R`a\ne0\vee b\ne0\vee c=0`, [R`a\ne0`, R`b^2-4ac\ne0`, R`a\ne0\wedge(b\ne0\vee c=0)`], R`Every nonconstant polynomial has a root, and a constant one has a root iff it is $0$.`],
            ["RCF", R`\exists x\,(x^2+bx+c=0)`, R`b^2-4c\ge0`, [R`b^2-4c>0`, R`\top`, R`c\le0`], R`Complete the square: $\left(x+\frac b2\right)^2=\frac{b^2-4c}4$, and exactly the elements $\ge0$ are squares.`],
            ["ACF", R`\exists x\,(x^2=a\wedge bx\ne0)`, R`a\ne0\wedge b\ne0`, [R`b\ne0`, R`a\ne0`, R`a\ne0\vee b\ne0`], R`A square root always exists. It is nonzero iff $a\ne0$, and then $bx\ne0$ iff $b\ne0$.`],
            ["RCF", R`\exists x\,(ax=1\wedge x>b)`, R`a\ne0\wedge a(1-ab)>0`, [R`a\ne0\wedge ab<1`, R`a>0\wedge ab<1`, R`a\ne0`], R`$x=\frac1a$, and $\frac1a>b$ iff $\frac{1-ab}a>0$ iff $a(1-ab)>0$. Multiplying by $a$ alone is wrong when $a<0$.`],
          ]);
          return {
            lv: 2, q: R`Modulo ${C[0]}, which quantifier-free formula is equivalent to $${C[1]}$?`, mc: [C[2], ...C[3]].map((s) => (s === R`\top` ? "Always true" : `$${s}$`)),
            hint: R`For which values of the other variables is there a solution $x$?`,
            why: [C[4], { DLO: R`DLO: dense linear orders without endpoints.`, ACF: R`This uses only that the field is algebraically closed.`, RCF: R`RCF: ordered fields satisfying the same sentences as $\R$.` }[C[0]]],
          };
        },
        (r) => {
          const t = r.int(0, 5), n = [r.int(2, 5), r.int(2, 6), r.int(2, 4), r.int(1, 9), r.int(1, 6), r.int(1, 4)][t], TB = [[1, 1, 3, 13, 75, 541], [1, 1, 2, 5, 15, 52, 203], [1, 1, 3, 15, 127]], a = [() => TB[0][n], () => TB[1][n], () => TB[2][n], () => 2 * n + 1, () => n + 2 ** n, () => 2 ** (2 * n + 1)][t]();
          const v = [() => fub(n), () => bell(n), () => blocks(n, (k) => 2 ** ((k * (k - 1)) / 2)), () => n + (n + 1), () => blocks(1, () => 1) * n + [...Array(2 ** n)].length, () => 2 * 4 ** n][t]();
          return {
            lv: 2, q: [R`How many complete $${n}$-types (over $\varnothing$) does the theory of $(\Q,<)$ have?`, R`How many complete $${n}$-types (over $\varnothing$) does the theory of an infinite set, with equality only, have?`, R`The random graph has QE in the language of graphs, and every finite graph embeds in it. How many complete $${n}$-types (over $\varnothing$) does its theory have?`, R`$A\subseteq\Q$ has $${n}$ element${n > 1 ? "s" : ""}. How many complete $1$-types over $A$ does the theory of $(\Q,<)$ have?`, R`The random graph has QE, and for disjoint finite sets $U,W$ some vertex is joined to all of $U$ and none of $W$. How many complete $1$-types are there over a set of $${n}$ ${n > 1 ? "vertices" : "vertex"}?`, R`How many subsets of $\Q$ are definable in $(\Q,<)$ with parameters from a fixed set of $${n}$ element${n > 1 ? "s" : ""}?`][t], a, v,
            hint: R`By QE a type is a consistent list of atomic facts.`,
            why: [
              [R`By QE a type says how $x_1,\dots,x_{${n}}$ are ordered, with ties allowed.`, R`These are the weak orderings: $a_n=\sum_{k\ge1}\binom nka_{n-k}$ (choose the $k$ smallest elements), $a_0=1$.`, R`The sequence is $1,3,13,75,541,\dots$, so there are $${a}$.`],
              [R`By QE a type says which of the variables are equal. That is a partition of $\{1,\dots,${n}\}$.`, R`The number of partitions is the Bell number $${a}$ (the sequence $1,2,5,15,52,203$).`],
              [R`A type says which variables are equal, and which of the $k$ different vertices are joined: $2^{\binom k2}$ graphs.`, R`Sum over partitions: $${n === 2 ? R`1\cdot1+1\cdot2` : n === 3 ? R`1\cdot1+3\cdot2+1\cdot8` : R`1\cdot1+7\cdot2+6\cdot8+1\cdot64`}=${a}$.`],
              [R`By QE a type of $x$ is determined by the position of $x$ relative to $A$.`, R`$x$ equals one of the $${n}$ elements or lies in one of the $${n + 1}$ open intervals: $${a}$ types.`],
              [R`Either $x$ equals one of the $${n}$ ${n > 1 ? "vertices" : "vertex"}, or it is a new vertex.`, R`A new vertex can be joined to any subset of them: $2^{${n}}$ types. The total is $${n}+${2 ** n}=${a}$.`],
              [R`By QE a definable set is a union of the $${n}$ parameter point${n > 1 ? "s" : ""} and the $${n + 1}$ open intervals between them.`, R`There are $${2 * n + 1}$ pieces, so $2^{${2 * n + 1}}=${a}$ sets.`],
            ][t],
          };
        },
        {
          lv: 2, q: R`Which theories have quantifier elimination in the given language?`,
          multi: [[R`$(\Q,<)$`, true], [R`$(\C,+,-,\cdot,0,1)$`, true], [R`$(\R,+,-,\cdot,0,1)$`, false], [R`$(\R,+,-,\cdot,0,1,<)$`, true], [R`$(\Z,<)$`, false]],
          hint: R`Without $<$, which subsets of $\R$ can be defined by polynomial equations and inequations?`,
          why: [R`The first is DLO, the second ACF, the fourth RCF (Tarski).`, R`In the ring language a quantifier-free formula in one variable defines a finite or cofinite set. But $\exists y\,(y^2=x)$ defines $[0,\infty)$.`, R`In $(\Z,<)$, "$y$ is the next element after $x$" needs a quantifier: $(0,1)$ and $(0,2)$ satisfy the same quantifier-free formulas.`],
        },
        {
          lv: 2, q: R`$\mathcal M$ is an infinite model of ACF. Which subsets of $M$ are definable with parameters?`,
          mc: [R`Exactly the finite sets and their complements`, R`Exactly the finite sets`, R`Exactly the countable sets and their complements`, R`All unions of solution sets of polynomial equations, even infinite unions`],
          hint: R`Use QE. What does $p(x)=0$ define?`,
          why: [R`By QE a definable subset is a Boolean combination of sets $\{x:p(x)=0\}$.`, R`Each of those is finite, or all of $M$ if $p=0$. Boolean combinations of finite and cofinite sets are finite or cofinite.`, R`Finite sets and their complements are clearly definable. So $\R$ is not definable in the field $\C$, with any parameters.`],
        },
        {
          lv: 3, q: R`$T$ is a complete theory with infinite models in a countable language. Which statements are true?`,
          multi: [[R`An isolated type is realized in every model of $T$`, true], [R`Every type is realized in some model of $T$`, true], [R`A non-isolated type is omitted in some countable model`, true], [R`If $T$ has exactly $5$ different $1$-types, then $T$ is $\aleph_0$-categorical`, false], [R`Some such $T$ has exactly two countable models up to isomorphism`, false]],
          why: [R`If $\varphi$ isolates $p$, then $T\models\exists x\,\varphi$ by completeness, and any witness realizes $p$. Compactness gives the second, omitting types the third.`, R`Categoricity needs finitely many $n$-types for **every** $n$. The theory of $(\Z,<)$ has one $1$-type but infinitely many $2$-types.`, R`The last is Vaught's "never two" theorem. Three is possible: DLO with constants $c_0<c_1<\dots$`],
        },
        {
          lv: 2, q: R`Order the back-and-forth proof that countable dense linear orders without endpoints $A=\{a_0,a_1,\dots\}$ and $B=\{b_0,b_1,\dots\}$ are isomorphic.`,
          order: [R`Start with the empty map $g_0$, a finite order-preserving map from a subset of $A$ to $B$`, R`Given a finite $g$ and $a_n\notin\text{dom}\,g$, find the position of $a_n$ among the elements of $\text{dom}\,g$`, R`Density and the absence of endpoints give $b\in B$ in the corresponding position. Add $(a_n,b)$ to $g$`, R`Then do the same for $b_n$ with the roles of $A$ and $B$ exchanged`, R`The union of all these maps is order-preserving, defined on all of $A$ and onto $B$`],
          why: [R`The forth steps make the map total and the back steps make it onto. Finite domains are essential, because only finitely many conditions must be met at once.`],
        },
        {
          lv: 2, q: R`Prove that DLO, the theory of dense linear orders without endpoints, is complete and decidable. (You may use that any two countable models are isomorphic.)`,
          proof: {
            model: [R`DLO is consistent, as $(\Q,<)$ is a model. It has no finite models, because a finite nonempty linear order has a last element.`, R`**Complete.** Suppose neither $\sigma$ nor $\neg\sigma$ is provable. By completeness of first-order logic there are models $\mathcal A\models\text{DLO}\cup\{\neg\sigma\}$ and $\mathcal B\models\text{DLO}\cup\{\sigma\}$.`, R`Both are infinite, so by downward Löwenheim-Skolem they have countably infinite elementary substructures $\mathcal A_0\models\neg\sigma$ and $\mathcal B_0\models\sigma$, which are models of DLO.`, R`By Cantor's theorem $\mathcal A_0\cong\mathcal B_0$, but isomorphic structures satisfy the same sentences. Contradiction.`, R`**Decidable.** DLO has finitely many axioms, so its proofs can be listed by an algorithm. Given $\sigma$, search until a proof of $\sigma$ or of $\neg\sigma$ appears. One of them must appear by completeness, and not both by consistency.`],
            rubric: [R`Notes that there are no finite models`, R`Uses Löwenheim-Skolem to reach countable models`, R`Uses categoricity for the contradiction`, R`Describes the search and why it stops`],
          },
        },
        {
          lv: 3, q: R`Prove the Ax-Grothendieck theorem: an injective polynomial map $F:\C^n\to\C^n$ is surjective. (You may use that ACF$_p$ is complete for $p=0$ and each prime $p$.)`,
          proof: {
            model: [R`Fix $n$ and a bound $d$ on the degrees. Quantifying over coefficients, "every injective polynomial map of degree at most $d$ from $K^n$ to $K^n$ is surjective" is a first-order sentence $\sigma$ in the language of rings.`, R`**$\overline{\F_p}\models\sigma$.** Let $F$ be injective on $\overline{\F_p}^n$ and $b$ a target. The coefficients of $F$ and the coordinates of $b$ are algebraic over $\F_p$, so they lie in some finite field $k\subset\overline{\F_p}$.`, R`$F$ maps the finite set $k^n$ injectively into itself, hence onto. So $b=F(a)$ for some $a\in k^n$.`, R`**Transfer to all $p$.** $\overline{\F_p}$ is a model of the complete theory ACF$_p$, so ACF$_p\models\sigma$ for every prime $p$.`, R`**Characteristic $0$.** If $\C\not\models\sigma$, then ACF$_0\models\neg\sigma$ by completeness. By compactness finitely many of the axioms $p\ne0$ suffice. So $\neg\sigma$ holds in ACF$_p$ for all large primes $p$, a contradiction. Hence $\C\models\sigma$, for every $d$.`],
            rubric: [R`Expresses the statement by a first-order sentence for fixed $n$ and $d$`, R`Proves it in $\overline{\F_p}$ with finite subfields`, R`Uses compactness to pass from all primes to characteristic $0$`, R`Uses completeness of ACF$_0$ to conclude for $\C$`],
          },
        },
      ],
    },

    comput: {
      guide: {
        ideas: [
          R`$\varphi_e$ is the partial function computed by program $e$, and $W_e$ is its domain. $A$ is **computable** (decidable) if its characteristic function is computable, **c.e.** (computably enumerable) if $A=W_e$ for some $e$.`,
          R`$A$ is computable iff $A$ and its complement are c.e. $A$ is c.e. iff $x\in A\iff\exists y\,P(x,y)$ with $P$ computable.`,
          R`**Halting problem:** $K=\{e:\varphi_e(e)\text{ halts}\}$ is c.e. but not computable.`,
          R`$A\le_mB$ if there is a total computable $g$ with $x\in A\iff g(x)\in B$. If $B$ is computable (c.e.), so is $A$. **Rice:** if $\mathcal C$ is a set of partial computable functions, neither empty nor everything, $\{e:\varphi_e\in\mathcal C\}$ is not computable.`,
          R`**Arithmetic hierarchy:** $\Sigma_1$ = c.e., $\Pi_1$ = complements, $\Sigma_2$: $\exists x\forall y$, $\Pi_2$: $\forall x\exists y$ over computable relations. **Recursion theorem:** for total computable $g$ there is $e$ with $\varphi_e=\varphi_{g(e)}$.`,
        ],
        approach: [
          R`To show $A$ is c.e., describe a search that stops exactly on members.`,
          R`To show $A$ is undecidable, reduce $K$ to $A$: build from $e$ a program that behaves in one of two ways.`,
          R`For index sets, check that the property concerns the **function**, not the program text. Then Rice applies.`,
          R`For the hierarchy, write the definition with "halts within $s$ steps" (computable) and count alternations.`,
        ],
        ex: {
          q: R`Show that $\{e:\varphi_e\text{ is total}\}$ is $\Pi_2$ and undecidable.`,
          s: [R`Total means $\forall x\exists s$: program $e$ halts on $x$ within $s$ steps. The inner relation is computable, so this is $\Pi_2$.`, R`The property depends only on $\varphi_e$. Some functions have it and some do not, so Rice applies.`],
          a: R`$\Pi_2$ and undecidable`,
        },
        traps: [
          R`$A\le_mB$ with $A$ undecidable shows $B$ undecidable. The other direction of reduction shows nothing.`,
          R`Rice does not apply to properties of programs such as "has at most $100$ lines".`,
          R`The **partial** computable functions can be enumerated effectively, the **total** ones cannot.`,
        ],
        fig: fig.draw(320, 170, [P.ellipse(112, 85, 98, 62, { c: 1, w: 2 }), P.ellipse(208, 85, 98, 62, { c: 2, w: 2 }), P.text(160, 85, "computable", { size: 12 }), P.text(60, 70, "Σ_1", { c: 1 }), P.text(262, 70, "Π_1", { c: 2 }), P.dot(66, 104, "K", { c: 1 }), P.dot(250, 104, "K^c", { c: 2, dx: 14 }), P.dot(160, 160, "Tot", { c: 3, dx: 20, dy: 0 })], "Venn diagram of Sigma 1 and Pi 1 with intersection the computable sets"),
        figcap: R`$\Sigma_1\cap\Pi_1$ is the class of computable sets. The set of total programs is in neither.`,
      },
      qs: [
        (r) => {
          const m = r.int(1, 3), n = m === 3 ? r.int(0, 6) : r.int(2, 40), memo = {}, Ac = (a, b) => { if (a === 0) return b + 1; const k = a + "," + b; if (memo[k] === undefined) memo[k] = b === 0 ? Ac(a - 1, 1) : Ac(a - 1, Ac(a, b - 1)); return memo[k]; };
          for (let a = 1; a <= m; a++) for (let b = 0; b < (a === m ? n : 130); b++) Ac(a, b);
          const a = [0, n + 2, 2 * n + 3, 2 ** (n + 3) - 3][m];
          return {
            q: R`The Ackermann function has $A(0,n)=n+1$, $A(m+1,0)=A(m,1)$ and $A(m+1,n+1)=A(m,A(m+1,n))$. Find $A(${m},${n})$.`, a, v: Ac(m, n),
            hint: R`Find formulas for $A(1,n)$, then $A(2,n)$${m === 3 ? ", then $A(3,n)$" : ""}.`,
            why: [R`$A(1,0)=2$ and $A(1,n+1)=A(1,n)+1$, so $A(1,n)=n+2$.`, ...(m > 1 ? [R`$A(2,0)=3$ and $A(2,n+1)=A(2,n)+2$, so $A(2,n)=2n+3$.`] : []), ...(m > 2 ? [R`$A(3,0)=5$ and $A(3,n+1)=2A(3,n)+3$, so $A(3,n)=2^{n+3}-3$.`] : []), R`$A(${m},${n})=${a}$. The function $A$ is computable but grows too fast to be primitive recursive.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), c = r.int(0, 4), m = r.int(1, 2), x = r.int(2, 6); let y = a; for (let i = 0; i < x; i++) { const b = y; for (let j = 0; j < b; j++) y += m; y += c; }
          const k = m + 1, g = (k ** x - 1) / (k - 1);
          return {
            q: R`LOOP $z$ DO $[\dots]$ repeats the block as many times as the value of $z$ **when the loop starts**. What is $y$ at the end, if $x=${x}$?` + "\n" + R`$y:=${a}$; LOOP $x$ DO $[$ LOOP $y$ DO $[\,y:=y+${m}\,]${c ? R`;\ y:=y+${c}` : ""}\ ]$`, a: k ** x * a + c * g, v: y,
            hint: R`What does one pass of the outer loop do to $y$?`,
            why: [R`The inner loop runs $y$ times and adds $${m}$ each time, so $y$ becomes $${k}y$.${c ? R` Then $${c}$ is added: $y\mapsto${k}y+${c}$.` : ""}`, R`Starting from $${a}$ and repeating $${x}$ times: ${c ? R`$${k}^{${x}}\cdot${a}+${c}${k === 2 ? '' : R`\cdot`}${k === 2 ? R`(2^{${x}}-1)` : R`\frac{${k}^{${x}}-1}{${k - 1}}`}=${k ** x * a + c * g}$` : R`$${k}^{${x}}\cdot${a}=${k ** x * a}$`}.`, R`LOOP programs always halt. They compute exactly the primitive recursive functions.`],
          };
        },
        (r) => {
          const c = r.int(1, 20), O = [R`$\Sigma_1$-complete`, R`$\Pi_1$-complete`, R`$\Sigma_2$-complete`, R`$\Pi_2$-complete`, R`$\Sigma_3$-complete`];
          const C = r.pick([
            [R`\{e:\varphi_e(e)\text{ halts}\}`, 0, R`$\exists s$: program $e$ halts on $e$ within $s$ steps.`, R`This is $K$. Every c.e. set reduces to it.`],
            [R`\{e:|W_e|\ge${c}\}`, 0, R`$\exists s$: within $s$ steps program $e$ halts on at least $${c}$ input${c > 1 ? "s" : ""}.`, R`$K$ reduces to it: from $e$ build a program that ignores its input and runs $\varphi_e(e)$.`],
            [R`\{e:W_e=\varnothing\}`, 1, R`$\forall x\forall s$: program $e$ does not halt on $x$ within $s$ steps. Two like quantifiers count as one.`, R`Its complement is c.e., and the complement of $K$ reduces to it.`],
            [R`\{e:${c}\notin W_e\}`, 1, R`$\forall s$: program $e$ does not halt on $${c}$ within $s$ steps.`, R`It is the complement of a set to which $K$ reduces.`],
            [R`\{e:\varphi_e\text{ is total}\}`, 3, R`$\forall x\exists s$: program $e$ halts on $x$ within $s$ steps.`, R`Every $\Pi_2$ set reduces to it: search for $y$ with $P(u,x,y)$ on input $x$.`],
            [R`\{e:W_e\text{ is finite}\}`, 2, R`$\exists n\,\forall x>n\,\forall s$: program $e$ does not halt on $x$ within $s$ steps.`, R`Its complement, "$W_e$ is infinite", is $\Pi_2$-complete.`],
            [R`\{e:W_e\text{ is infinite}\}`, 3, R`$\forall n\,\exists x>n\,\exists s$: program $e$ halts on $x$ within $s$ steps.`, R`Totality reduces to it: on input $x$ run $\varphi_e$ on $0,\dots,x$ and halt if all halt.`],
            [R`\{e:\N\setminus W_e\text{ is finite}\}`, 4, R`$\exists n\,\forall x>n\,\exists s$: program $e$ halts on $x$ within $s$ steps.`, R`Three alternating blocks. It is a theorem that no simpler definition exists.`],
            [R`\{e:\varphi_e(x)=${c}\text{ for all }x\}`, 3, R`$\forall x\exists s$: program $e$ halts on $x$ within $s$ steps with output $${c}$.`, R`Totality reduces to it: run $\varphi_e(x)$, then output $${c}$.`],
          ]);
          return {
            lv: 3, q: R`Where is $${C[0]}$ in the arithmetic hierarchy?`, mc: O, keep: true, ans: C[1],
            hint: R`Write the condition with "halts within $s$ steps", which is computable, and count blocks of quantifiers.`,
            why: [R`The condition is ${C[2]}`, C[3], R`So the set is ${O[C[1]]}.`],
          };
        },
        {
          lv: 2, q: R`Which sets are c.e.?`,
          multi: [[R`$K=\{e:\varphi_e(e)\text{ halts}\}$`, true], [R`The complement of $K$`, false], [R`$\{e:W_e\ne\varnothing\}$`, true], [R`$\{e:\varphi_e\text{ is total}\}$`, false], [R`The set of (codes of) theorems of Peano arithmetic`, true]],
          why: [R`For $K$ run the program. For $W_e\ne\varnothing$ run $e$ on all inputs in parallel. For theorems list all proofs.`, R`If the complement of $K$ were c.e., $K$ would be computable.`, R`If $g$ enumerated exactly the total programs, $x\mapsto\varphi_{g(x)}(x)+1$ would be total computable and differ from all of them.`],
        },
        {
          lv: 2, q: R`Which sets are **undecidable**?`,
          multi: [[R`$\{e:5\in W_e\}$`, true], [R`$\{e:\text{program }e\text{ halts on input }0\text{ within }1000\text{ steps}\}$`, false], [R`$\{e:\varphi_e\text{ is a partial computable function}\}$`, false], [R`$\{(e,d):\varphi_e=\varphi_d\}$`, true], [R`$\{e:\text{program }e\text{ has more than }100\text{ symbols}\}$`, false]],
          hint: R`When does Rice's theorem apply?`,
          why: [R`$5\in W_e$ depends only on $\varphi_e$ and is nontrivial, so Rice applies. If equality of programs were decidable, fixing $d$ to be the zero function would contradict Rice.`, R`Bounded halting and length are checked directly.`, R`The third property is trivial: every program has it, so the answer is always yes.`],
        },
        {
          lv: 2, q: R`**Claim:** there is no list $\varphi_0,\varphi_1,\dots$ of all **partial** computable functions given by a universal program. Which step fails?`,
          mc: [R`Suppose $(e,x)\mapsto\varphi_e(x)$ is partial computable. Then $g(x)=\varphi_x(x)+1$ is partial computable`, R`So $g=\varphi_d$ for some $d$`, R`Evaluate at $d$: $\varphi_d(d)=g(d)=\varphi_d(d)+1$, as partial values`, R`No number equals itself plus $1$, so this is a contradiction`], keep: true, ans: 3,
          why: [R`The equation only says that both sides are undefined, or both are defined and equal. So $\varphi_d(d)$ does not halt. There is no contradiction.`, R`A universal program does exist.`, R`For **total** functions the same argument works: then $\varphi_d(d)$ is a number, so the total computable functions have no computable enumeration.`],
        },
        {
          lv: 3, q: R`For which properties is there an $e$?`,
          multi: [[R`$W_e=\{e\}$`, true], [R`$\varphi_e(x)=e$ for all $x$`, true], [R`$\varphi_e=\varphi_{e+1}$`, true], [R`$W_e=\N\setminus W_e$`, false], [R`$W_e=\N\setminus K$`, false]],
          hint: R`Use the recursion theorem: a program may use its own number.`,
          why: [R`Let $\varphi_{g(n)}$ halt only on input $n$. A fixed point $\varphi_e=\varphi_{g(e)}$ has $W_e=\{e\}$. The program printing its own number is similar.`, R`For the third apply the recursion theorem to $g(n)=n+1$.`, R`No set equals its complement, and the complement of $K$ is not c.e.`],
        },
        {
          lv: 2, q: R`Order the proof that $K=\{e:\varphi_e(e)\text{ halts}\}$ is not computable.`,
          order: [R`Suppose some program decides $K$`, R`Build a program $P$: on input $e$, use it to decide if $e\in K$. Loop forever if yes, halt if no`, R`$P$ has a number $d$, so $\varphi_d(e)$ halts iff $e\notin K$`, R`Put $e=d$: $\varphi_d(d)$ halts iff $d\notin K$`, R`By definition of $K$, $d\notin K$ means that $\varphi_d(d)$ does not halt. Contradiction`],
          why: [R`This is Cantor's diagonal argument: $P$ differs from program $e$ at input $e$.`],
        },
        {
          lv: 2, q: R`Prove that $A\subseteq\N$ is computable iff both $A$ and $\N\setminus A$ are c.e. Deduce that $\N\setminus K$ is not c.e.`,
          proof: {
            model: [R`**($\Rightarrow$)** If $A$ is computable, define a program that on input $x$ decides $x\in A$, halts if yes and loops if no. Its domain is $A$, so $A$ is c.e. The complement is computable too, so it is c.e. for the same reason.`, R`**($\Leftarrow$)** Let $A=W_a$ and $\N\setminus A=W_b$. On input $x$, for $s=1,2,3,\dots$ run programs $a$ and $b$ on $x$ for $s$ steps each.`, R`$x$ lies in exactly one of the two sets, so exactly one of the programs halts on $x$, after finitely many steps. So the search always ends.`, R`Answer "yes" if $a$ halted and "no" if $b$ halted. This decides $A$.`, R`**Deduction.** $K$ is c.e. (run $\varphi_e(e)$) but not computable. If $\N\setminus K$ were c.e., then $K$ would be computable. So it is not c.e.`],
            rubric: [R`Both directions are treated`, R`Runs the two programs in parallel, not one after the other`, R`Explains why the search terminates`],
          },
        },
        {
          lv: 3, q: R`Prove Rice's theorem: let $\mathcal C$ be a set of partial computable functions, neither empty nor containing all of them. Then $I=\{e:\varphi_e\in\mathcal C\}$ is not computable.`,
          proof: {
            model: [R`Let $\bot$ be the nowhere defined function. Replacing $\mathcal C$ by its complement replaces $I$ by its complement, which does not affect computability. So we may assume $\bot\notin\mathcal C$. Choose $\psi\in\mathcal C$, partial computable.`, R`**Reduction of $K$.** Given $e$, consider the program: on input $x$, first run $\varphi_e(e)$, and if it halts, compute and output $\psi(x)$. Its number $g(e)$ can be computed from $e$ (s-m-n theorem), so $g$ is total computable.`, R`If $e\in K$, then $\varphi_{g(e)}=\psi\in\mathcal C$, so $g(e)\in I$.`, R`If $e\notin K$, the first stage never ends, so $\varphi_{g(e)}=\bot\notin\mathcal C$ and $g(e)\notin I$.`, R`So $e\in K\iff g(e)\in I$. If $I$ were computable, $K$ would be computable. Contradiction.`],
            rubric: [R`Reduces to the case $\bot\notin\mathcal C$`, R`Constructs the program and notes that its index depends computably on $e$`, R`Verifies both cases and concludes with the halting problem`],
          },
        },
      ],
    },

    incomplete: {
      guide: {
        ideas: [
          R`**Robinson arithmetic $Q$** is a weak finitely axiomatized theory that proves every true $\Sigma_1$ sentence and represents every computable function. $\text{PA}$ adds induction.`,
          R`**Diagonal lemma:** if $T\supseteq Q$, for every $\psi(x)$ there is a sentence $\varphi$ with $T\vdash\varphi\leftrightarrow\psi(${q1}\varphi${q2})$.`,
          R`**First incompleteness theorem** (Gödel, Rosser): a consistent, computably axiomatized $T\supseteq Q$ is incomplete. For Gödel's sentence $G\leftrightarrow\neg\text{Prov}(${q1}G${q2})$: $T\nvdash G$ if $T$ is consistent, and $T\nvdash\neg G$ if $T$ is $\Sigma_1$-sound.`,
          R`**Second:** if moreover $T\supseteq\text{PA}$, then $T\nvdash\text{Con}(T)$. **Löb:** if $T\vdash\text{Prov}(${q1}\sigma${q2})\to\sigma$, then $T\vdash\sigma$.`,
          R`**Tarski:** truth in $\N$ is not definable in arithmetic. So $\text{Th}(\N)$ is complete but not computably axiomatizable.`,
        ],
        approach: [
          R`Check the hypotheses: consistent? computably axiomatized? strong enough to contain $Q$ (or interpret it)?`,
          R`Keep **truth** ($\N\models\sigma$) and **provability** ($T\vdash\sigma$) apart.`,
          R`Write $\Box\sigma$ for $\text{Prov}(${q1}\sigma${q2})$ and use: $T\vdash\sigma\Rightarrow T\vdash\Box\sigma$, $\ \Box(\sigma\to\tau)\to(\Box\sigma\to\Box\tau)$, $\ \Box\sigma\to\Box\Box\sigma$.`,
          R`For self-referential sentences, try Löb's theorem.`,
        ],
        ex: {
          q: R`Henkin asked: is a sentence $H$ with $\text{PA}\vdash H\leftrightarrow\text{Prov}(${q1}H${q2})$ provable?`,
          s: [R`In particular $\text{PA}\vdash\text{Prov}(${q1}H${q2})\to H$.`, R`This is the hypothesis of Löb's theorem.`],
          a: R`Yes, $\text{PA}\vdash H$`,
        },
        traps: [
          R`Incompleteness does not apply to every theory: Presburger arithmetic $(\N,+)$ and real closed fields are complete and decidable.`,
          R`$G$ is not "true but unprovable in any system". It is provable in stronger theories.`,
          R`$T+\neg\text{Con}(T)$ is consistent if $T$ is. It proves a false statement about itself.`,
        ],
      },
      qs: [
        (r) => {
          const pr = [2, 3, 5, 7], n = r.int(2, 4), s = Array.from({ length: n }, (_, i) => r.int(0, [4, 3, 2, 1][i])), c = s.reduce((p, x, i) => p * pr[i] ** (x + 1), 1), dec = r.bool();
          if (!dec) return {
            q: R`Code the sequence $\langle a_0,\dots,a_k\rangle$ by $2^{a_0+1}3^{a_1+1}5^{a_2+1}\cdots$. What is the code of $\langle${s.join(",")}\rangle$?`, a: c, v: (() => { let v = 1; s.forEach((x, i) => { for (let j = 0; j <= x; j++) v *= pr[i]; }); return v; })(),
            why: [R`$${s.map((x, i) => `${pr[i]}^{${x + 1}}`).join(R`\cdot`)}=${c}$.`, R`The $+1$ in the exponents makes the length readable: $a_i$ exists iff the $i$-th prime divides the code.`],
          };
          return {
            q: R`The sequence $\langle a_0,\dots,a_k\rangle$ is coded by $2^{a_0+1}3^{a_1+1}5^{a_2+1}\cdots$. The code is $${c}$. Find the length of the sequence and its last entry.`, a: [n, s[n - 1]], labels: [R`\text{length}`, R`\text{last}`], v: (() => { let m = c, l = 0, e = 0; while (m > 1) { e = 0; while (m % pr[l] === 0) { m /= pr[l]; e++; } l++; } return [l, e - 1]; })(),
            hint: R`Factor the number.`,
            why: [R`$${c}=${s.map((x, i) => `${pr[i]}^{${x + 1}}`).join(R`\cdot`)}$ by factoring.`, R`There are $${n}$ primes, so the length is $${n}$. Subtract $1$ from the exponents: $\langle${s.join(",")}\rangle$.`, R`Unique factorization makes the coding injective, and decoding is computable. So syntax becomes arithmetic.`],
          };
        },
        (r) => {
          const d = r.int(2, 12), a = r.int(0, d), b = r.int(0, 2 * d), m = 1 + d, n = 1 + 2 * d; let v = 0; while (v % m !== a || v % n !== b) v++;
          const c = (((a * n * 2 * -1 + a * n * 2 + (() => { let x = a; while (x % n !== b) x += m; return x; })()) % (m * n)) + m * n) % (m * n), k = (c - a) / m;
          return {
            lv: 2, q: R`Gödel's $\beta$-function is $\beta(c,d,i)=$ the remainder of $c$ divided by $1+(i+1)d$. For $d=${d}$, find the smallest $c\ge0$ with $\beta(c,${d},0)=${a}$ and $\beta(c,${d},1)=${b}$.`, a: c, v,
            hint: R`The moduli are $${m}$ and $${n}$. Use the Chinese remainder theorem.`,
            why: [R`We need $c\equiv${a}\pmod{${m}}$ and $c\equiv${b}\pmod{${n}}$. The moduli are coprime, because $2\cdot${m}-${n}=1$.`, R`Among the numbers $${a},\ ${a + m},\ ${a + 2 * m},\dots$ the first with remainder $${b}$ modulo $${n}$ is $c=${a}${k ? `+${k}\\cdot${m}` : ""}${k ? "=" + c : ""}$.`, R`With $\beta$, finite sequences can be coded using only $+$ and $\cdot$. So "there is a proof of $\sigma$" becomes a formula of arithmetic.`],
          };
        },
        (r) => {
          const O = [R`PA proves $\varphi$`, R`PA refutes $\varphi$`, R`In PA, $\varphi$ is equivalent to $\text{Con}(\text{PA})$`, R`In PA, $\varphi$ is equivalent to $\neg\text{Con}(\text{PA})$`];
          const C = r.pick([
            [R`\neg\Box\varphi`, 2, R`This is Gödel's sentence. $\text{PA}\vdash\text{Con}(\text{PA})\to\varphi$ is the formalized first theorem, and $\neg\Box\varphi$ implies that something is unprovable, that is $\text{Con}(\text{PA})$.`],
            [R`\Box\varphi`, 0, R`This is Henkin's sentence. $\text{PA}\vdash\Box\varphi\to\varphi$, so Löb's theorem gives $\text{PA}\vdash\varphi$.`],
            [R`\Box\neg\varphi`, 3, R`If $\Box\bot$ then $\Box\neg\varphi$, so $\varphi$. Conversely $\varphi\to\Box\varphi$, because $\varphi$ is equivalent to $\Box\neg\varphi$ and $\Box\sigma\to\Box\Box\sigma$. With $\Box\neg\varphi$ this gives $\Box\bot$.`],
            [R`\neg\Box\neg\varphi`, 1, R`Then $\neg\varphi\leftrightarrow\Box\neg\varphi$, so $\neg\varphi$ is a Henkin sentence, and Löb's theorem gives $\text{PA}\vdash\neg\varphi$.`],
            [R`\Box\Box\varphi`, 0, R`$\Box\varphi\to\Box\Box\varphi$, so $\text{PA}\vdash\Box\varphi\to\varphi$. Löb's theorem gives $\text{PA}\vdash\varphi$.`],
            [R`\Box\varphi\wedge\text{Con}(\text{PA})`, 1, R`If $\varphi$ holds, then $\varphi\to\text{Con}(\text{PA})$ is provable, so $\Box\varphi$ gives $\Box\,\text{Con}(\text{PA})$. By the formalized second theorem this implies $\neg\text{Con}(\text{PA})$, against $\varphi$. So $\varphi$ is refutable.`],
            [R`\Box\varphi\vee\text{Con}(\text{PA})`, 0, R`$\text{PA}\vdash\Box\varphi\to\varphi$, so Löb's theorem gives $\text{PA}\vdash\varphi$.`],
          ]);
          return {
            lv: 3, q: R`$\Box\sigma$ abbreviates $\text{Prov}_{\text{PA}}(${q1}\sigma${q2})$. The diagonal lemma gives $\varphi$ with $\text{PA}\vdash\varphi\leftrightarrow${C[0]}$. What can you say about $\varphi$?`, mc: O, keep: true, ans: C[1],
            hint: R`Löb: if $\text{PA}\vdash\Box\sigma\to\sigma$, then $\text{PA}\vdash\sigma$.`,
            why: [C[2], [R`Here $\varphi$ is true, and provable.`, R`Here $\varphi$ is false, and refutable.`, R`So $\varphi$ is true but not provable in PA.`, R`So $\varphi$ is false, yet PA cannot refute it, by the second incompleteness theorem.`][C[1]]],
          };
        },
        {
          lv: 2, q: R`Which theories are **decidable** (there is an algorithm that decides which sentences are theorems)?`,
          multi: [[R`$\text{Th}(\N,+)$, Presburger arithmetic`, true], [R`$\text{Th}(\N,+,\cdot)$, true arithmetic`, false], [R`$\text{Th}(\R,+,\cdot,<)$`, true], [R`Peano arithmetic`, false], [R`The set of valid sentences with one binary relation symbol`, false], [R`$\text{Th}(\C,+,\cdot)$`, true]],
          why: [R`Presburger arithmetic, real closed fields and algebraically closed fields of characteristic $0$ are complete and computably axiomatized.`, R`Every consistent theory containing $Q$ is undecidable. That covers PA and true arithmetic.`, R`Church: validity is undecidable, and one binary relation is already enough to code arithmetic (or set theory).`],
        },
        {
          lv: 2, q: R`PA is true in $\N$, hence consistent. Which statements are true?`,
          multi: [[R`$\text{PA}+\neg\text{Con}(\text{PA})$ is consistent`, true], [R`$\text{PA}+\neg\text{Con}(\text{PA})$ proves that PA is inconsistent`, true], [R`Every model of PA satisfies $\text{Con}(\text{PA})$`, false], [R`ZFC proves $\text{Con}(\text{PA})$`, true], [R`$\text{PA}\vdash\text{Con}(\text{PA})\to G$ for Gödel's sentence $G$ of PA`, true]],
          why: [R`By the second theorem PA does not prove $\text{Con}(\text{PA})$, so adding its negation is consistent. The resulting theory has models, in which $\text{Con}(\text{PA})$ fails. They contain a nonstandard "proof" of $0=1$.`, R`ZFC proves that $\N$ is a model of PA.`, R`The last is the first theorem formalized inside PA. It yields the second theorem: if PA proved $\text{Con}(\text{PA})$, it would prove $G$.`],
        },
        {
          lv: 2, q: R`Which statements about Robinson arithmetic $Q$ are true?`,
          multi: [[R`$Q$ proves every true sentence $\exists x\,\theta(x)$ with $\theta$ quantifier-free`, true], [R`$Q\vdash\forall x\,(0+x=x)$`, false], [R`Every consistent theory extending $Q$ in its language is undecidable`, true], [R`$Q$ has finitely many axioms`, true], [R`$Q$ decides every sentence of the form $\forall x\,\theta(x)$ with $\theta$ quantifier-free`, false]],
          hint: R`$Q$ can check computations with numerals, but has no induction.`,
          why: [R`A true existential sentence has a standard witness, and $Q$ verifies the numerical instance.`, R`$Q$ proves $0+\underline n=\underline n$ for each numeral, but $\forall x\,(0+x=x)$ fails in some nonstandard model. It needs induction.`, R`$\forall x\,(0+x=x)$ is also an example for the last: $Q$ neither proves nor refutes it.`],
        },
        {
          lv: 3, q: R`Order the proof of the diagonal lemma for $\psi(x)$ over $T\supseteq Q$.`,
          order: [R`Let $d(n)$ be the code of $\chi(${q1}\chi${q2})$ when $n$ is the code of a formula $\chi(x)$. $d$ is computable, so it is represented in $T$`, R`Let $\delta(x)$ be the formula expressing $\psi(d(x))$`, R`Put $\varphi=\delta(${q1}\delta${q2})$`, R`By definition $d(${q1}\delta${q2})=${q1}\varphi${q2}$, and $T$ proves this`, R`So $T$ proves $\varphi\leftrightarrow\psi(d(${q1}\delta${q2}))\leftrightarrow\psi(${q1}\varphi${q2})$`],
          why: [R`The trick is to apply to its own code a formula that itself speaks about applying formulas to their own codes.`],
        },
        {
          lv: 2, q: R`$T\supseteq Q$ is consistent and computably axiomatized. Order the proof of the first incompleteness theorem.`,
          order: [R`Provability in $T$ is c.e., so it is expressed by a $\Sigma_1$ formula $\text{Prov}(x)$`, R`The diagonal lemma gives $G$ with $T\vdash G\leftrightarrow\neg\text{Prov}(${q1}G${q2})$`, R`If $T\vdash G$, then $\text{Prov}(${q1}G${q2})$ is a true $\Sigma_1$ sentence, so $T$ proves it, hence $T\vdash\neg G$. Contradiction`, R`So $T\nvdash G$, which means that $\text{Prov}(${q1}G${q2})$ is false in $\N$`, R`If $T$ is $\Sigma_1$-sound, it does not prove the false $\text{Prov}(${q1}G${q2})$, so $T\nvdash\neg G$`],
          why: [R`Unprovability of $G$ needs only consistency. Unprovability of $\neg G$ uses $\Sigma_1$-soundness, which Rosser's modified sentence avoids.`],
        },
        {
          lv: 2, q: R`Prove Tarski's theorem: there is no formula $\tau(x)$ of arithmetic with $\N\models\tau(${q1}\sigma${q2})\iff\N\models\sigma$ for all sentences $\sigma$. Deduce that $\text{Th}(\N,+,\cdot)$ is not computably axiomatizable.`,
          proof: {
            model: [R`Suppose $\tau$ exists. Apply the diagonal lemma (over $Q$) to $\neg\tau(x)$: there is a sentence $\lambda$ with $Q\vdash\lambda\leftrightarrow\neg\tau(${q1}\lambda${q2})$.`, R`$\N\models Q$, so $\N\models\lambda$ iff $\N\not\models\tau(${q1}\lambda${q2})$.`, R`By the assumed property $\N\models\tau(${q1}\lambda${q2})$ iff $\N\models\lambda$. So $\N\models\lambda$ iff $\N\not\models\lambda$, a contradiction.`, R`**Deduction.** Suppose a computable set $A$ of axioms has exactly $\text{Th}(\N)$ as its set of consequences. Then "$\sigma$ has a proof from $A$" is c.e., so it is expressed in $\N$ by a $\Sigma_1$ formula $\tau(x)$.`, R`This $\tau$ would define truth in $\N$, contradicting the first part.`],
            rubric: [R`Applies the diagonal lemma to $\neg\tau$`, R`Uses $\N\models Q$ to turn provability into truth`, R`Notes that c.e. sets are definable in $\N$ for the deduction`],
          },
        },
        {
          lv: 3, q: R`$T\supseteq\text{PA}$ is computably axiomatized. Write $\Box\sigma$ for $\text{Prov}(${q1}\sigma${q2})$ and assume: (D1) $T\vdash\sigma$ implies $T\vdash\Box\sigma$. (D2) $T\vdash\Box(\sigma\to\tau)\to(\Box\sigma\to\Box\tau)$. (D3) $T\vdash\Box\sigma\to\Box\Box\sigma$. Prove: if $T\vdash\neg\Box\bot$, then $T$ is inconsistent.`,
          proof: {
            model: [R`By the diagonal lemma take $G$ with $T\vdash G\leftrightarrow\neg\Box G$. In particular $T\vdash G\to(\Box G\to\bot)$.`, R`By (D1) $T\vdash\Box\big(G\to(\Box G\to\bot)\big)$. Two applications of (D2) give $T\vdash\Box G\to(\Box\Box G\to\Box\bot)$.`, R`By (D3) $T\vdash\Box G\to\Box\Box G$. Together $T\vdash\Box G\to\Box\bot$, that is $T\vdash\neg\Box\bot\to\neg\Box G$.`, R`Suppose $T\vdash\neg\Box\bot$. Then $T\vdash\neg\Box G$, and so $T\vdash G$.`, R`By (D1) $T\vdash\Box G$. With $T\vdash\neg\Box G$ this shows that $T$ is inconsistent.`],
            rubric: [R`Takes the Gödel sentence from the diagonal lemma`, R`Derives $\Box G\to\Box\bot$ inside $T$ with (D1) to (D3), naming where each is used`, R`Finishes by applying (D1) to $G$`],
          },
        },
      ],
    },

    ordinals: {
      guide: {
        ideas: [
          R`An **ordinal** is a transitive set well-ordered by $\in$. $\alpha<\beta$ means $\alpha\in\beta$, and $\alpha=\{\beta:\beta<\alpha\}$. Every well-ordered set is isomorphic to a unique ordinal, by a unique isomorphism.`,
          R`**Transfinite induction:** if $A(\beta)$ for all $\beta<\alpha$ implies $A(\alpha)$, then $A$ holds for all ordinals. Definitions by transfinite recursion use Replacement.`,
          R`**Arithmetic:** $\alpha+\beta$: a copy of $\alpha$ followed by $\beta$. $\alpha\cdot\beta$: $\beta$ copies of $\alpha$. $\alpha^\beta$ by recursion. All three are continuous in the **right** argument: $\alpha\cdot\lambda=\sup_{\beta<\lambda}\alpha\cdot\beta$ for limits $\lambda$.`,
          R`**Cantor normal form:** each $\alpha>0$ is uniquely $\omega^{\beta_1}n_1+\dots+\omega^{\beta_k}n_k$ with $\beta_1>\dots>\beta_k$ and integers $n_i\ge1$.`,
          R`**Cumulative hierarchy:** $V_0=\varnothing$, $V_{\alpha+1}=\mathcal P(V_\alpha)$, unions at limits. By Foundation every set is in some $V_\alpha$. Its rank is $\sup\{\text{rank}(y)+1:y\in x\}$.`,
        ],
        approach: [
          R`Addition: a term $\omega^\beta n$ is absorbed by any larger power of $\omega$ standing to its **right**.`,
          R`Multiplication: distribute over the **right** factor only. $(\omega^{\beta}n+\dots)\cdot\omega=\omega^{\beta+1}$.`,
          R`To prove statements for all ordinals, treat $0$, successors and limits.`,
          R`To build large ordinals without choice, collect order types with Replacement (Hartogs).`,
        ],
        ex: {
          q: R`Compute $(\omega\cdot2+3)+(\omega+5)$ and $(\omega+1)\cdot\omega$.`,
          s: [R`$3+\omega=\omega$, so the sum is $\omega\cdot2+\omega+5=\omega\cdot3+5$.`, R`$(\omega+1)\cdot n=\omega\cdot n+1$ for $n\ge1$, and the supremum over $n$ is $\omega\cdot\omega$.`],
          a: R`$\omega\cdot3+5$ and $\omega^2$`,
        },
        traps: [
          R`$1+\omega=\omega\ne\omega+1$, and $2\cdot\omega=\omega\ne\omega\cdot2$.`,
          R`$(\alpha+\beta)\gamma\ne\alpha\gamma+\beta\gamma$ in general. Only left distributivity holds: $\alpha(\beta+\gamma)=\alpha\beta+\alpha\gamma$.`,
          R`Ordinal power is not cardinal power: $2^\omega=\omega$ is countable.`,
        ],
        fig: fig.draw(330, 90, (() => { const bl = (x0, w, y, c) => Array.from({ length: 16 }, (_, i) => P.line(x0 + w * (1 - 0.8 ** i), y - 14 * 0.86 ** i, x0 + w * (1 - 0.8 ** i), y + 14 * 0.86 ** i, { c, w: 1.6 })); return [...bl(20, 90, 28, 1), ...bl(115, 90, 28, 2), P.text(62, 60, "ω", { c: 1 }), P.text(157, 60, "ω", { c: 2 }), P.text(250, 28, "ω + ω = ω·2"), P.line(212, 14, 212, 42, { c: 3, w: 1.6 }), P.text(212, 60, "ω·2", { c: 3, size: 12 })]; })(), "Two copies of omega one after the other, then a point"),
        figcap: R`$\omega\cdot2$ is two copies of $\omega$ in a row. The first bar after them is the element $\omega\cdot2$ of $\omega\cdot2+1$.`,
      },
      qs: [
        (r) => {
          const a = [r.int(0, 6), r.int(0, 5), r.int(0, 4)], b = [r.int(0, 6), r.int(0, 5), r.int(0, 2)]; if (!a[1] && !a[2]) a[1] = r.int(1, 5); if (!b[1] && !b[2]) b[1] = r.int(1, 4);
          const d = b[2] ? 2 : 1, s = a.map((x, k) => (k > d ? x : k === d ? x + b[k] : b[k])), v = absorb([...terms(a), ...terms(b)]);
          return {
            q: R`Write $${br(a)}+${br(b)}$ as $\omega^2\cdot a+\omega\cdot b+c$.`, a: [s[2], s[1], s[0]], labels: ["a", "b", "c"], v: [v[2], v[1], v[0]],
            hint: R`Smaller powers of $\omega$ are absorbed by a larger power to their right.`,
            why: [R`The second summand begins with $${d === 2 ? R`\omega^2` : R`\omega`}$. Everything smaller at the end of the first summand is absorbed.`, R`${a[d] ? R`The terms with $${d === 2 ? R`\omega^2` : R`\omega`}$ add: $${a[d]}+${b[d]}=${a[d] + b[d]}$.` : R`The first summand has no term with $${d === 2 ? R`\omega^2` : R`\omega`}$ to combine with.`} The rest of the second summand is kept.`, R`The sum is $${om(s)}$.`],
          };
        },
        (r) => {
          const a = [r.int(0, 6), r.int(1, 5)], b = [r.int(0, 5), r.int(0, 4)]; if (!b[1] && b[0] < 2) b[1] = r.int(1, 4);
          const s = [b[0] ? a[0] : 0, a[1] * b[0], b[1]], v = times(a, b);
          return {
            lv: 2, q: R`Write $${br(a)}\cdot${br(b)}$ as $\omega^2\cdot a+\omega\cdot b+c$.`, a: [s[2], s[1], s[0]], labels: ["a", "b", "c"], v: [v[2], v[1], v[0]],
            hint: R`Distribute over the right factor. What are $${br(a)}\cdot\omega$ and $${br(a)}\cdot n$?`,
            why: [...(b[1] ? [R`$${br(a)}\cdot\omega=\omega^2$, so the part $${om([0, b[1]])}$ of the right factor gives $${om([0, 0, b[1]])}$.`] : []), b[0] ? (b[0] === 1 ? R`The part $1$ of the right factor gives $${om(a)}$.` : R`$${br(a)}\cdot${b[0]}$: $${b[0]}$ copies in a row. ${a[0] ? R`The finite parts $${a[0]}$ are absorbed, except the last` : R`They just add up`}: $${om([a[0], a[1] * b[0]])}$.`) : R`The right factor has no finite part, so nothing is added.`, R`The product is $${om(s)}$.`],
          };
        },
        (r) => {
          const t = r.bool(), n = r.int(2, 5), a = r.int(1, 5), b = r.int(0, 5), p = r.int(1, 5), k = r.int(1, 6);
          if (t) return {
            lv: 3, q: R`Ordinal exponentiation: $${n}^{${om([b, a])}}=\omega^x\cdot y$ with a finite $y$. Find $x$ and $y$.`, a: [a, n ** b], labels: ["x", "y"], v: (() => { let y = 1; for (let i = 0; i < b; i++) y *= n; return [a, y]; })(),
            hint: R`What is $${n}^\omega=\sup_k${n}^k$?`,
            why: [R`$${n}^\omega=\sup_k${n}^k=\omega$.`, R`${a > 1 ? R`$${n}^{\omega\cdot${a}}=\left(${n}^\omega\right)^{${a}}=${om([...Array(a).fill(0), 1])}$ by $\alpha^{\beta\gamma}=(\alpha^\beta)^\gamma$.` : R`So the infinite part of the exponent contributes $\omega$, and $x=1$.`}`, b ? R`$\alpha^{\beta+\gamma}=\alpha^\beta\alpha^\gamma$ adds the factor $${n}^{${b}}=${n ** b}$ on the right.` : R`There is no finite part in the exponent, so $y=1$.`],
          };
          const A2 = [k, p], s = [k, p * k, p], v = times(A2, A2);
          return {
            lv: 3, q: R`Write $(${om(A2)})^2$ as $\omega^2\cdot a+\omega\cdot b+c$.`, a: [s[2], s[1], s[0]], labels: ["a", "b", "c"], v: [v[2], v[1], v[0]],
            hint: R`$\alpha^2=\alpha\cdot\alpha$. Distribute over the right factor only.`,
            why: [R`$\alpha\cdot\alpha=\alpha\cdot${om([0, p])}+\alpha\cdot${k}$ with $\alpha=${om(A2)}$.`, R`$\alpha\cdot\omega=\omega^2$, so the first part is $${om([0, 0, p])}$. The second is $${om([k, p * k])}$.`, R`The sum is $${om(s)}$. The binomial formula from algebra does not hold here.`],
          };
        },
        (r) => {
          const s = gen(r, r.int(2, 4)), n = rank(s), dp = (() => { let m = 0, d = 0; for (const c of stex(s).replace(/\\\{/g, "{").replace(/\\\}/g, "}").replace(/\\varnothing/g, "{}")) { if (c === "{") { d++; m = Math.max(m, d); } else if (c === "}") d--; } return m - 1; })();
          return {
            q: R`What is the rank of the set $${stex(s)}$?`, a: n, v: dp,
            hint: R`$\text{rank}(\varnothing)=0$, and $\text{rank}(x)$ is the smallest ordinal greater than the ranks of all elements.`,
            why: [s.length > 1 ? R`The elements $${s.map(stex).join(R`$ and $`)}$ have ranks $${s.map(rank).join(R`$ and $`)}$.` : R`The only element $${stex(s[0])}$ has rank $${rank(s[0])}$.`, R`The rank is one more than the largest of these: $${n}$.`, R`So the set belongs to $V_{${n + 1}}$ but not to $V_{${n}}$.`],
          };
        },
        {
          lv: 2, q: R`Which equations between ordinals are true?`,
          multi: [[R`$1+\omega=\omega$`, true], [R`$2\cdot\omega=\omega\cdot2$`, false], [R`$(\omega+1)\cdot2=\omega\cdot2+1$`, true], [R`$(\omega+1)\cdot2=\omega\cdot2+2$`, false], [R`$2^\omega=\omega$`, true], [R`$\omega+\omega^2=\omega^2$`, true]],
          why: [R`$2\cdot\omega$ is $\omega$ many pairs, which is $\omega$. $\omega\cdot2=\omega+\omega$ is larger.`, R`$(\omega+1)\cdot2=\omega+(1+\omega)+1=\omega+\omega+1$.`, R`$2^\omega=\sup2^n=\omega$, and $\omega+\omega^2=\omega(1+\omega)=\omega^2$.`],
        },
        {
          lv: 3, q: R`Which statements are true in ZFC?`,
          multi: [[R`$V_\omega$ satisfies every axiom of ZFC except Infinity`, true], [R`$V_{\omega+\omega}$ satisfies the Replacement axioms`, false], [R`$V_{\omega+\omega}$ satisfies Power set and Choice`, true], [R`There is a set containing all ordinals`, false], [R`If $\kappa$ is strongly inaccessible, $V_\kappa$ is a model of ZFC`, true]],
          hint: R`Consider the map $n\mapsto\omega+n$ on $\omega$.`,
          why: [R`$V_\omega$ consists of the hereditarily finite sets, and all axioms except Infinity hold there.`, R`$n\mapsto\omega+n$ is definable in $V_{\omega+\omega}$ with domain $\omega$, but its range is unbounded, so it is not an element. Power sets and choice functions only raise the rank by finite amounts.`, R`If all ordinals formed a set, its union plus $1$ would be a larger ordinal (Burali-Forti).`],
        },
        {
          q: R`**Claim:** ZFC is inconsistent. Which step fails?`,
          mc: [R`For every set $A$, $r_A=\{x\in A:x\notin x\}$ is a set by Separation`, R`If $r_A\in A$, then $r_A\in r_A\iff r_A\notin r_A$, a contradiction`, R`So $r_A\notin A$ for every set $A$`, R`Now let $A$ be the set of all sets. Then $r_A\in A$, a contradiction`], keep: true, ans: 3,
          why: [R`The first three steps are correct. They prove that no set contains every set.`, R`So the $A$ of the last step does not exist. Separation forms subsets of a **given** set. Unrestricted comprehension $\{x:x\notin x\}$ would be needed for Russell's paradox.`],
        },
        {
          lv: 3, q: R`$(W,<)$ is a well-ordered set. Order the proof that it is isomorphic to an ordinal.`,
          order: [R`Call $x\in W$ good if $W_{<x}=\{y:y<x\}$ is isomorphic to an ordinal. This ordinal is unique, call it $F(x)$`, R`The good elements form an initial segment $D$ of $W$, and by Replacement $\alpha=\{F(x):x\in D\}$ is a set`, R`$\alpha$ is a transitive set of ordinals, so it is an ordinal, and $F:D\to\alpha$ is an isomorphism`, R`If $D\ne W$, let $x$ be the least element of $W\setminus D$. Then $W_{<x}=D\cong\alpha$, so $x$ is good. Contradiction`, R`So $D=W$ and $F:W\cong\alpha$`],
          why: [R`Replacement is essential: in Zermelo's theory without it, $\omega+\omega$ cannot be shown to exist.`],
        },
        {
          lv: 2, q: R`Let $\alpha+\beta$ be the order type of $\alpha$ followed by $\beta$. Prove: (a) if $\beta<\gamma$, then $\alpha+\beta<\alpha+\gamma$, so left cancellation holds. (b) If $\alpha\le\delta$, there is exactly one $\beta$ with $\alpha+\beta=\delta$. (c) Right cancellation fails.`,
          proof: {
            model: [R`**(a)** $\beta$ is a proper initial segment of $\gamma$, so $\alpha$ followed by $\beta$ is a proper initial segment of $\alpha$ followed by $\gamma$. A proper initial segment of an ordinal is a smaller ordinal, and a well-order is not isomorphic to a proper initial segment of itself. So $\alpha+\beta<\alpha+\gamma$.`, R`If $\alpha+\beta=\alpha+\gamma$, neither $\beta<\gamma$ nor $\gamma<\beta$ is possible. Ordinals are comparable, so $\beta=\gamma$.`, R`**(b)** The set $\delta\setminus\alpha=\{\xi:\alpha\le\xi<\delta\}$ is well-ordered. Let $\beta$ be its order type.`, R`As $\alpha$ is an initial segment of $\delta$, $\delta$ is $\alpha$ followed by $\delta\setminus\alpha$. So $\delta=\alpha+\beta$. Uniqueness is left cancellation.`, R`**(c)** $0+\omega=\omega=1+\omega$, but $0\ne1$. (Shifting by one is an isomorphism of $1$ followed by $\omega$ with $\omega$.)`],
            rubric: [R`Uses proper initial segments for strict monotonicity`, R`Uses comparability of ordinals for cancellation`, R`Constructs $\beta$ as the order type of $\delta\setminus\alpha$`, R`Gives a concrete counterexample in (c)`],
          },
        },
        {
          lv: 3, q: R`Prove Hartogs' theorem **without the axiom of choice**: for every set $X$ there is an ordinal $\alpha$ with no injection $\alpha\to X$.`,
          proof: {
            model: [R`Let $S$ be the set of all pairs $(Y,\prec)$ with $Y\subseteq X$ and $\prec$ a well-order of $Y$. It is a set, as a definable subset of $\mathcal P(X)\times\mathcal P(X\times X)$ (Power set and Separation).`, R`Each element of $S$ is isomorphic to a unique ordinal. By Replacement the order types form a set $H$ of ordinals.`, R`**$H=\{\beta:\beta\text{ injects into }X\}$.** If $g:\beta\to X$ is injective, carry the order of $\beta$ over to $g(\beta)$: this is an element of $S$ with order type $\beta$. Conversely an order type in $H$ has an isomorphism onto a subset of $X$.`, R`**$H$ is an ordinal.** If $\gamma<\beta\in H$, restrict the injection of $\beta$ to $\gamma$. So $\gamma\in H$ and $H$ is transitive. A transitive set of ordinals is an ordinal $\alpha$.`, R`If $\alpha$ injected into $X$, then $\alpha\in H=\alpha$, which is impossible for an ordinal. So $\alpha$ has the required property.`],
            rubric: [R`Shows that the well-orderings of subsets of $X$ form a set`, R`Uses Replacement to collect the order types`, R`Shows that the collection is an ordinal`, R`Concludes from $\alpha\notin\alpha$, with no choice anywhere`],
          },
        },
      ],
    },

    cardinals: {
      guide: {
        ideas: [
          R`**Schröder-Bernstein** (no choice needed): injections $A\to B$ and $B\to A$ give a bijection. **Cantor:** $|A|<|\mathcal P(A)|$.`,
          R`For infinite cardinals (with AC) $\kappa+\lambda=\kappa\cdot\lambda=\max(\kappa,\lambda)$. A union of at most $\kappa$ sets of size at most $\kappa$ has size at most $\kappa$.`,
          R`**Cofinality:** $\text{cf}(\kappa)$ is the least length of an unbounded sequence in $\kappa$. $\kappa$ is **regular** if $\text{cf}(\kappa)=\kappa$. Successor cardinals are regular (AC), and $\text{cf}(\aleph_\lambda)=\text{cf}(\lambda)$ for limit $\lambda$.`,
          R`**König:** $\kappa_i<\lambda_i$ for all $i$ implies $\sum\kappa_i<\prod\lambda_i$. So $\text{cf}(2^\kappa)>\kappa$ and $\kappa^{\text{cf}(\kappa)}>\kappa$.`,
          R`Over ZF these are equivalent: the axiom of choice, Zorn's lemma, the well-ordering theorem. **CH** ($2^{\aleph_0}=\aleph_1$) is independent of ZFC. **GCH:** $2^{\kappa}=\kappa^+$ for all infinite $\kappa$.`,
        ],
        approach: [
          R`To find a cardinality, give injections both ways.`,
          R`For functions and sets described by countable data, the bound is $(2^{\aleph_0})^{\aleph_0}=2^{\aleph_0}$.`,
          R`For powers: $\kappa^\lambda=2^\lambda$ if $2\le\kappa\le2^\lambda$ and $\lambda$ is infinite. Otherwise look at the cofinality.`,
          R`With Zorn's lemma: define the partial order, bound every chain, then show that a maximal element does the job.`,
        ],
        ex: {
          q: R`How many continuous functions $\R\to\R$ are there?`,
          s: [R`Constants give at least $2^{\aleph_0}$.`, R`A continuous function is determined by its values on $\Q$, so there are at most $(2^{\aleph_0})^{\aleph_0}=2^{\aleph_0\cdot\aleph_0}=2^{\aleph_0}$.`],
          a: R`$2^{\aleph_0}$, while there are $2^{2^{\aleph_0}}$ functions in all`,
        },
        traps: [
          R`"A countable union of countable sets is countable" uses a weak form of choice.`,
          R`Cardinal and ordinal powers differ: $2^{\aleph_0}$ is uncountable, the ordinal $2^\omega$ is $\omega$.`,
          R`$2^{\aleph_0}$ can be $\aleph_2$ or $\aleph_{17}$, but never $\aleph_\omega$, by König's theorem.`,
        ],
        fig: fig.draw(230, 170, (() => { const X = (i) => 30 + i * 36, Y = (j) => 146 - j * 32, o = [], s = []; for (let d = 0; d < 5; d++) for (let i = 0; i <= d; i++) if (i < 5 && d - i < 5) s.push([i, d - i]); s.forEach((p, k) => { if (k) o.push(P.line(X(s[k - 1][0]), Y(s[k - 1][1]), X(p[0]), Y(p[1]), { c: 1, w: 1.4 })); }); return [...o, ...s.map((p, k) => P.dot(X(p[0]), Y(p[1]), "", { c: 2, r: 3.4 })), P.text(X(5), Y(0), "…"), P.text(X(0), Y(4) - 14, "⋮")]; })(), "Counting the pairs of natural numbers diagonal by diagonal"),
        figcap: R`Counting $\N\times\N$ by diagonals: $\aleph_0\cdot\aleph_0=\aleph_0$.`,
      },
      qs: [
        (r) => {
          const t = r.int(0, 2), n = r.int(1, 9), m = r.int(0, 8), k = r.int(1, 9);
          if (t === 0) { const a = m < n ? n : m + 1; return {
            lv: 2, q: R`Assume GCH. Then $\aleph_{${n}}^{\aleph_{${m}}}=\aleph_x$. Find $x$.`, a, v: (() => { let c = m + 1; for (let i = 0; i <= n; i++) c = Math.max(c, i); return c; })(),
            hint: m < n ? R`$\aleph_{${n}}$ is regular and $\aleph_{${m}}$ is smaller, so every function $\omega_{${m}}\to\omega_{${n}}$ is bounded.` : R`Compare with $2^{\aleph_{${m}}}$.`,
            why: m < n ? [R`Since $\aleph_{${m}}<\text{cf}(\aleph_{${n}})=\aleph_{${n}}$, every function $\omega_{${m}}\to\omega_{${n}}$ has its range inside some $\beta<\omega_{${n}}$.`, R`For each $\beta$ there are at most $\aleph_{${n - 1}}^{\aleph_{${m}}}\le2^{\aleph_{${n - 1}}}=\aleph_{${n}}$ such functions.`, R`So there are at most $\aleph_{${n}}\cdot\aleph_{${n}}=\aleph_{${n}}$ functions.`] : [R`$2^{\aleph_{${m}}}\le\aleph_{${n}}^{\aleph_{${m}}}\le\left(2^{\aleph_{${m}}}\right)^{\aleph_{${m}}}=2^{\aleph_{${m}}}$, because $\aleph_{${n}}\le2^{\aleph_{${m}}}$.`, R`By GCH $2^{\aleph_{${m}}}=\aleph_{${m + 1}}$.`],
          }; }
          if (t === 1) return {
            lv: 3, q: R`Suppose $2^{\aleph_0}=\aleph_{${k}}$. Then $\aleph_{${n}}^{\aleph_0}=\aleph_x$. Find $x$.`, a: Math.max(k, n), v: (() => { let c = k; for (let i = 1; i <= n; i++) c = Math.max(c, i); return c; })(),
            hint: R`Hausdorff: $\aleph_{i+1}^{\aleph_0}=\aleph_i^{\aleph_0}\cdot\aleph_{i+1}$.`,
            why: [R`Hausdorff's formula holds because a function $\omega\to\omega_{i+1}$ is bounded.`, R`Starting from $\aleph_0^{\aleph_0}=2^{\aleph_0}=\aleph_{${k}}$, induction gives $\aleph_{${n}}^{\aleph_0}=2^{\aleph_0}\cdot\aleph_{${n}}$.`, R`That is the larger of $\aleph_{${k}}$ and $\aleph_{${n}}$, so $x=${Math.max(k, n)}$.`],
          };
          return {
            q: R`$A$ has cardinality $\aleph_{${n}}$ and $B$ has cardinality $\aleph_{${m}}$. The set of all finite sequences with entries in $(A\times B)\cup B$ has cardinality $\aleph_x$. Find $x$.`, a: Math.max(n, m), v: [n, m].sort((a, b) => b - a)[0],
            why: [R`$|A\times B|=\aleph_{${n}}\cdot\aleph_{${m}}=\aleph_{${Math.max(n, m)}}$, and adding $B$ does not increase it.`, R`For infinite $\kappa$: $\kappa^j=\kappa$ for each $j\ge1$, and the union over $j$ has size $\aleph_0\cdot\kappa=\kappa$.`, R`So the answer is $x=\max(${n},${m})=${Math.max(n, m)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(0, 9), C = r.pick([
            [R`\aleph_{\omega_{${a}}}`, a, R`$\text{cf}(\aleph_\lambda)=\text{cf}(\lambda)$ for limit $\lambda$, and $\omega_{${a}}$ is regular.`],
            [R`\aleph_{\omega_{${a}}+\omega}`, 0, R`$\aleph_{\omega_{${a}}+n}$, $n<\omega$, is an unbounded sequence of length $\omega$.`],
            [R`\aleph_{${a}}`, a, R`Successor cardinals are regular: $\aleph_{${a}}$ is not a union of fewer than $\aleph_{${a}}$ sets of size at most $\aleph_{${a - 1}}$.`],
            [R`\omega_{${a}}\cdot\omega_{${b}}`, b, R`The products $\omega_{${a}}\cdot\beta$ with $\beta<\omega_{${b}}$ are unbounded, so the cofinality is that of the right factor, $\omega_{${b}}$.`],
            [R`\omega_{${a}}+\omega_{${b}}`, b, R`The ordinals $\omega_{${a}}+\beta$ with $\beta<\omega_{${b}}$ are unbounded. Only the last summand counts.`],
            [R`\omega_{${a}}\cdot\omega`, 0, R`The sequence $\omega_{${a}}\cdot n$, $n<\omega$, is unbounded.`],
          ]);
          return {
            lv: 2, q: R`Find $x$ with $\text{cf}(${C[0]})=\omega_x$. (${C[0].startsWith(R`\omega`) ? "Ordinal operations" : "Assume AC"}.)`, a: C[1],
            hint: R`Look for the shortest increasing sequence that is unbounded.`,
            why: [C[2], R`Regular cardinals are their own cofinality, so no shorter sequence works. Hence $x=${C[1]}$.`],
          };
        },
        {
          lv: 2, q: R`Which sets have cardinality exactly $2^{\aleph_0}$?`,
          multi: [[R`The open subsets of $\R$`, true], [R`The bijections $\N\to\N$`, true], [R`The Borel subsets of $\R$`, true], [R`The Lebesgue measurable subsets of $\R$`, false], [R`The countable subsets of $\R$`, true], [R`All functions $\R\to\R$`, false]],
          why: [R`An open set is determined by the rational intervals inside it: at most $2^{\aleph_0}$. Borel sets are built in $\omega_1$ stages, each adding at most $2^{\aleph_0}$ sets.`, R`Countable subsets are ranges of sequences: $(2^{\aleph_0})^{\aleph_0}=2^{\aleph_0}$. Bijections of $\N$: swap or fix each pair $\{2n,2n+1\}$ to get $2^{\aleph_0}$ of them.`, R`All subsets of the Cantor set are measurable, which gives $2^{2^{\aleph_0}}$ sets. Functions $\R\to\R$ are equally many.`],
        },
        {
          lv: 2, q: R`Assuming ZFC is consistent, which values of $2^{\aleph_0}$ are consistent with ZFC?`,
          multi: [[R`$\aleph_1$`, true], [R`$\aleph_2$`, true], [R`$\aleph_\omega$`, false], [R`$\aleph_{\omega+1}$`, true], [R`$\aleph_{\omega_1}$`, true], [R`$\aleph_0$`, false]],
          hint: R`König: $\text{cf}(2^{\aleph_0})>\aleph_0$.`,
          why: [R`$\aleph_0$ is excluded by Cantor, and $\aleph_\omega$ by König, since $\text{cf}(\aleph_\omega)=\aleph_0$.`, R`The others have uncountable cofinality. $\aleph_1$ holds in Gödel's $L$, and Cohen forcing over it realizes the rest (Solovay).`],
        },
        {
          lv: 2, q: R`Which statements are equivalent to the axiom of choice over ZF?`,
          multi: [[R`Every set can be well-ordered`, true], [R`Every vector space has a basis`, true], [R`Any two sets $A,B$ satisfy $|A|\le|B|$ or $|B|\le|A|$`, true], [R`Every filter is contained in an ultrafilter`, false], [R`A countable product of nonempty sets is nonempty`, false]],
          hint: R`Two of them are known to be strictly weaker.`,
          why: [R`Comparability gives well-orders through Hartogs: an ordinal that does not inject into $A$ must receive an injection from $A$. That bases imply AC is a theorem of Blass.`, R`The ultrafilter lemma and countable choice are consequences of AC, but each is strictly weaker.`],
        },
        {
          lv: 2, q: R`Sets $A_0,A_1,\dots$ are countable. The proof that $\bigcup A_n$ is countable goes as follows. Which step uses the axiom of choice?`,
          mc: [R`For each $n$ there is at least one surjection $\N\to A_n$ (assume $A_n\ne\varnothing$)`, R`Let $g_n:\N\to A_n$ be such a surjection, for all $n$ at once`, R`Define $h:\N\times\N\to\bigcup A_n$ by $h(n,k)=g_n(k)$, which is surjective`, R`Compose with a bijection $\N\to\N\times\N$`], keep: true, ans: 1,
          why: [R`Each $A_n$ has many surjections. Picking one for every $n$ simultaneously is an application of countable choice.`, R`The first step is the definition of countable, and the later ones are explicit constructions.`, R`Without choice it can fail: it is consistent with ZF that $\R$ is a countable union of countable sets.`],
        },
        {
          lv: 2, q: R`$f:A\to B$ and $g:B\to A$ are injective. Order the proof that there is a bijection $h:A\to B$.`,
          order: [R`Let $C_0=A\setminus g(B)$, $C_{n+1}=g(f(C_n))$ and $C=\bigcup_nC_n$`, R`If $x\notin C$, then $x\notin C_0$, so $x\in g(B)$. So we can define $h=f$ on $C$ and $h=g^{-1}$ on $A\setminus C$`, R`Injective: if $f(x)=g^{-1}(y)$ with $x\in C$, then $y=g(f(x))\in C$, so the two parts do not collide`, R`It remains to show surjectivity. Let $b\in B$. If $g(b)\notin C$, then $h(g(b))=b$`, R`If $g(b)\in C$, then $g(b)\in C_{n+1}$ for some $n$, so $b\in f(C_n)\subseteq h(C)$`],
          why: [R`$C$ is the smallest set containing the points without a $g$-preimage and closed under $g\circ f$. No choice is used.`],
        },
        {
          lv: 3, q: R`Order the proof that $\kappa\cdot\kappa=\kappa$ for every infinite cardinal $\kappa$.`,
          order: [R`Assume $\mu\cdot\mu=\mu$ for all infinite $\mu<\kappa$. Well-order $\kappa\times\kappa$ by the maximum of the coordinates, then by the first, then by the second`, R`In this order all predecessors of $(\alpha,\beta)$ lie in $\delta\times\delta$ with $\delta=\max(\alpha,\beta)+1<\kappa$`, R`By the induction hypothesis $|\delta\times\delta|<\kappa$. So every proper initial segment of this order has size less than $\kappa$`, R`Hence its order type is at most $\kappa$, and $\kappa\cdot\kappa\le\kappa$. The other inequality is clear`],
          why: [R`The lexicographic order alone would not work: its initial segments can have size $\kappa$. Sorting first by the maximum keeps them small.`],
        },
        {
          lv: 2, q: R`Use Zorn's lemma to prove that every vector space $V$ has a basis, and that every linearly independent set extends to one.`,
          proof: {
            model: [R`Let $I\subseteq V$ be linearly independent ($I=\varnothing$ is allowed, which gives the first claim). Let $\mathcal S$ be the set of linearly independent $S$ with $I\subseteq S\subseteq V$, ordered by inclusion. $I\in\mathcal S$, so $\mathcal S\ne\varnothing$.`, R`**Chains.** Let $\mathcal C\subseteq\mathcal S$ be a nonempty chain and $U=\bigcup\mathcal C$. A linear relation in $U$ involves finitely many vectors $v_1,\dots,v_n$ with $v_i\in S_i\in\mathcal C$. The largest of $S_1,\dots,S_n$ contains all of them and is independent, so the relation is trivial.`, R`So $U\in\mathcal S$ is an upper bound of $\mathcal C$. By Zorn there is a maximal $B\in\mathcal S$.`, R`**$B$ spans.** Suppose $v\in V\setminus\spn B$. If $cv+\sum c_ib_i=0$ with $b_i\in B$ distinct, then $c=0$, since otherwise $v\in\spn B$. Then all $c_i=0$ by independence. So $B\cup\{v\}$ is independent and strictly larger, contradicting maximality.`, R`So $B$ is a basis containing $I$.`],
            rubric: [R`Sets up the partial order and notes that it is not empty`, R`Shows that the union of a chain is independent, using that relations are finite`, R`Shows that a maximal element spans`],
          },
        },
        {
          lv: 3, q: R`Prove König's theorem (with AC): if $\kappa_i<\lambda_i$ are cardinals for $i\in I$, then $\sum_{i\in I}\kappa_i<\prod_{i\in I}\lambda_i$. Deduce $\text{cf}(2^\kappa)>\kappa$ for infinite $\kappa$.`,
          proof: {
            model: [R`Let $S=\bigsqcup_i\kappa_i$ and $\Pi=\prod_i\lambda_i$. Cardinals are comparable and $\Pi\ne\varnothing$ by AC (each $\lambda_i>0$). If $|\Pi|\le|S|$, there would be a surjection from $S$ onto $\Pi$, when $S\ne\varnothing$. We show that no map $g:S\to\Pi$ is surjective. This also covers $S=\varnothing$, so $|S|<|\Pi|$.`, R`For each $i$ consider $D_i=\{g(x)(i):x\in\kappa_i\}\subseteq\lambda_i$, the $i$-th coordinates of the images of the $i$-th summand. $|D_i|\le\kappa_i<\lambda_i$, so $\lambda_i\setminus D_i\ne\varnothing$.`, R`Let $h(i)$ be the least element of $\lambda_i\setminus D_i$. This gives $h\in\Pi$. If $h=g(x)$ with $x$ in the $i$-th summand, then $h(i)=g(x)(i)\in D_i$, a contradiction. So $h$ is not in the range of $g$.`, R`**Deduction.** Suppose $\text{cf}(2^\kappa)\le\kappa$. Then $2^\kappa$ is a union of $\kappa$ sets of sizes $\kappa_i<2^\kappa$, $i<\kappa$. So $2^\kappa\le\sum_{i<\kappa}\kappa_i$.`, R`By König with $\lambda_i=2^\kappa$: $\sum_{i<\kappa}\kappa_i<\prod_{i<\kappa}2^\kappa=(2^\kappa)^\kappa=2^{\kappa\cdot\kappa}=2^\kappa$, a contradiction.`],
            rubric: [R`Reduces to the claim that no map from the sum to the product is onto`, R`Diagonalizes by avoiding the $i$-th coordinates of the $i$-th summand`, R`Writes $2^\kappa$ as a short sum in the deduction and computes $(2^\kappa)^\kappa=2^\kappa$`],
          },
        },
      ],
    },
  });
})();
